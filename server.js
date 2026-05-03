const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const path = require('path');
const db = require('./database');
const cases = require('./cases');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// 会话配置
app.use(session({
  secret: 'misty-detective-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 24小时
    httpOnly: true
  }
}));

// 中间件：检查用户是否登录
function isAuthenticated(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  res.status(401).json({ success: false, message: '请先登录' });
}

// 用户注册
app.post('/api/register', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: '用户名和密码不能为空' });
  }

  // 检查用户名是否已存在
  db.get('SELECT id FROM users WHERE username = ?', [username], (err, row) => {
    if (err) {
      return res.status(500).json({ success: false, message: '服务器错误' });
    }

    if (row) {
      return res.status(400).json({ success: false, message: '用户名已存在' });
    }

    // 加密密码
    const hashedPassword = bcrypt.hashSync(password, 10);

    // 创建用户
    db.run('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword], function(err) {
      if (err) {
        return res.status(500).json({ success: false, message: '注册失败' });
      }

      req.session.userId = this.lastID;
      req.session.username = username;

      res.json({
        success: true,
        message: '注册成功',
        user: {
          id: this.lastID,
          username
        }
      });
    });
  });
});

// 用户登录
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: '用户名和密码不能为空' });
  }

  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (err) {
      return res.status(500).json({ success: false, message: '服务器错误' });
    }

    if (!user) {
      return res.status(401).json({ success: false, message: '用户名或密码错误' });
    }

    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ success: false, message: '用户名或密码错误' });
    }

    req.session.userId = user.id;
    req.session.username = user.username;

    res.json({
      success: true,
      message: '登录成功',
      user: {
        id: user.id,
        username: user.username
      }
    });
  });
});

// 用户登出
app.post('/api/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ success: false, message: '登出失败' });
    }
    res.json({ success: true, message: '登出成功' });
  });
});

// 获取当前用户信息
app.get('/api/user', isAuthenticated, (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.session.userId,
      username: req.session.username
    }
  });
});

// 获取所有案件列表
app.get('/api/cases', (req, res) => {
  res.json({
    success: true,
    cases: Object.values(cases).map(c => ({
      id: c.id,
      title: c.title,
      description: c.description,
      difficulty: c.difficulty
    }))
  });
});

// 获取案件详情
app.get('/api/cases/:id', (req, res) => {
  const caseId = parseInt(req.params.id);
  const caseData = cases[caseId];

  if (!caseData) {
    return res.status(404).json({ success: false, message: '案件不存在' });
  }

  // 返回案件基本信息，不包含答案
  res.json({
    success: true,
    case: {
      id: caseData.id,
      title: caseData.title,
      description: caseData.description,
      difficulty: caseData.difficulty,
      scenes: caseData.scenes,
      npcs: caseData.npcs,
      clues: caseData.clues,
      suspects: caseData.suspects
    }
  });
});

// 开始案件
app.post('/api/cases/:id/start', isAuthenticated, (req, res) => {
  const caseId = parseInt(req.params.id);
  const userId = req.session.userId;

  const caseData = cases[caseId];
  if (!caseData) {
    return res.status(404).json({ success: false, message: '案件不存在' });
  }

  // 检查是否已有进行中的游戏
  db.get('SELECT * FROM game_progress WHERE user_id = ? AND case_id = ? AND completed = 0', 
    [userId, caseId], (err, row) => {
      if (err) {
        return res.status(500).json({ success: false, message: '服务器错误' });
      }

      if (row) {
        // 返回现有进度
        return res.json({
          success: true,
          progress: row,
          message: '继续之前的游戏'
        });
      }

      // 创建新的游戏进度
      db.run('INSERT INTO game_progress (user_id, case_id) VALUES (?, ?)', 
        [userId, caseId], function(err) {
          if (err) {
            return res.status(500).json({ success: false, message: '开始游戏失败' });
          }

          // 初始化记事本
          db.run('INSERT INTO notebooks (user_id, case_id) VALUES (?, ?)', 
            [userId, caseId], (err) => {
              if (err) console.error('创建记事本失败:', err);
            });

          res.json({
            success: true,
            progress: {
              id: this.lastID,
              case_id: caseId,
              start_time: new Date().toISOString(),
              hints_used: 0,
              completed: 0
            },
            message: '游戏开始'
          });
        });
    });
});

