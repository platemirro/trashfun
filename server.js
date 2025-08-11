import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(cors());
app.use(express.static('public'));

const PORT = process.env.PORT || 3000;

// Random nickname generator
const ADJS = ['Savage','Spicy','Salty','Witty','Cheeky','Rowdy','Feral','Chaos','Grimy','Snarky','Zesty','Messy','Sassy','Trashy','Noisy','Bold','Wild','Funky','Nimble','Brisk'];
const NOUNS = ['Raccoon','Gremlin','Goblin','Ferret','Pigeon','Troll','Marmot','Corgi','Duck','Badger','Mole','Otter','Weasel','Gull','Crow','Mantis','Newt','Crab','Frog','Yak'];

function randomNick() {
  const adj = ADJS[Math.floor(Math.random() * ADJS.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const num = Math.floor(Math.random() * 999).toString().padStart(3, '0');
  return `${adj}${noun}${num}`;
}

const users = new Map(); // socketId -> { nick }

io.on('connection', (socket) => {
  const nick = randomNick();
  users.set(socket.id, { nick });

  socket.emit('system', { type: 'welcome', nick });
  socket.broadcast.emit('system', { type: 'join', nick });

  socket.on('chat:message', (payload) => {
    const text = String(payload?.text || '').slice(0, 500);
    if (!text.trim()) return;
    const sender = users.get(socket.id);
    io.emit('chat:message', { nick: sender?.nick || 'Anon', text, ts: Date.now() });
  });

  socket.on('nick:regen', () => {
    const u = users.get(socket.id);
    if (!u) return;
    const old = u.nick;
    u.nick = randomNick();
    users.set(socket.id, u);
    socket.emit('nick:update', { nick: u.nick });
    socket.broadcast.emit('system', { type: 'rename', from: old, to: u.nick });
  });

  socket.on('disconnect', () => {
    const u = users.get(socket.id);
    if (u) {
      io.emit('system', { type: 'leave', nick: u.nick });
      users.delete(socket.id);
    }
  });
});

server.listen(PORT, () => {
  console.log(`trashfun chat running on http://localhost:${PORT}`);
});
