// 迷雾侦探社 - 前端游戏逻辑
const API_BASE = '';

// 游戏状态
let gameState = {
    user: null,
    currentCase: null,
    currentSceneIndex: 0,
    collectedClues: [],
    talkedNPCs: [],
    hintsUsed: 0,
    currentHintIndex: 0,
    gameStartTime: null,
    timerInterval: null,
    selectedSuspect: null,
    gameEnded: false
};

// DOM元素
const elements = {
    // 页面
    authPage: document.getElementById('auth-page'),
    caseSelectPage: document.getElementById('case-select-page'),
    gamePage: document.getElementById('game-page'),
    
    // 登录/注册
    loginForm: document.getElementById('login-form'),
    registerForm: document.getElementById('register-form'),
    loginFormElement: document.getElementById('login-form-element'),
    registerFormElement: document.getElementById('register-form-element'),
    showRegister: document.getElementById('show-register'),
    showLogin: document.getElementById('show-login'),
    
    // 案件选择
    casesList: document.getElementById('cases-list'),
    currentUsername: document.getElementById('current-username'),
    logoutBtn: document.getElementById('logout-btn'),
    backToCases: document.getElementById('back-to-cases'),
    
    // 游戏界面
    currentCaseTitle: document.getElementById('current-case-title'),
    sceneName: document.getElementById('scene-name'),
    sceneView: document.getElementById('scene-view'),
    prevScene: document.getElementById('prev-scene'),
    nextScene: document.getElementById('next-scene'),
    
    // 游戏统计
    gameTime: document.getElementById('game-time'),
    hintsUsedEl: document.getElementById('hints-used'),
    cluesCount: document.getElementById('clues-count'),
    totalClues: document.getElementById('total-clues'),
    
    // 侧边栏
    sidebarTabs: document.querySelectorAll('.tab-btn'),
    collectedCluesList: document.getElementById('collected-clues-list'),
    npcList: document.getElementById('npc-list'),
    notebookContent: document.getElementById('notebook-content'),
    saveNotebook: document.getElementById('save-notebook'),
    
    // 底部按钮
    hintBtn: document.getElementById('hint-btn'),
    accuseBtn: document.getElementById('accuse-btn'),
    answerBtn: document.getElementById('answer-btn'),
    
    // 模态框
    dialogueModal: document.getElementById('dialogue-modal'),
    clueModal: document.getElementById('clue-modal'),
    accuseModal: document.getElementById('accuse-modal'),
    hintModal: document.getElementById('hint-modal'),
    answerModal: document.getElementById('answer-modal'),
    accuseResultModal: document.getElementById('accuse-result-modal'),
    resultModal: document.getElementById('result-modal'),
    
    // Toast
    toast: document.getElementById('toast')
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    initEventListeners();
    checkAuthStatus();
});

// 事件监听器初始化
function initEventListeners() {
    // 登录/注册切换
    elements.showRegister.addEventListener('click', (e) => {
        e.preventDefault();
        switchAuthForm('register');
    });
    
    elements.showLogin.addEventListener('click', (e) => {
        e.preventDefault();
        switchAuthForm('login');
    });
    
    // 登录表单
    elements.loginFormElement.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        await login(username, password);
    });
    
    // 注册表单
    elements.registerFormElement.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('register-username').value;
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm-password').value;
        
        if (password !== confirmPassword) {
            showToast('两次密码输入不一致', 'error');
            return;
        }
        
        await register(username, password);
    });
    
    // 登出
    elements.logoutBtn.addEventListener('click', logout);
    
    // 返回案件列表
    elements.backToCases.addEventListener('click', () => {
        if (confirm('确定要返回案件列表吗？当前进度会保存。')) {
            stopGameTimer();
            showPage('case-select');
        }
    });
    
    // 场景切换
    elements.prevScene.addEventListener('click', () => {
        if (gameState.currentSceneIndex > 0) {
            gameState.currentSceneIndex--;
            renderScene();
        }
    });
    
    elements.nextScene.addEventListener('click', () => {
        if (gameState.currentSceneIndex < gameState.currentCase.scenes.length - 1) {
            gameState.currentSceneIndex++;
            renderScene();
        }
    });
    
    // 侧边栏标签
    elements.sidebarTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            switchTab(tab.dataset.tab);
        });
    });
    
    // 保存记事本
    elements.saveNotebook.addEventListener('click', saveNotebook);
    
    // 提示按钮
    elements.hintBtn.addEventListener('click', showHint);
    
    // 指认按钮
    elements.accuseBtn.addEventListener('click', showAccuseModal);
    
    // 答案按钮
    elements.answerBtn.addEventListener('click', () => {
        if (confirm('确定要查看答案吗？这将结束游戏并影响最终评价。')) {
            showAnswer();
        }
    });
    
    // 模态框关闭
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            closeAllModals();
        });
    });
    
    document.querySelectorAll('.modal-close-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            closeAllModals();
        });
    });
    
    // 点击模态框外部关闭
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