// 获取案件进度
app.get('/api/cases/:id/progress', isAuthenticated, (req, res) => {
  const caseId = parseInt(req.params.id);
  const userId = req.session.userId;

  db.get('SELECT * FROM game_progress WHERE user_id = ? AND case_id = ?', 
    [userId, caseId], (err, progress) => {
      if (err) {
        return res.status(500).json({ success: false, message: '服务器错误' });
      }

      // 获取已收集的线索
      db.all('SELECT clue_id FROM collected_clues WHERE user_id = ? AND case_id = ?', 
        [userId, caseId], (err, collectedClues) => {
          if (err) {
            return res.status(500).json({ success: false, message: '服务器错误' });
          }

          // 获取已对话的NPC
          db.all('SELECT npc_id, dialogue_id FROM npc_dialogues WHERE user_id = ? AND case_id = ?', 
            [userId, caseId], (err, dialogues) => {
              if (err) {
                return res.status(500).json({ success: false, message: '服务器错误' });
              }

              // 获取记事本内容
              db.get('SELECT content FROM notebooks WHERE user_id = ? AND case_id = ?', 
                [userId, caseId], (err, notebook) => {
                  if (err) {
                    return res.status(500).json({ success: false, message: '服务器错误' });
                  }

                  res.json({
                    success: true,
                    progress,
                    collectedClues: collectedClues.map(c => c.clue_id),
                    dialogues: dialogues.map(d => ({ npc_id: d.npc_id, dialogue_id: d.dialogue_id })),
                    notebook: notebook ? notebook.content : ''
                  });
                });
            });
        });
    });
});

// 收集线索
app.post('/api/clues/:clueId/collect', isAuthenticated, (req, res) => {
  const { caseId } = req.body;
  const clueId = req.params.clueId;
  const userId = req.session.userId;

  // 检查线索是否存在
  const caseData = cases[caseId];
  if (!caseData) {
    return res.status(404).json({ success: false, message: '案件不存在' });
  }

  const clue = caseData.clues.find(c => c.id === clueId);
  if (!clue) {
    return res.status(404).json({ success: false, message: '线索不存在' });
  }

  // 检查是否已收集
  db.get('SELECT * FROM collected_clues WHERE user_id = ? AND case_id = ? AND clue_id = ?', 
    [userId, caseId, clueId], (err, row) => {
      if (err) {
        return res.status(500).json({ success: false, message: '服务器错误' });
      }

      if (row) {
        return res.json({ success: true, message: '已收集该线索', clue, alreadyCollected: true });
      }

      // 收集线索
      db.run('INSERT INTO collected_clues (user_id, case_id, clue_id) VALUES (?, ?, ?)', 
        [userId, caseId, clueId], (err) => {
          if (err) {
            return res.status(500).json({ success: false, message: '收集线索失败' });
          }

          res.json({ success: true, message: '线索收集成功', clue });
        });
    });
});

// NPC对话
app.post('/api/npcs/:npcId/talk', isAuthenticated, (req, res) => {
  const { caseId, dialogueId } = req.body;
  const npcId = req.params.npcId;
  const userId = req.session.userId;

  const caseData = cases[caseId];
  if (!caseData) {
    return res.status(404).json({ success: false, message: '案件不存在' });
  }

  const npc = caseData.npcs.find(n => n.id === npcId);
  if (!npc) {
    return res.status(404).json({ success: false, message: 'NPC不存在' });
  }

  const dialogue = npc.dialogues.find(d => d.id === dialogueId);
  if (!dialogue) {
    return res.status(404).json({ success: false, message: '对话不存在' });
  }

  // 记录对话
  db.run('INSERT INTO npc_dialogues (user_id, case_id, npc_id, dialogue_id) VALUES (?, ?, ?, ?)', 
    [userId, caseId, npcId, dialogueId], (err) => {
      if (err) {
        return res.status(500).json({ success: false, message: '记录对话失败' });
      }

      res.json({
        success: true,
        message: '对话完成',
        npc: { id: npc.id, name: npc.name },
        dialogue
      });
    });
});

// 保存记事本
app.post('/api/notebook/save', isAuthenticated, (req, res) => {
  const { caseId, content } = req.body;
  const userId = req.session.userId;

  db.run('UPDATE notebooks SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND case_id = ?', 
    [content, userId, caseId], function(err) {
      if (err) {
        return res.status(500).json({ success: false, message: '保存失败' });
      }

      if (this.changes === 0) {
        // 如果没有更新，尝试插入
        db.run('INSERT INTO notebooks (user_id, case_id, content) VALUES (?, ?, ?)', 
          [userId, caseId, content], (err) => {
            if (err) {
              return res.status(500).json({ success: false, message: '保存失败' });
            }
            res.json({ success: true, message: '记事本保存成功' });
          });
      } else {
        res.json({ success: true, message: '记事本保存成功' });
      }
    });
});

// 获取提示
app.post('/api/hints/get', isAuthenticated, (req, res) => {
  const { caseId, hintIndex } = req.body;
  const userId = req.session.userId;

  const caseData = cases[caseId];
  if (!caseData) {
    return res.status(404).json({ success: false, message: '案件不存在' });
  }

  const hints = caseData.hints;
  if (!hints || hintIndex >= hints.length) {
    return res.status(400).json({ success: false, message: '没有更多提示' });
  }

  const hint = hints[hintIndex];

  // 更新提示使用次数
  db.run('UPDATE game_progress SET hints_used = hints_used + 1 WHERE user_id = ? AND case_id = ? AND completed = 0', 
    [userId, caseId], (err) => {
      if (err) {
        return res.status(500).json({ success: false, message: '更新提示次数失败' });
      }

      res.json({
        success: true,
        hint,
        hintsUsed: hintIndex + 1,
        totalHints: hints.length
      });
    });
});

