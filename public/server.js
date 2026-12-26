const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => res.send('FPS server running'));

const USERS_FILE = path.join(__dirname, 'users.json');
let users = {};
if (fs.existsSync(USERS_FILE)) {
  try { users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8')); } catch(e) { users = {}; }
}
function saveUsers() {
  try { fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2)); } catch(e) {}
}

const rooms = new Map();

function makeRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code;
  do {
    code = '';
    for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
  } while (rooms.has(code));
  return code;
}

function getRoomPlayers(code) {
  const room = rooms.get(code);
  return room ? Array.from(room.players.values()) : [];
}

function broadcastState(code) {
  const room = rooms.get(code);
  if (!room) return;
  io.to(code).emit('state', {
    players: getRoomPlayers(code),
    tanks: Array.from(room.tanks.values()),
    bullets: room.bullets
  });
}

io.on('connection', (socket) => {
  let currentUser = null;
  let currentRoom = null;

  socket.on('auth', ({ username, password }, cb) => {
    if (!username || !password || username.length < 2 || password.length < 3) {
      return cb({ ok: false, msg: '用户名至少2位，密码至少3位' });
    }
    if (users[username]) {
      if (users[username].password !== password) {
        return cb({ ok: false, msg: '密码错误' });
      }
    } else {
      users[username] = { password };
      saveUsers();
    }
    currentUser = username;
    cb({ ok: true, username });
  });

  socket.on('createRoom', () => {
    if (!currentUser) return;
    const code = makeRoomCode();
    rooms.set(code, { players: new Map(), tanks: new Map(), bullets: [] });
    socket.emit('roomCreated', code);
  });

  socket.on('joinRoom', ({ code, className }, cb) => {
    if (!currentUser) return cb({ ok: false, msg: '未登录' });
    code = (code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room) return cb({ ok: false, msg: '房间不存在' });
    if (room.players.size >= 20) return cb({ ok: false, msg: '房间满了' });

    const redCount = Array.from(room.players.values()).filter(p => p.team === 'red').length;
    const blueCount = room.players.size - redCount;
    const team = redCount <= blueCount ? 'red' : 'blue';

    const player = {
      id: socket.id,
      username: currentUser,
      team,
      class: className || 'infantry',
      x: team === 'red' ? -15 : 15,
      y: 0,
      z: 0,
      yaw: team === 'red' ? 0 : Math.PI,
      hp: 100,
      alive: true,
      inTank: null
    };
    room.players.set(socket.id, player);
    socket.join(code);
    currentRoom = code;

    cb({ ok: true, team, player });
    io.to(code).emit('playerJoined', player);
    broadcastState(code);
  });

  socket.on('move', ({ x, z, yaw }) => {
    if (!currentRoom) return;
    const room = rooms.get(currentRoom);
    if (!room) return;
    const p = room.players.get(socket.id);
    if (!p || !p.alive || p.inTank) return;
    p.x = x; p.z = z; p.yaw = yaw;
  });

  socket.on('switchClass', (className) => {
    if (!currentRoom) return;
    const room = rooms.get(currentRoom);
    const p = room?.players.get(socket.id);
    if (!p || !p.alive) return;
    p.class = className;
    broadcastState(currentRoom);
  });

  socket.on('shoot', ({ yaw, pitch, cls }) => {
    if (!currentRoom) return;
    const room = rooms.get(currentRoom);
    const p = room?.players.get(socket.id);
    if (!p || !p.alive || p.inTank) return;
    room.bullets.push({
      id: socket.id + '_' + Date.now(),
      owner: socket.id,
      team: p.team,
      x: p.x, y: 1.4, z: p.z,
      dx: Math.sin(yaw), dy: Math.sin(pitch), dz: Math.cos(yaw),
      class: cls || p.class,
      life: 2
    });
  });

  socket.on('spawnTank', () => {
    if (!currentRoom) return;
    const room = rooms.get(currentRoom);
    const p = room?.players.get(socket.id);
    if (!p || !p.alive || p.class !== 'tanker' || p.inTank) return;
    const tank = {
      id: 'tank_' + socket.id + '_' + Date.now(),
      team: p.team,
      x: p.x, z: p.z, yaw: p.yaw,
      hp: 350,
      driver: socket.id
    };
    room.tanks.set(tank.id, tank);
    p.inTank = tank.id;
    broadcastState(currentRoom);
  });

  socket.on('exitTank', () => {
    if (!currentRoom) return;
    const room = rooms.get(currentRoom);
    const p = room?.players.get(socket.id);
    if (!p || !p.inTank) return;
    const tank = room.tanks.get(p.inTank);
    if (tank) {
      p.x = tank.x + 2; p.z = tank.z; p.yaw = tank.yaw;
      room.tanks.delete(tank.id);
    }
    p.inTank = null;
    broadcastState(currentRoom);
  });

  socket.on('d