// 页面切换
function showPage(page) {
    elements.authPage.classList.remove('active');
    elements.caseSelectPage.classList.remove('active');
    elements.gamePage.classList.remove('active');
    
    switch(page) {
        case 'auth':
            elements.authPage.classList.add('active');
            break;
        case 'case-select':
            elements.caseSelectPage.classList.add('active');
            loadCases();
            break;
        case 'game':
            elements.gamePage.classList.add('active');
            break;
    }
}

// 切换登录/注册表单
function switchAuthForm(form) {
    elements.loginForm.classList.remove('active');
    elements.registerForm.classList.remove('active');
    
    if (form === 'login') {
        elements.loginForm.classList.add('active');
    } else {
        elements.registerForm.classList.add('active');
    }
}

// 检查登录状态
async function checkAuthStatus() {
    try {
        const response = await fetch(`${API_BASE}/api/user`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const data = await response.json();
            gameState.user = data.user;
            elements.currentUsername.textContent = data.user.username;
            showPage('case-select');
        } else {
            showPage('auth');
        }
    } catch (error) {
        console.error('检查登录状态失败:', error);
        showPage('auth');
    }
}

// 登录
async function login(username, password) {
    try {
        const response = await fetch(`${API_BASE}/api/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            gameState.user = data.user;
            elements.currentUsername.textContent = data.user.username;
            showToast('登录成功！', 'success');
            showPage('case-select');
        } else {
            showToast(data.message || '登录失败', 'error');
        }
    } catch (error) {
        console.error('登录失败:', error);
        showToast('网络错误，请稍后重试', 'error');
    }
}

// 注册
async function register(username, password) {
    try {
        const response = await fetch(`${API_BASE}/api/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            gameState.user = data.user;
            elements.currentUsername.textContent = data.user.username;
            showToast('注册成功！', 'success');
            showPage('case-select');
        } else {
            showToast(data.message || '注册失败', 'error');
        }
    } catch (error) {
        console.error('注册失败:', error);
        showToast('网络错误，请稍后重试', 'error');
    }
}

// 登出
async function logout() {
    try {
        await fetch(`${API_BASE}/api/logout`, {
            method: 'POST',
            credentials: 'include'
        });
        gameState.user = null;
        showToast('已登出', 'info');
        showPage('auth');
    } catch (error) {
        console.error('登出失败:', error);
        showToast('登出失败', 'error');
    }
}

// 加载案件列表
async function loadCases() {
    try {
        const response = await fetch(`${API_BASE}/api/cases`);
        const data = await response.json();
        
        if (data.success) {
            renderCases(data.cases);
        }
    } catch (error) {
        console.error('加载案件失败:', error);
        showToast('加载案件失败', 'error');
    }
}

// 渲染案件列表
function renderCases(cases) {
    elements.casesList.innerHTML = '';
    
    cases.forEach(caseData => {
        const card = document.createElement('div');
        card.className = 'case-card';
        card.innerHTML = `
            <h3>${caseData.title}</h3>
            <span class="case-difficulty">难度: ${caseData.difficulty}</span>
            <p class="case-description">${caseData.description}</p>
        `;
        
        card.addEventListener('click', () => startCase(caseData.id));
        elements.casesList.appendChild(card);
    });
}

