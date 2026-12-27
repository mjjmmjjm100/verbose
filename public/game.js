// game.js

// 1. 获取核心 DOM 元素
const menu = document.getElementById('menu');
const roomLobby = document.getElementById('roomLobby');
const hud = document.getElementById('hud');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 2. 获取所有按钮
const startGameBtn = document.getElementById('startGameBtn');
const createRoomBtn = document.getElementById('createRoomBtn'); // 新增的创建房间
const joinRoomBtn = document.getElementById('joinRoomBtn');
const exitBtn = document.getElementById('exitBtn');
const lobbyLeaveBtn = document.getElementById('lobbyLeaveBtn');

// 3. 获取虚拟按键元素
const joyWrap = document.getElementById('joyWrap');
const joyStick = document.getElementById('joyStick');
const fireBtn = document.getElementById('fireBtn');
const jumpBtn = document.getElementById('jumpBtn');

// 4. 初始化 Canvas 尺寸
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// 5. 游戏全局状态
let gameState = 'menu'; // 当前状态: menu(菜单), lobby(大厅), playing(游戏中)
let player = { x: window.innerWidth/2, y: window.innerHeight/2, speed: 6, color: '#3b82f6' };

// ==========================================
// 界面与按钮逻辑 (完美隔离单机与联机)
// ==========================================

// 【单机模式】：纯本地运行，绝对不碰后端，0 消耗
startGameBtn.addEventListener('click', () => {
    console.log("启动单机模式... (无网络请求)");
    menu.classList.add('hidden');
    hud.classList.remove('hidden');
    gameState = 'playing';
});

// 【联机模式 - 创建房间】：只有点击这里，才去连接后端
createRoomBtn.addEventListener('click', () => {
    console.log("点击创建房间，准备连接后端服务器...");
    // 模拟生成一个 4 位数房间号
    const fakeRoomId = Math.floor(1000 + Math.random() * 9000); 
    const roomCodeElement = document.querySelector('.lobbyCodeBox b');
    if(roomCodeElement) roomCodeElement.innerText = fakeRoomId;
    
    menu.classList.add('hidden');
    roomLobby.classList.remove('hidden');
    gameState = 'lobby';
});

// 【联机模式 - 加入房间】
joinRoomBtn.addEventListener('click', () => {
    console.log("点击加入房间，准备连接后端服务器...");
    menu.classList.add('hidden');
    roomLobby.classList.remove('hidden');
    gameState = 'lobby';
});

// 离开大厅返回主菜单
lobbyLeaveBtn.addEventListener('click', () => {
    roomLobby.classList.add('hidden');
    menu.classList.remove('hidden');
    gameState = 'menu';
});

// 游戏中退出返回主菜单
exitBtn.addEventListener('click', () => {
    hud.classList.add('hidden');
    menu.classList.remove('hidden');
    gameState = 'menu';
});


// ==========================================
// 虚拟摇杆与按键控制逻辑 (修复点不动的问题)
// ==========================================

let joyActive = false;
let joyVector = { x: 0, y: 0 }; // 摇杆方向向量 (-1 到 1)

// 摇杆触摸开始
joyWrap.addEventListener('touchstart', (e) => {
    joyActive = true;
    handleJoyMove(e);
}, { passive: false });

// 摇杆触摸滑动
joyWrap.addEventListener('touchmove', (e) => {
    if (joyActive) handleJoyMove(e);
}, { passive: false });

// 摇杆触摸结束 (松开手指)
joyWrap.addEventListener('touchend', () => {
    joyActive = false;
    joyVector = { x: 0, y: 0 };
    joyStick.style.transform = `translate(0px, 0px)`; // 摇杆回弹到中心
});

// 处理摇杆滑动的数学计算
function handleJoyMove(e) {
    e.preventDefault(); // 防止手机屏幕跟着滑动
    const rect = joyWrap.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const touch = e.touches[0];
    let dx = touch.clientX - centerX;
    let dy = touch.clientY - centerY;
    
    // 限制摇杆最大拖动距离 (半径 35px)
    const distance = Math.min(Math.sqrt(dx * dx + dy * dy), 35);
    const angle = Math.atan2(dy, dx);
    
    const moveX = Math.cos(angle) * distance;
    const moveY = Math.sin(angle) * distance;
    
    joyStick.style.transform = `translate(${moveX}px, ${moveY}px)`;
    
    // 归一化向量，用于计算游戏角色速度
    joyVector = { x: moveX / 35, y: moveY / 35 }; 
}

// 射击按钮逻辑
let isFiring = false;
fireBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isFiring = true;
    fireBtn.style.background = 'rgba(255,0,0,0.9)'; // 按下变亮
});
fireBtn.addEventListener('touchend', () => {
    isFiring = false;
    fireBtn.style.background = 'rgba(220,38,38,0.82)'; // 松开恢复
});

// 跳跃按钮逻辑
jumpBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    console.log("玩家跳跃！");
});


// ==========================================
// 游戏主循环 (负责把画面画出来)
// ==========================================
function gameLoop() {
    if (gameState === 'playing') {
        // 1. 清空画布 (画个简单的沙漠背景)
        ctx.fillStyle = '#d4b483'; 
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 2. 根据摇杆向量更新玩家位置
        player.x += joyVector.x * player.speed;
        player.y += joyVector.y * player.speed;

        // 3. 绘制玩家 (蓝色方块)
        ctx.fillStyle = player.color;
        ctx.fillRect(player.x, player.y, 40, 40);
        
        // 4. 如果按下了开火键，画一颗子弹 (简单演示)
        if (isFiring) {
            ctx.fillStyle = 'yellow';
            ctx.fillRect(player.x + 15, player.y - 20, 10, 20);
 