// 指认犯人
app.post('/api/accuse', isAuthenticated, (req, res) => {
  const { caseId, suspectId } = req.body;
  const userId = req.session.userId;

  const caseData = cases[caseId];
  if (!caseData) {
    return res.status(404).json({ success: false, message: '案件不存在' });
  }

  const suspect = caseData.suspects.find(s => s.id === suspectId);
  if (!suspect) {
    return res.status(404).json({ success: false, message: '嫌疑人不存在' });
  }

  const isCorrect = suspect.isCulprit;

  if (isCorrect) {
    // 完成案件
    db.run('UPDATE game_progress SET completed = 1, end_time = CURRENT_TIMESTAMP WHERE user_id = ? AND case_id = ?', 
      [userId, caseId], (err) => {
        if (err) {
          return res.status(500).json({ success: false, message: '更新游戏状态失败' });
        }

        // 获取游戏统计
        db.get('SELECT * FROM game_progress WHERE user_id = ? AND case_id = ?', 
          [userId, caseId], (err, progress) => {
            if (err) {
              return res.status(500).json({ success: false, message: '获取游戏进度失败' });
            }

            // 计算用时（秒）
            const startTime = new Date(progress.start_time);
            const endTime = new Date(progress.end_time);
            const timeTaken = Math.floor((endTime - startTime) / 1000);

            // 获取已收集的线索数量
            db.all('SELECT clue_id FROM collected_clues WHERE user_id = ? AND case_id = ?', 
              [userId, caseId], (err, collectedClues) => {
                if (err) {
                  return res.status(500).json({ success: false, message: '获取收集的线索失败' });
                }

                const totalClues = caseData.clues.length;
                const collectedCluesCount = collectedClues.length;
                const evidenceChainComplete = collectedCluesCount >= totalClues * 0.8; // 80%为完整

                res.json({
                  success: true,
                  isCorrect: true,
                  message: '恭喜你找到了真正的凶手！',
                  culprit: suspect,
                  solution: caseData.solution,
                  stats: {
                    timeTaken,
                    hintsUsed: progress.hints_used,
                    cluesCollected: collectedCluesCount,
                    totalClues,
                    evidenceChainComplete
                  }
                });
              });
          });
      });
  } else {
    res.json({
      success: true,
      isCorrect: false,
      message: `${suspect.name}不是真正的凶手，请继续调查。`,
      suspect
    });
  }
});

// 查看答案
app.post('/api/answer', isAuthenticated, (req, res) => {
  const { caseId } = req.body;
  const userId = req.session.userId;

  const caseData = cases[caseId];
  if (!caseData) {
    return res.status(404).json({ success: false, message: '案件不存在' });
  }

  // 标记案件为完成（查看答案也算完成，但会有记录）
  db.run('UPDATE game_progress SET completed = 1, end_time = CURRENT_TIMESTAMP WHERE user_id = ? AND case_id = ?', 
    [userId, caseId], (err) => {
      if (err) {
        return res.status(500).json({ success: false, message: '更新游戏状态失败' });
      }

      // 获取游戏统计
      db.get('SELECT * FROM game_progress WHERE user_id = ? AND case_id = ?', 
        [userId, caseId], (err, progress) => {
          if (err) {
            return res.status(500).json({ success: false, message: '获取游戏进度失败' });
          }

          // 计算用时
          const startTime = new Date(progress.start_time);
          const endTime = new Date(progress.end_time);
          const timeTaken = Math.floor((endTime - startTime) / 1000);

          // 获取已收集的线索数量
          db.all('SELECT clue_id FROM collected_clues WHERE user_id = ? AND case_id = ?', 
            [userId, caseId], (err, collectedClues) => {
              if (err) {
                return res.status(500).json({ success: false, message: '获取收集的线索失败' });
              }

              const totalClues = caseData.clues.length;
              const collectedCluesCount = collectedClues.length;

              res.json({
                success: true,
                solution: caseData.solution,
                culprit: caseData.suspects.find(s => s.isCulprit),
                stats: {
                  timeTaken,
                  hintsUsed: progress.hints_used,
                  cluesCollected: collectedCluesCount,
                  totalClues,
                  usedAnswerButton: true
                }
              });
            });
        });
    });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`迷雾侦探社游戏服务器运行在 http://localhost:${PORT}`);
  console.log(`访问 http://localhost:${PORT} 开始游戏`);
});