// 开始案件
async function startCase(caseId) {
    try {
        // 获取案件详情
        const caseResponse = await fetch(`${API_BASE}/api/cases/${caseId}`);
        const caseData = await caseResponse.json();
        
        if (!caseData.success) {
            showToast('加载案件失败', 'error');
            return;
        }
        
        // 开始游戏
        const startResponse = await fetch(`${API_BASE}/api/cases/${caseId}/start`, {
            method: 'POST',
            credentials: 'include'
        });
        
        const startData = await startResponse.json();
        
        if (startData.success) {
            gameState.currentCase = caseData.case;
            gameState.currentSceneIndex = 0;
            gameState.collectedClues = [];
            gameState.talkedNPCs = [];
            gameState.hintsUsed = 0;
            gameState.currentHintIndex = 0;
            gameState.gameStartTime = Date.now();
            gameState.gameEnded = false;
            gameState.selectedSuspect = null;
            
            // 获取进度
            await loadGameProgress(caseId);
            
            // 更新UI
            elements.currentCaseTitle.textContent = gameState.currentCase.title;
            elements.totalClues.textContent = gameState.currentCase.clues.length;
            updateGameStats();
            
            // 开始计时
            startGameTimer();
            
            showPage('game');
            renderScene();
            renderNPCList();
            
            showToast(startData.message, 'info');
        }
    } catch (error) {
        console.error('开始案件失败:', error);
        showToast('开始案件失败', 'error');
    }
}

// 加载游戏进度
async function loadGameProgress(caseId) {
    try {
        const response = await fetch(`${API_BASE}/api/cases/${caseId}/progress`, {
            credentials: 'include'
        });
        
        const data = await response.json();
        
        if (data.success) {
            gameState.collectedClues = data.collectedClues || [];
            gameState.talkedNPCs = data.dialogues || [];
            
            if (data.progress) {
                gameState.hintsUsed = data.progress.hints_used || 0;
                gameState.currentHintIndex = gameState.hintsUsed;
            }
            
            if (data.notebook) {
                elements.notebookContent.value = data.notebook;
            }
            
            updateGameStats();
        }
    } catch (error) {
        console.error('加载游戏进度失败:', error);
    }
}

// 渲染场景
function renderScene() {
    const scene = gameState.currentCase.scenes[gameState.currentSceneIndex];
    elements.sceneName.textContent = scene.name;
    
    // 清空场景视图
    elements.sceneView.innerHTML = '';
    
    // 添加场景描述
    const description = document.createElement('div');
    description.className = 'scene-description';
    description.textContent = scene.description;
    elements.sceneView.appendChild(description);
    
    // 获取当前场景的线索
    const sceneClues = gameState.currentCase.clues.filter(
        clue => clue.scene === scene.id
    );
    
    // 获取所有NPC（不再按场景过滤，所有NPC都显示在地图上）
    const allNPCs = gameState.currentCase.npcs;
    
    // 渲染线索
    sceneClues.forEach(clue => {
        const isCollected = gameState.collectedClues.includes(clue.id);
        const clueEl = createSceneItem(
            'clue',
            clue,
            isCollected,
            () => showClueModal(clue)
        );
        elements.sceneView.appendChild(clueEl);
    });
    
    // 渲染所有NPC
    allNPCs.forEach(npc => {
        const hasTalked = gameState.talkedNPCs.some(t => t.npc_id === npc.id);
        const npcEl = createSceneItem(
            'npc',
            npc,
            hasTalked,
            () => startDialogue(npc)
        );
        elements.sceneView.appendChild(npcEl);
    });
    
    // 更新场景导航按钮状态
    elements.prevScene.disabled = gameState.currentSceneIndex === 0;
    elements.nextScene.disabled = gameState.currentSceneIndex === gameState.currentCase.scenes.length - 1;
}

// 线索图片映射
const clueImages = {
    // 案件1：午夜图书馆命案
    'clue-1': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=bloody%20numbers%20written%20on%20wooden%20desk%20mystery%20crime%20scene&image_size=square',
    'clue-2': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=broken%20coffee%20cup%20spilled%20on%20floor%20investigation&image_size=square',
    'clue-3': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=old%20loan%20document%20paper%20evidence%20detective&image_size=square',
    'clue-4': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=security%20camera%20monitor%20screen%20surveillance%20footage&image_size=square',
    'clue-5': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=empty%20hook%20where%20rope%20was%20stored%20storage%20room&image_size=square',
    'clue-6': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mobile%20phone%20call%20history%20screen%20detective%20clue&image_size=square',
    
    // 案件2：豪华游轮失踪案
    'clue-1': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=torn%20photograph%20pieces%20evidence%20mystery&image_size=square',
    'clue-2': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=white%20handkerchief%20with%20blood%20stains%20forensic&image_size=square',
    'clue-3': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=golden%20safe%20key%20luxury%20item%20mystery&image_size=square',
    'clue-4': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=blue%20fabric%20fibers%20on%20metal%20railing%20clue&image_size=square',
    'clue-5': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=old%20ship%20log%20book%20navigation%20records%20captain&image_size=square',
    'clue-6': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=bar%20receipt%20paper%20whiskey%20drinks%20evidence&image_size=square',
    
    // 案件3：古宅幽灵杀人事件
    'clue-1': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=locked%20wooden%20door%20from%20inside%20locked%20room%20mystery&image_size=square',
    'clue-2': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=dead%20body%20lying%20on%20ancient%20desk%20murder%20scene&image_size=square',
    'clue-3': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=lit%20candle%20dripping%20wax%20old%20mansion%20study&image_size=square',
    'clue-4': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ancient%20chinese%20painting%20scroll%20valuable%20artifact&image_size=square',
    'clue-5': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=family%20portrait%20paintings%20hanging%20on%20wall%20old%20mansion&image_size=square',
    'clue-6': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=thick%20hemp%20rope%20by%20ancient%20stone%20well&image_size=square'
};

