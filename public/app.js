const socket = io();
const messagesEl = document.getElementById('messages');
const nickEl = document.getElementById('nick');
const form = document.getElementById('form');
const input = document.getElementById('input');
const regenBtn = document.getElementById('regen');

function appendSystem(text) {
  const div = document.createElement('div');
  div.className = 'system';
  div.textContent = text;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function appendMessage(nick, text) {
  const row = document.createElement('div');
  row.className = 'msg';
  const n = document.createElement('div');
  n.className = 'nick';
  n.textContent = nick;
  const t = document.createElement('div');
  t.className = 'text';
  t.textContent = text;
  row.appendChild(n);
  row.appendChild(t);
  messagesEl.appendChild(row);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

socket.on('system', (evt) => {
  if (evt.type === 'welcome') {
    nickEl.textContent = `You are: ${evt.nick}`;
    appendSystem(`Welcome, ${evt.nick}!`);
  }
  if (evt.type === 'join') appendSystem(`${evt.nick} joined the chat`);
  if (evt.type === 'leave') appendSystem(`${evt.nick} left the chat`);
  if (evt.type === 'rename') appendSystem(`${evt.from} is now ${evt.to}`);
});

socket.on('nick:update', ({ nick }) => {
  nickEl.textContent = `You are: ${nick}`;
});

socket.on('chat:message', ({ nick, text }) => {
  appendMessage(nick, text);
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  socket.emit('chat:message', { text });
  input.value = '';
});

regenBtn.addEventListener('click', () => {
  socket.emit('nick:regen');
});
