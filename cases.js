const cases = {
  1: {
    id: 1,
    title: "午夜图书馆命案",
    description: "城市图书馆深夜发生命案，馆长张建国被发现死于办公室。现场留下了神秘的死亡讯息，嫌疑人包括三名员工。你能找出真凶吗？",
    difficulty: "中等",
    scenes: [
      {
        id: "library-office",
        name: "馆长办公室",
        description: "图书馆馆长的办公室，陈设简单但整洁。书桌上有一盏台灯，旁边是死者的尸体位置。",
        background: "#4a5568"
      },
      {
        id: "library-hall",
        name: "图书馆大厅",
        description: "宽敞的图书馆大厅，书架林立。晚上闭馆后这里空无一人，但值班人员可能会在这里巡逻。",
        background: "#2d3748"
      },
      {
        id: "library-storage",
        name: "储物室",
        description: "图书馆的储物室，存放着一些旧书和清洁工具。这里平时很少有人来。",
        background: "#1a202c"
      }
    ],
    clues: [
      {
        id: "clue-1",
        scene: "library-office",
        name: "死亡讯息",
        description: "死者右手紧握着一支红色钢笔，左手在桌面上用血写下了'456'三个数字。",
        importance: "关键",
        position: { x: 50, y: 60 }
      },
      {
        id: "clue-2",
        scene: "library-office",
        name: "破碎的咖啡杯",
        description: "地上有一个破碎的咖啡杯，里面还残留着一些咖啡。经检验，咖啡中含有安眠药成分。",
        importance: "重要",
        position: { x: 30, y: 70 }
      },
      {
        id: "clue-3",
        scene: "library-office",
        name: "抽屉里的借据",
        description: "在死者抽屉里发现了一张借据，借款金额50万元，借款人是李明。",
        importance: "重要",
        position: { x: 70, y: 40 }
      },
      {
        id: "clue-4",
        scene: "library-hall",
        name: "监控录像",
        description: "大厅的监控显示，案发当晚有三人进出图书馆：李明（20:00进，21:30出）、王芳（21:00进，22:00出）、张伟（22:30进，23:00出）。",
        importance: "关键",
        position: { x: 20, y: 30 }
      },
      {
        id: "clue-5",
        scene: "library-storage",
        name: "丢失的绳子",
        description: "储物室里原本有一卷麻绳，现在不见了。地上有一些凌乱的脚印。",
        importance: "重要",
        position: { x: 60, y: 50 }
      },
      {
        id: "clue-6",
        scene: "library-office",
        name: "电话通话记录",
        description: "死者的手机显示，案发当晚他与王芳有三次通话记录，最后一次是21:45。",
        importance: "重要",
        position: { x: 80, y: 70 }
      }
    ],
    npcs: [
      {
        id: "npc-1",
        name: "李明",
        role: "图书馆采购员",
        scene: "library-hall",
        avatar: "👨",
        dialogues: [
          {
            id: "dialogue-1",
            question: "案发当晚你在图书馆做什么？",
            answer: "我是来和张馆长谈采购预算的事情。最近图书馆要进一批新书，预算有些紧张。我20:00到的，21:30就离开了。",
            hint: "他提到了预算问题，这和我们发现的借据有什么联系吗？"
          },
          {
            id: "dialogue-2",
            question: "你知道张馆长欠别人钱吗？",
            answer: "这个...我不太清楚。不过馆长最近确实经常收到一些催债的电话，声音听起来挺凶的。我也是偶然听到的。",
            hint: "催债电话？这可能是一个重要的动机。"
          },
          {
            id: "dialogue-3",
            question: "你离开的时候，张馆长状态如何？",
            answer: "他看起来有些疲惫，但还在工作。他说还要处理一些文件，让我先走。我离开的时候，办公室里只有他一个人。",
            hint: "李明离开时馆长还活着，说明凶手是在那之后来的。"
          }
        ]
      },
      {
        id: "npc-2",
        name: "王芳",
        role: "图书馆资料员",
        scene: "library-office",
        avatar: "👩",
        dialogues: [
          {
            id: "dialogue-1",
            question: "案发当晚你为什么来图书馆？",
            answer: "我是来整理一些旧资料的。最近要做一个民国时期书籍的展览，我需要提前准备。我21:00到的，22:00离开的。",
            hint: "她的时间和李明有重叠，李明21:30离开时她还在。"
          },
          {
            id: "dialogue-2",
            question: "你和张馆长最后一次通话是在什么时候？",
            answer: "哦，是21:45左右。他打电话问我资料整理的进度，我告诉他快完成了。那是我最后一次和他说话。",
            hint: "通话记录显示是21:45，这时候馆长还活着。"
          },
          {
            id: "dialogue-3",
            question: "你离开的时候，有没有看到其他人？",
            answer: "我离开的时候，大厅里没有人。不过我好像听到储物室那边有什么声音，但我没太在意，以为是老鼠。",
            hint: "储物室的声音？这很有意思，我们在那里发现了一些线索。"
          }
        ]
      },
      {
        id: "npc-3",
        name: "张伟",
        role: "图书馆保安",
        scene: "library-storage",
        avatar: "👮",
        dialogues: [
          {
            id: "dialogue-1",
            question: "案发当晚你在做什么？",
            answer: "我是值班保安，负责巡逻。我22:30来接班，一直巡逻到早上。不过我大部分时间都在监控室里看监控。",
            hint: "他22:30才来，这时候李明和王芳都已经离开了。"
          },
          {
            id: "dialogue-2",
            question: "你有没有发现什么异常情况？",
            answer: "没有什么特别的。我接班的时候，图书馆里很安静。我按照规定每小时巡逻一次，没有发现任何可疑人员。",
            hint: "他说没有发现异常，但储物室的绳子不见了，这是什么时候发生的？"
          },
          {
            id: "dialogue-3",
            question: "你认识死者张馆长吗？",
            answer: "认识，他是个好人。不过...我听说他最近欠了很多赌债，经常有人来讨债。上个月还有人在图书馆门口堵过他。",
            hint: "赌债？这和李明说的催债电话吻合。"
          }
        ]
      }
    ],
    suspects: [
      {
        id: "suspect-1",
        name: "李明",
        role: "采购员",
        motive: "欠死者50万元，可能无力偿还",
        alibi: "21:30离开图书馆，之后回家，无人证明",
        isCulprit: false
      },
      {
        id: "suspect-2",
        name: "王芳",
        role: "资料员",
        motive: "与死者有婚外情，最近被死者威胁要曝光",
        alibi: "22:00离开图书馆，有监控证明",
        isCulprit: false
      },
      {
        id: "suspect-3",
        name: "张伟",
        role: "保安",
        motive: "死者发现他偷窃图书馆珍贵书籍，要开除他",
        alibi: "22:30才来接班，但可能提前进入",
        isCulprit: true
      }
    ],
    hints: [
      {
        id: "hint-1",
        text: "仔细思考死亡讯息'456'的含义。这三个数字代表什么？",
        stage: "初期"
      },
      {
        id: "hint-2",
        text: "456在图书馆中可能有特殊含义。想想图书编号、书架位置...",
        stage: "中期"
      },
      {
        id: "hint-3",
        text: "456可能指的是拼音输入法。试试用手机键盘输入这三个数字对应的字母。",
        stage: "后期"
      },
      {
        id: "hint-4",
        text: "4(GHI) 5(JKL) 6(MNO) - 张(ZHANG)伟(WEI)。死者想指认的是张伟！",
        stage: "关键"
      }
    ],
    solution: {
      summary: "真正的凶手是保安张伟。",
      motive: "张馆长发现张伟长期偷窃图书馆的珍贵古籍进行倒卖，掌握了确凿证据并准备报警。张伟为了掩盖罪行，决定杀人灭口。",
      process: [
        "案发当晚，张伟提前来到图书馆（22:30接班前），潜入馆长办公室。",
        "他给馆长的咖啡中放入安眠药，趁馆长昏迷时用从储物室偷来的麻绳将其勒死。",
        "馆长在临死前，用最后的力气在桌面上写下了'456'的死亡讯息。",
        "这三个数字对应手机键盘：4(GHI)、5(JKL)、6(MNO)，暗示凶手是'张伟'。",
        "张伟清理了现场，但忘记将麻绳放回储物室，也没有注意到死者留下的死亡讯息。",
        "之后张伟正常接班，制造不在场证明。"
      ],
      evidence: [
        "死亡讯息'456'指向张伟",
        "储物室丢失的麻绳是作案工具",
        "张伟有充分的杀人动机（偷窃被发现）",
        "张伟作为保安熟悉图书馆环境，知道如何避开监控"
      ]
    }
  },

  2: {
    id: 2,
    title: "豪华游轮失踪案",
    description: "在一艘前往日本的豪华游轮上，富商王大海神秘失踪。他的房间里一片狼藉，似乎发生过激烈的打斗。船上的乘客和船员都有嫌疑...",
    difficulty: "困难",
    scenes: [
      {
        id: "ship-cabin",
        name: "富商舱房",
        description: "游轮上最豪华的套房，现在一片狼藉。茶几翻倒，地毯上有拖拽痕迹。",
        background: "#742a2a"
      },
      {
        id: "ship-deck",
        name: "游轮甲板",
        description: "宽敞的露天甲板，可以看到广阔的大海。栏杆边有一些可疑的痕迹。",
        background: "#2b6cb0"
      },
      {
        id: "ship-bar",
        name: "游轮酒吧",
        description: "豪华的游轮酒吧，晚上生意很好。酒保可能看到了什么。",
        background: "#553c9a"
      }
    ],
    clues: [
      {
        id: "clue-1",
        scene: "ship-cabin",
        name: "撕碎的照片",
        description: "垃圾桶里有几张撕碎的照片，拼起来后是一个年轻女子的照片，背面写着'林晓梅'。",
        importance: "关键",
        position: { x: 30, y: 50 }
      },
      {
        id: "clue-2",
        scene: "ship-cabin",
        name: "沾血的手帕",
        description: "沙发底下发现一块手帕，上面有少量血迹。经检验不是死者的血型。",
        importance: "重要",
        position: { x: 70, y: 60 }
      },
      {
        id: "clue-3",
        scene: "ship-cabin",
        name: "保险柜钥匙",
        description: "在地毯边缘发现一把保险柜钥匙，但保险柜是空的。",
        importance: "重要",
        position: { x: 50, y: 80 }
      },
      {
        id: "clue-4",
        scene: "ship-deck",
        name: "栏杆处的纤维",
        description: "甲板栏杆上发现一些蓝色纤维，可能是某种衣物留下的。",
        importance: "重要",
        position: { x: 60, y: 40 }
      },
      {
        id: "clue-5",
        scene: "ship-deck",
        name: "航海日志",
        description: "船上的航海日志显示，昨晚凌晨2点到3点之间，船只经过了一片海域，当时风浪较大。",
        importance: "关键",
        position: { x: 20, y: 30 }
      },
      {
        id: "clue-6",
        scene: "ship-bar",
        name: "酒吧账单",
        description: "酒吧的账单显示，昨晚11点左右，有一个叫'陈志强'的人消费了三杯威士忌。",
        importance: "重要",
        position: { x: 40, y: 70 }
      }
    ],
    npcs: [
      {
        id: "npc-1",
        name: "林晓梅",
        role: "王大海的秘书",
        scene: "ship-cabin",
        avatar: "👩‍💼",
        dialogues: [
          {
            id: "dialogue-1",
            question: "你最后一次见到王大海是什么时候？",
            answer: "昨晚10点左右，我把文件送到他的房间。他看起来情绪不太好，但没说什么。我放下文件就离开了。",
            hint: "她10点离开，这是目前已知的最后时间。"
          },
          {
            id: "dialogue-2",
            question: "你知道王大海最近有什么仇人吗？",
            answer: "老板他...生意上确实得罪过不少人。但具体是谁，我不太清楚。不过最近陈志强一直在找老板要钱。",
            hint: "陈志强？这个名字在酒吧账单上出现过。"
          },
          {
            id: "dialogue-3",
            question: "你和王大海只是工作关系吗？",
            answer: "（略显紧张）是的，只是工作关系。我是他的秘书，仅此而已。不过...（犹豫）我听说他太太正在和他闹离婚。",
            hint: "她提到了离婚，这可能涉及财产分割。"
          }
        ]
      },
      {
        id: "npc-2",
        name: "陈志强",
        role: "王大海的合伙人",
        scene: "ship-bar",
        avatar: "👨‍💼",
        dialogues: [
          {
            id: "dialogue-1",
            question: "昨晚你在哪里？",
            answer: "我大部分时间都在酒吧喝酒。大概11点到的，喝到凌晨1点左右就回房间了。酒保可以作证。",
            hint: "酒吧账单显示他11点在消费，但他说喝到1点，需要确认。"
          },
          {
            id: "dialogue-2",
            question: "你和王大海有什么矛盾吗？",
            answer: "矛盾？没有啊，我们是多年的合作伙伴。不过...最近有一笔投资出了问题，损失了一大笔钱，我们为此吵过几次。",
            hint: "投资损失，这可能是一个动机。"
          },
          {
            id: "dialogue-3",
            question: "你知道王大海保险柜里有什么吗？",
            answer: "应该是一些重要文件和现金吧。具体有多少我不清楚。不过他这次带了不少现金，说是要在日本谈一笔生意。",
            hint: "现金？保险柜是空的，这说明凶手可能是为了钱。"
          }
        ]
      },
      {
        id: "npc-3",
        name: "李婷",
        role: "王大海的妻子",
        scene: "ship-deck",
        avatar: "👸",
        dialogues: [
          {
            id: "dialogue-1",
            question: "你和你丈夫的关系如何？",
            answer: "（冷淡）我们正在办理离婚手续。他这个人，有钱了就变坏，外面不知道有多少女人。这次旅行是他提议的，说是想挽回，但我知道他只是想在离婚前转移财产。",
            hint: "离婚和财产转移，这是强烈的动机。"
          },
          {
            id: "dialogue-2",
            question: "昨晚你在做什么？",
            answer: "我昨晚很早就睡了，大概10点左右。因为风浪大，我睡得不太好，但确实一直在房间里。我的女仆可以证明。",
            hint: "她说10点就睡了，但航海日志显示凌晨2-3点风浪最大。"
          },
          {
            id: "dialogue-3",
            question: "你知道你丈夫保险柜的密码吗？",
            answer: "知道，是我们的结婚纪念日。不过我很久没碰那个保险柜了。怎么，保险柜里少了什么吗？",
            hint: "她知道密码，但保险柜是用钥匙打开的，不是密码。"
          }
        ]
      }
    ],
    suspects: [
      {
        id: "suspect-1",
        name: "林晓梅",
        role: "秘书",
        motive: "可能是王大海的情人，因感情纠葛杀人",
        alibi: "10点离开死者房间，之后无人证明",
        isCulprit: false
      },
      {
        id: "suspect-2",
        name: "陈志强",
        role: "合伙人",
        motive: "投资失败损失惨重，可能谋财害命",
        alibi: "酒吧喝酒到1点，有酒保证明",
        isCulprit: false
      },
      {
        id: "suspect-3",
        name: "李婷",
        role: "妻子",
        motive: "离婚财产分割，可能提前下手",
        alibi: "声称10点就睡了，但风浪大时可能外出",
        isCulprit: true
      }
    ],
    hints: [
      {
        id: "hint-1",
        text: "注意时间线的矛盾。李婷说她10点就睡了，但航海日志显示凌晨2-3点风浪最大。",
        stage: "初期"
      },
      {
        id: "hint-2",
        text: "保险柜是用钥匙打开的，不是密码。谁有钥匙？林晓梅作为秘书有，李婷作为妻子也可能有。",
        stage: "中期"
      },
      {
        id: "hint-3",
        text: "栏杆上的蓝色纤维是什么？李婷的外套是蓝色的。",
        stage: "后期"
      },
      {
        id: "hint-4",
        text: "沾血的手帕血型不是死者的。凶手可能在打斗中受伤了。",
        stage: "关键"
      }
    ],
    solution: {
      summary: "真正的凶手是李婷，王大海的妻子。",
      motive: "李婷得知王大海正在转移财产，准备在离婚前将大部分资产转到海外账户。为了保住自己应得的财产，她决定先下手为强，杀死王大海并制造失踪的假象。",
      process: [
        "李婷知道林晓梅10点会离开王大海的房间，于是10点半左右潜入。",
        "她与王大海发生激烈争吵，打斗中李婷受伤，手帕上沾了她的血。",
        "李婷用床头柜的台灯砸晕王大海，然后用床单将其勒死。",
        "她用钥匙打开保险柜，拿走了所有现金和重要文件。",
        "凌晨2-3点，趁风浪最大的时候，她将尸体从甲板栏杆处抛入大海。",
        "她故意弄乱房间，制造打斗和绑架的假象。",
        "她回到房间，让女仆证明她'一整夜都在睡觉'。"
      ],
      evidence: [
        "时间线矛盾：李婷声称10点就睡了，但她知道凌晨2-3点风浪很大",
        "栏杆上的蓝色纤维与李婷的外套一致",
        "沾血的手帕血型与李婷相符（后续检验可确认）",
        "她知道保险柜的位置和钥匙存放处",
        "陈志强和林晓梅都有不在场证明或缺乏关键证据"
      ]
    }
  },

  3: {
    id: 3,
    title: "古宅幽灵杀人事件",
    description: "一座位于深山的古老豪宅中，主人赵老爷子在自己的书房里被杀害。现场门窗紧闭，形成了完美的密室。传说这座古宅里有幽灵出没，难道真的是幽灵作案？",
    difficulty: "专家",
    scenes: [
      {
        id: "mansion-study",
        name: "古宅书房",
        description: "赵老爷子的书房，堆满了古籍和古董。门窗从内部反锁，死者倒在书桌前。",
        background: "#1a1a2e"
      },
      {
        id: "mansion-hall",
        name: "古宅大厅",
        description: "宽敞的古宅大厅，悬挂着赵氏家族的历代画像。今晚的家庭聚会在这里举行。",
        background: "#16213e"
      },
      {
        id: "mansion-garden",
        name: "古宅花园",
        description: "古宅后面的花园，有一个古老的水井。据说井里曾经淹死过人。",
        background: "#0f3460"
      }
    ],
    clues: [
      {
        id: "clue-1",
        scene: "mansion-study",
        name: "密室状态",
        description: "书房的门从内部用插销锁上，窗户也从内部扣死。没有发现任何外力破坏的痕迹。",
        importance: "关键",
        position: { x: 50, y: 30 }
      },
      {
        id: "clue-2",
        scene: "mansion-study",
        name: "死者姿势",
        description: "死者趴在书桌上，右手握着一支钢笔，左手似乎指着墙上的一幅画。",
        importance: "关键",
        position: { x: 40, y: 60 }
      },
      {
        id: "clue-3",
        scene: "mansion-study",
        name: "地上的蜡烛",
        description: "书桌旁的地上有一根熄灭的蜡烛，蜡油还很新。书房里有电灯，为什么要点蜡烛？",
        importance: "重要",
        position: { x: 60, y: 70 }
      },
      {
        id: "clue-4",
        scene: "mansion-study",
        name: "墙上的古画",
        description: "死者左手指向的是一幅宋代古画《雨夜访客图》。画的角落似乎有被撬动过的痕迹。",
        importance: "关键",
        position: { x: 80, y: 40 }
      },
      {
        id: "clue-5",
        scene: "mansion-hall",
        name: "家族画像",
        description: "大厅墙上挂着赵氏家族历代画像。最近的一幅是赵老爷子和他的三个子女。",
        importance: "重要",
        position: { x: 30, y: 50 }
      },
      {
        id: "clue-6",
        scene: "mansion-garden",
        name: "古井旁的绳子",
        description: "古井旁发现一段粗麻绳，上面有新鲜的摩擦痕迹。井很深，看不清井底。",
        importance: "重要",
        position: { x: 50, y: 60 }
      }
    ],
    npcs: [
      {
        id: "npc-1",
        name: "赵明",
        role: "赵家长子",
        scene: "mansion-hall",
        avatar: "👴",
        dialogues: [
          {
            id: "dialogue-1",
            question: "今晚家庭聚会的情况如何？",
            answer: "我们一家难得聚在一起，本来是想给父亲祝寿的。晚上8点开始，大概10点左右结束。之后大家各自回房休息了。",
            hint: "10点聚会结束，这是大家分散的时间点。"
          },
          {
            id: "dialogue-2",
            question: "你最后一次见到你父亲是什么时候？",
            answer: "聚会结束后，父亲说要去书房处理一些事情。我陪他走到书房门口，他让我回去休息。那是我最后一次见到他。",
            hint: "赵明陪父亲到书房门口，但没有进去。"
          },
          {
            id: "dialogue-3",
            question: "你知道你父亲遗嘱的内容吗？",
            answer: "（略显紧张）不太清楚。父亲做事一向神秘。不过...我听说最近他在修改遗嘱，好像对二弟很不满意。",
            hint: "修改遗嘱？这可能是一个强烈的动机。"
          }
        ]
      },
      {
        id: "npc-2",
        name: "赵亮",
        role: "赵家次子",
        scene: "mansion-garden",
        avatar: "🧔",
        dialogues: [
          {
            id: "dialogue-1",
            question: "聚会结束后你去了哪里？",
            answer: "我回房间了，但是睡不着，就到花园里散步。大概11点左右，我看到花园里有个身影，但太远了看不清是谁。",
            hint: "他11点在花园看到一个身影。这个时间点很关键。"
          },
          {
            id: "dialogue-2",
            question: "你和你父亲的关系如何？",
            answer: "（冷笑）还能怎么样？他从来就看我不顺眼，觉得我不如大哥有出息。最近更是因为我投资失败的事情，天天骂我。",
            hint: "投资失败，加上父亲对他不满，这是强烈的动机。"
          },
          {
            id: "dialogue-3",
            question: "你知道书房里那幅《雨夜访客图》的来历吗？",
            answer: "知道，那是父亲最珍爱的藏品，据说价值连城。他平时不让任何人碰，连打扫都要亲自来。怎么，那幅画出什么事了？",
            hint: "这幅画价值连城，死者还特意指着它。"
          }
        ]
      },
      {
        id: "npc-3",
        name: "赵雪",
        role: "赵家三女",
        scene: "mansion-study",
        avatar: "👩",
        dialogues: [
          {
            id: "dialogue-1",
            question: "你晚上有没有去过书房？",
            answer: "聚会结束后，我去给父亲送过一杯参茶。大概10点15分左右。他当时还好好的，在看文件。",
            hint: "她10点15分还见过死者 alive。"
          },
          {
            id: "dialogue-2",
            question: "你进书房的时候，门是锁着的吗？",
            answer: "没有锁，我敲了敲门就进去了。放下参茶我就出来了，没有锁门。父亲习惯在里面自己锁门。",
            hint: "她离开时没有锁门，父亲后来自己锁的。"
          },
          {
            id: "dialogue-3",
            question: "你有没有注意到书房里有什么异常？",
            answer: "异常？让我想想...（回忆）对了，我进去的时候，父亲好像在看墙上的那幅古画。他平时很少那样盯着一幅画看。",
            hint: "死者在看那幅《雨夜访客图》，这和他死前的姿势呼应。"
          }
        ]
      }
    ],
    suspects: [
      {
        id: "suspect-1",
        name: "赵明",
        role: "长子",
        motive: "遗嘱修改可能影响他的继承权",
        alibi: "声称10点后回房休息，无人证明",
        isCulprit: false
      },
      {
        id: "suspect-2",
        name: "赵亮",
        role: "次子",
        motive: "投资失败急需用钱，且与父亲关系恶劣",
        alibi: "声称在花园散步，但只说看到一个身影",
        isCulprit: false
      },
      {
        id: "suspect-3",
        name: "赵雪",
        role: "三女",
        motive: "看似最不可能，但可能藏有最深的秘密",
        alibi: "10点15分送参茶，之后回房",
        isCulprit: true
      }
    ],
    hints: [
      {
        id: "hint-1",
        text: "密室的关键是什么？门窗都从内部锁死，凶手是如何逃脱的？",
        stage: "初期"
      },
      {
        id: "hint-2",
        text: "死者为什么指着那幅《雨夜访客图》？画的名字有什么含义？",
        stage: "中期"
      },
      {
        id: "hint-3",
        text: "《雨夜访客图》中的'访客'是谁？画被撬动过，说明后面可能有东西。",
        stage: "后期"
      },
      {
        id: "hint-4",
        text: "蜡烛的用途是什么？不是用来照明的。想想密室机关。",
        stage: "关键"
      }
    ],
    solution: {
      summary: "真正的凶手是三女赵雪。这是一起精心策划的密室杀人案。",
      motive: "赵雪并非赵老爷子的亲生女儿，而是他年轻时与情人所生。赵老爷子在临终前决定修改遗嘱，将大部分财产留给赵雪，以弥补对她的亏欠。但赵雪担心这会引起大哥二哥的不满，决定先下手为强，制造父亲被幽灵杀害的假象，然后以唯一'知情者'的身份继承全部遗产。",
      process: [
        "赵雪知道父亲今晚要修改遗嘱，决定在今晚动手。",
        "她10点15分送参茶时，在茶中放入了慢性毒药。",
        "11点左右，她估计父亲已经毒发，再次来到书房。",
        "她知道父亲有收藏贵重物品在画后的习惯，于是检查了《雨夜访客图》，发现了父亲刚写好的新遗嘱。",
        "她拿走遗嘱，用父亲的钢笔在纸上写下'幽灵复仇'四个字，制造幽灵作案的假象。",
        "她布置密室：用蜡烛加热门插销处的金属装置，利用热胀冷缩原理让插销自动落下锁死。",
        "她从花园的古井逃走，利用绳子攀爬到二楼自己的房间（古宅有密道连接书房和花园）。",
        "她故意让二哥赵亮看到花园的身影，增加案件的神秘感。"
      ],
      evidence: [
        "死者手指着《雨夜访客图》，暗示'访客'就是凶手（赵雪是'私生女'，也就是这个家的'访客'）",
        "画被撬动过，说明凶手检查过画后，赵雪知道那里藏有遗嘱",
        "蜡烛是用来制造密室机关的，不是照明用的",
        "赵雪是最后一个见到死者 alive 的人",
        "古井旁的绳子与赵雪房间的绳子材质一致",
        "只有赵雪知道父亲有在画后藏东西的习惯"
      ]
    }
  }
};

module.exports = cases;