// NPC头像图片映射
const npcImages = {
    // 案件1
    'npc-1': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=middle%20aged%20chinese%20man%20office%20worker%20suspicious%20expression%20portrait&image_size=square',
    'npc-2': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=young%20chinese%20woman%20librarian%20nervous%20look%20portrait&image_size=square',
    'npc-3': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=middle%20aged%20security%20guard%20uniform%20stern%20expression%20portrait&image_size=square',
    
    // 案件2
    'npc-1': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20chinese%20woman%20secretary%20business%20suit%20worried%20portrait&image_size=square',
    'npc-2': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=wealthy%20chinese%20businessman%20expensive%20suit%20angry%20expression%20portrait&image_size=square',
    'npc-3': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20chinese%20woman%20wealthy%20wife%20dress%20cold%20expression%20portrait&image_size=square',
    
    // 案件3
    'npc-1': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elderly%20chinese%20man%20family%20eldest%20son%20traditional%20clothing%20nervous%20portrait&image_size=square',
    'npc-2': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=middle%20aged%20chinese%20man%20second%20son%20rebel%20look%20angry%20portrait&image_size=square',
    'npc-3': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=young%20chinese%20woman%20third%20daughter%20mysterious%20smile%20elegant%20portrait&image_size=square'
};

// 创建场景物品
function createSceneItem(type, data, isInteracted, onClick) {
    const item = document.createElement('div');
    item.className = `scene-item ${type}-item ${isInteracted ? 'collected' : ''}`;
    
    // 计算位置（使用百分比）
    if (type === 'clue' && data.position) {
        item.style.left = `${data.position.x}%`;
        item.style.top = `${data.position.y}%`;
    } else {
        // NPC或没有位置信息的线索，给固定位置避免重叠
        let baseX, baseY;
        if (type === 'npc') {
            // 根据NPC ID分配固定位置
            const npcIndex = parseInt(data.id.replace('npc-', '')) || 0;
            baseX = 10 + (npcIndex * 25) + (gameState.currentSceneIndex * 5);
            baseY = 15 + (npcIndex * 20);
        } else {
            // 线索随机但固定位置
            const clueIndex = parseInt(data.id.replace('clue-', '')) || 0;
            baseX = 15 + (clueIndex * 12);
            baseY = 25 + (clueIndex * 10);
        }
        item.style.left = `${Math.min(baseX, 75)}%`;
        item.style.top = `${Math.min(baseY, 60)}%`;
    }
    
    // 创建图片容器
    const iconContainer = document.createElement('div');
    iconContainer.className = 'item-icon';
    
    if (type === 'clue') {
        // 线索使用图片
        const img = document.createElement('img');
        img.src = clueImages[data.id] || `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mystery%20clue%20evidence%20detective%20investigation&image_size=square`;
        img.alt = data.name;
        img.style.width = '60px';
        img.style.height = '60px';
        img.style.objectFit = 'cover';
        img.style.borderRadius = '8px';
        img.style.boxShadow = '0 2px 10px rgba(0,0,0,0.5)';
        iconContainer.appendChild(img);
    } else {
        // NPC使用图片
        const img = document.createElement('img');
        img.src = npcImages[data.id] || `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=portrait%20person%20detective%20game%20character&image_size=square`;
        img.alt = data.name;
        img.style.width = '70px';
        img.style.height = '70px';
        img.style.objectFit = 'cover';
        img.style.borderRadius = '50%';
        img.style.border = '3px solid rgba(233, 69, 96, 0.7)';
        img.style.boxShadow = '0 2px 15px rgba(233, 69, 96, 0.4)';
        iconContainer.appendChild(img);
    }
    
    const label = document.createElement('div');
    label.className = 'item-label';
    label.textContent = data.name;
    
    item.appendChild(iconContainer);
    item.appendChild(label);
    
    item.addEventListener('click', onClick);
    
    return item;
}

// 切换标签
function switchTab(tabId) {
    // 更新标签按钮状态
    elements.sidebarTabs.forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.tab === tabId) {
            tab.classList.add('active');
        }
    });
    
    // 更新面板显示
    document.querySelectorAll('.tab-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    
    const targetPanel = document.getElementById(`${tabId}-panel`);
    if (targetPanel) {
        targetPanel.classList.add('active');
    }
    
    // 如果是线索或NPC面板，更新内容
    if (tabId === 'clues') {
        renderCollectedClues();
    } else if (tabId === 'npc') {
        renderNPCList();
    }
}

// 渲染已收集的线索
function renderCollectedClues() {
    if (gameState.collectedClues.length === 0) {
        elements.collectedCluesList.innerHTML = '<p class="empty-message">还没有收集到线索，在场景中探索吧！</p>';
        return;
    }
    
    elements.collectedCluesList.innerHTML = '';
    
    gameState.collectedClues.forEach(clueId => {
        const clue = gameState.currentCase.clues.find(c => c.id === clueId);
        if (clue) {
            const item = document.createElement('div');
            item.className = 'clue-item';
            
            const importanceClass = clue.importance === '关键' ? 'importance-critical' : 'importance-important';
            
            item.innerHTML = `
                <h4>${clue.name}</h4>
                <p>${clue.description}</p>
                <span class="clue-importance-tag ${importanceClass}">${clue.importance}</span>
            `;
            
            elements.collectedCluesList.appendChild(item);
        }
    });
}

// 渲染NPC列表
function renderNPCList() {
    if (!gameState.currentCase) {
        elements.npcList.innerHTML = '<p class="empty-message">在场景中找到NPC并与他们对话</p>';
        return;
    }
    
    elements.npcList.innerHTML = '';
    
    gameState.currentCase.npcs.forEach(npc => {
        const hasTalked = gameState.talkedNPCs.some(t => t.npc_id === npc.id);
        
        const item = document.createElement('div');
        item.className = 'npc-item';
        item.innerHTML = `
            <div class="npc-avatar">${npc.avatar}</div>
            <div class="npc-info">
                <h4>${npc.name} ${hasTalked ? '✓' : ''}</h4>
                <p>${npc.role}</p>
            </div>
        `;
        
        item.addEventListener('click', () => startDialogue(npc));
        elements.npcList.appendChild(item);
    });
}

// 显示线索模态框
function showClueModal(clue) {
    document.getElementById('clue-modal-title').textContent = clue.name;
    document.getElementById('clue-description').textContent = clue.description;
    
    const importanceEl = document.getElementById('clue-importance');
    importanceEl.textContent = clue.importance;
    importanceEl.className = `clue-importance ${clue.importance === '关键' ? 'importance-critical' : 'importance-important'}`;
    
    // 存储当前线索
    elements.clueModal.dataset.clueId = clue.id;
    
    // 检查是否已收集
    const isCollected = gameState.collectedClues.includes(clue.id);
    const collectBtn = document.getElementById('collect-clue');
    
    if (isCollected) {
        collectBtn.textContent = '已收集';
        collectBtn.disabled = true;
    } else {
        collectBtn.textContent = '收集线索';
        collectBtn.disabled = false;
    }
    
    collectBtn.onclick = () => collectClue(clue.id);
    
    elements.clueModal.classList.add('active');
}

// 收集线索
async function collectClue(clueId) {
    try {
        const response = await fetch(`${API_BASE}/api/clues/${clueId}/collect`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ caseId: gameState.currentCase.id })
        });
        
        const data = await response.json();
        
        if (data.success) {
            if (!gameState.collectedClues.includes(clueId)) {
                gameState.collectedClues.push(clueId);
                updateGameStats();
                renderScene();
                renderCollectedClues();
                showToast('线索收集成功！', 'success');
            }
            closeAllModals();
        } else {
            showToast(data.message || '收集线索失败', 'error');
        }
    } catch (error) {
        console.error('收集线索失败:', error);
        showToast('收集线索失败', 'error');
    }
}

// 开始对话
let currentDialogueNPC = null;
let currentDialogueIndex = -1;

function startDialogue(npc) {
    currentDialogueNPC = npc;
    currentDialogueIndex = -1;
    
    document.getElementById('dialogue-npc-name').textContent = npc.name;
    document.getElementById('dialogue-avatar').textContent = npc.avatar;
    document.getElementById('dialogue-npc-name-response').textContent = npc.name + '：';
    
    // 显示对话选项
    renderDialogueOptions(npc);
    
    // 隐藏回复区域
    document.getElementById('dialogue-questions').style.display = 'block';
    document.getElementById('dialogue-response').style.display = 'none';
    document.getElementById('continue-dialogue').style.display = 'none';
    document.getElementById('close-dialogue').style.display = 'inline-block';
    
    elements.dialogueModal.classList.add('active');
}

// 渲染对话选项
function renderDialogueOptions(npc) {
    const questionsContainer = document.getElementById('dialogue-questions');
    questionsContainer.innerHTML = '';
    
    npc.dialogues.forEach((dialogue, index) => {
        const hasTalked = gameState.talkedNPCs.some(
            t => t.npc_id === npc.id && t.dialogue_id === dialogue.id
        );
        
        const option = document.createElement('button');
        option.className = 'dialogue-option';
        option.innerHTML = `${hasTalked ? '✓ ' : ''}${dialogue.question}`;
        
        if (!hasTalked) {
            option.addEventListener('click', () => showDialogueResponse(npc, dialogue, index));
        } else {
            option.style.opacity = '0.6';
            option.addEventListener('click', () => showDialogueResponse(npc, dialogue, index, true));
        }
        
        questionsContainer.appendChild(option);
    });
}

// 显示对话回复
async function showDialogueResponse(npc, dialogue, index, alreadyTalked = false) {
    currentDialogueIndex = index;
    
    // 显示回复
    document.getElementById('dialogue-question-text').textContent = dialogue.question;
    document.getElementById('dialogue-answer-text').textContent = dialogue.answer;
    document.getElementById('dialogue-hint').textContent = dialogue.hint;
    
    // 隐藏问题，显示回复
    document.getElementById('dialogue-questions').style.display = 'none';
    document.getElementById('dialogue-response').style.display = 'block';
    document.getElementById('continue-dialogue').style.display = 'inline-block';
    document.getElementById('close-dialogue').style.display = 'none';
    
    // 如果是第一次对话，记录到服务器
    if (!alreadyTalked) {
        try {
            await fetch(`${API_BASE}/api/npcs/${npc.id}/talk`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    caseId: gameState.currentCase.id,
                    dialogueId: dialogue.id
                })
            });
            
            // 更新本地状态
            gameState.talkedNPCs.push({
                npc_id: npc.id,
                dialogue_id: dialogue.id
            });
            
            renderNPCList();
        } catch (error) {
            console.error('记录对话失败:', error);
        }
    }
    
    // 继续对话按钮
    document.getElementById('continue-dialogue').onclick = () => {
        document.getElementById('dialogue-questions').style.display = 'block';
        document.getElementById('dialogue-response').style.display = 'none';
        document.getElementById('continue-dialogue').style.display = 'none';
        document.getElementById('close-dialogue').style.display = 'inline-block';
        renderDialogueOptions(npc);
    };
    
    // 结束对话按钮
    document.getElementById('close-dialogue').onclick = () => {
        closeAllModals();
    };
}

// 保存记事本
async function saveNotebook() {
    const content = elements.notebookContent.value;
    
    try {
        const response = await fetch(`${API_BASE}/api/notebook/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                caseId: gameState.currentCase.id,
                content
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showToast('记事本保存成功！', 'success');
        } else {
            showToast(data.message || '保存失败', 'error');
        }
    } catch (error) {
        console.error('保存记事本失败:', error);
        showToast('保存失败', 'error');
    }
}

// 显示提示
async function showHint() {
    if (!gameState.currentCase.hints || gameState.currentHintIndex >= gameState.currentCase.hints.length) {
        showToast('没有更多提示了', 'info');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/hints/get`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                caseId: gameState.currentCase.id,
                hintIndex: gameState.currentHintIndex
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            gameState.hintsUsed = data.hintsUsed;
            gameState.currentHintIndex = data.hintsUsed;
            
            document.getElementById('hint-stage').textContent = data.hint.stage;
            document.getElementById('hint-text').textContent = data.hint.text;
            document.getElementById('current-hint-num').textContent = data.hintsUsed;
            document.getElementById('total-hint-num').textContent = data.totalHints;
            
            updateGameStats();
            elements.hintModal.classList.add('active');
        } else {
            showToast(data.message || '获取提示失败', 'error');
        }
    } catch (error) {
        console.error('获取提示失败:', error);
        showToast('获取提示失败', 'error');
    }
}

// 显示指认模态框
function showAccuseModal() {
    const suspectsList = document.getElementById('suspects-list');
    suspectsList.innerHTML = '';
    
    gameState.currentCase.suspects.forEach(suspect => {
        const item = document.createElement('div');
        item.className = 'suspect-item';
        item.dataset.suspectId = suspect.id;
        
        item.innerHTML = `
            <div class="suspect-header">
                <span class="suspect-name">${suspect.name}</span>
                <span class="suspect-role">${suspect.role}</span>
            </div>
            <div class="suspect-info">
                <p><strong>动机：</strong>${suspect.motive}</p>
                <p><strong>不在场证明：</strong>${suspect.alibi}</p>
            </div>
        `;
        
        item.addEventListener('click', () => selectSuspect(suspect.id, item));
        suspectsList.appendChild(item);
    });
    
    gameState.selectedSuspect = null;
    document.getElementById('confirm-accuse').disabled = true;
    
    elements.accuseModal.classList.add('active');
}

// 选择嫌疑人
function selectSuspect(suspectId, element) {
    // 清除其他选择
    document.querySelectorAll('.suspect-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    // 选择当前
    element.classList.add('selected');
    gameState.selectedSuspect = suspectId;
    
    document.getElementById('confirm-accuse').disabled = false;
    
    // 确认指认
    document.getElementById('confirm-accuse').onclick = confirmAccuse;
}

// 确认指认
async function confirmAccuse() {
    if (!gameState.selectedSuspect) return;
    
    try {
        const response = await fetch(`${API_BASE}/api/accuse`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                caseId: gameState.currentCase.id,
                suspectId: gameState.selectedSuspect
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            closeAllModals();
            
            if (data.isCorrect) {
                // 指认正确
                gameState.gameEnded = true;
                stopGameTimer();
                
                // 显示指认结果
                showAccuseResult(true, data);
            } else {
                // 指认错误
                showAccuseResult(false, data);
            }
        }
    } catch (error) {
        console.error('指认失败:', error);
        showToast('指认失败', 'error');
    }
}

// 显示指认结果
function showAccuseResult(isCorrect, data) {
    const resultContent = document.getElementById('accuse-result-content');
    const resultTitle = document.getElementById('accuse-result-title');
    const continueBtn = document.getElementById('continue-investigation');
    const goToResultBtn = document.getElementById('go-to-result-from-accuse');
    
    if (isCorrect) {
        resultTitle.textContent = '🎉 指认正确！';
        resultTitle.className = 'result-success';
        resultContent.innerHTML = `
            <p style="font-size: 1.2rem; margin-bottom: 20px;">${data.message}</p>
            <p><strong>真凶：</strong>${data.culprit.name} (${data.culprit.role})</p>
            <p style="margin-top: 15px;">点击下方按钮查看完整结算。</p>
        `;
        continueBtn.style.display = 'none';
        goToResultBtn.style.display = 'inline-block';
        
        goToResultBtn.onclick = () => {
            closeAllModals();
            showResultModal(data.stats, true);
        };
    } else {
        resultTitle.textContent = '❌ 指认错误';
        resultTitle.className = 'result-fail';
        resultContent.innerHTML = `
            <p style="font-size: 1.2rem; margin-bottom: 20px;">${data.message}</p>
            <p>继续调查，寻找更多线索吧！</p>
        `;
        continueBtn.style.display = 'inline-block';
        goToResultBtn.style.display = 'none';
        
        continueBtn.onclick = () => {
            closeAllModals();
        };
    }
    
    elements.accuseResultModal.classList.add('active');
}

// 显示答案
async function showAnswer() {
    try {
        const response = await fetch(`${API_BASE}/api/answer`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                caseId: gameState.currentCase.id
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            gameState.gameEnded = true;
            stopGameTimer();
            
            // 填充答案模态框
            document.getElementById('answer-summary').textContent = data.solution.summary;
            document.getElementById('answer-motive').textContent = data.solution.motive;
            
            // 作案过程
            const processList = document.getElementById('answer-process-list');
            processList.innerHTML = '';
            data.solution.process.forEach(step => {
                const li = document.createElement('li');
                li.textContent = step;
                processList.appendChild(li);
            });
            
            // 关键证据
            const evidenceList = document.getElementById('answer-evidence-list');
            evidenceList.innerHTML = '';
            data.solution.evidence.forEach(evidence => {
                const li = document.createElement('li');
                li.textContent = evidence;
                evidenceList.appendChild(li);
            });
            
            // 查看结算按钮
            document.getElementById('go-to-result').onclick = () => {
                closeAllModals();
                showResultModal(data.stats, false);
            };
            
            elements.answerModal.classList.add('active');
        }
    } catch (error) {
        console.error('获取答案失败:', error);
        showToast('获取答案失败', 'error');
    }
}

// 显示结算模态框
function showResultModal(stats, solvedCorrectly) {
    // 格式化时间
    const timeStr = formatTime(stats.timeTaken);
    
    // 设置统计数据
    document.getElementById('stat-time').textContent = timeStr;
    document.getElementById('stat-hints').textContent = `${stats.hintsUsed} 次`;
    document.getElementById('stat-clues').textContent = `${stats.cluesCollected}/${stats.totalClues}`;
    
    // 证据链
    const evidenceEl = document.getElementById('stat-evidence');
    if (stats.evidenceChainComplete || stats.cluesCollected >= stats.totalClues * 0.8) {
        evidenceEl.textContent = '完整';
        evidenceEl.style.color = '#27ae60';
    } else {
        evidenceEl.textContent = '不完整';
        evidenceEl.style.color = '#e74c3c';
    }
    
    // 设置评价
    const resultIcon = document.getElementById('result-icon');
    const resultTitle = document.getElementById('result-title');
    const resultMessage = document.getElementById('result-message');
    const evaluationText = document.getElementById('result-evaluation-text');
    
    if (stats.usedAnswerButton) {
        // 使用了答案按钮
        resultIcon.textContent = '📖';
        resultTitle.textContent = '案件已了解';
        resultMessage.textContent = '你选择查看了答案，真相已经大白。';
        evaluationText.textContent = '侦探之路还很长，下次尝试自己找出真凶吧！虽然使用了答案，但了解案件真相也是一种学习。继续加油，下次一定能成为真正的名侦探！';
    } else if (solvedCorrectly) {
        // 正确解决
        resultIcon.textContent = '🏆';
        resultTitle.textContent = '完美破案！';
        resultMessage.textContent = '你成功找出了真凶！';
        
        // 根据表现给出评价
        let evaluation = '';
        if (stats.hintsUsed === 0 && stats.cluesCollected === stats.totalClues) {
            evaluation = '太棒了！你是真正的名侦探！没有使用任何提示，收集了所有线索，完美地解决了这个案件。你的推理能力令人钦佩，迷雾在你面前无所遁形！';
        } else if (stats.hintsUsed <= 1) {
            evaluation = '非常出色！你展现了优秀的侦探才能。只使用了少量提示就找到了真凶。继续保持这种敏锐的洞察力，你将成为顶尖的侦探！';
        } else {
            evaluation = '干得不错！你成功找到了真凶。虽然使用了一些提示，但最终的推理是正确的。多积累经验，下次一定能做得更好！';
        }
        evaluationText.textContent = evaluation;
    }
    
    // 返回案件列表按钮
    document.getElementById('back-to-cases-from-result').onclick = () => {
        closeAllModals();
        showPage('case-select');
    };
    
    elements.resultModal.classList.add('active');
}

// 游戏计时器
function startGameTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }
    
    gameState.timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - gameState.gameStartTime) / 1000);
        elements.gameTime.textContent = formatTime(elapsed);
    }, 1000);
}

function stopGameTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
}

// 格式化时间
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// 更新游戏统计
function updateGameStats() {
    elements.hintsUsedEl.textContent = gameState.hintsUsed;
    elements.cluesCount.textContent = gameState.collectedClues.length;
}

// 关闭所有模态框
function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

// 显示Toast提示
let toastTimeout = null;

function showToast(message, type = 'info') {
    elements.toast.textContent = message;
    elements.toast.className = `toast ${type} show`;
    
    if (toastTimeout) {
        clearTimeout(toastTimeout);
    }
    
    toastTimeout = setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}
