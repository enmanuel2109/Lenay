const replies = [
  'Meow meow meow',
  'Soy una boludaaaaaa',
  'boludaaaaa yo soy',
  'Rawwwrrr',
  'No se k estoy diciendo',
  'No tengo nada mejor k hacer',
  'Yo estaba mirando el césped crecer todo el dia y tome un descanso para dar opiniónes que nadie me pregunto',
  'Opiniónessss',
  'Mas opinionessss',
  'Amo hablar sin saber 🥰',
  'Vi una estrella fugaz y pedí que no cumplas tus sueños 💫',
  'Ya di mi opinión, ahora me voy a mirar el ventilador girar',
  'blaaaaaahhhh',
  'asdkfjlasdklf',
  'ajsdñlfkjañlsdjfñlkjasd',
  'RAWRRRRR',
  'meow meow meow meow',
  'mmmmmmmmmmmmmmmmmmmm',
  'shhh estoy canalizando boludeces del más allá',
  'me metí en tu vida solo para decir esto',
];

const emojis = [
  ['👍', 'Me gusta'],
  ['❤️', 'Corazón'],
  ['😂', 'Risa'],
  ['😮', 'Sorpresa'],
  ['😢', 'Tristeza'],
  ['✨', 'Destellos'],
];

const byId = id => document.getElementById(id);
const chat = document.querySelector('.chat-shell');
const history = byId('chat-history');
const messages = byId('chat-messages');
const form = byId('chat-compose');
const input = byId('mensaje');
const send = byId('chat-send');
const presence = byId('chat-presence');
const typing = byId('chat-typing');
const status = byId('typing-status');
const restart = byId('chat-restart');
const resetDialog = byId('chat-reset-dialog');

const opening = 'Rawwwrrr';
const picker = document.createElement('div');
picker.id = 'emoji-picker';
picker.className = 'chat-emoji-picker';
picker.setAttribute('role', 'group');
picker.setAttribute('aria-label', 'Elegir una reacción');

let deck = [];
let lastReply = opening;
const pendingReplies = [];
let repliesUntilReaction;
let replyTimer;
let reactionOpener;

function atEnd() {
  return history.scrollHeight - history.scrollTop - history.clientHeight < 72;
}

function scrollToEnd() {
  history.scrollTop = history.scrollHeight;
}

function drawReply() {
  if (!deck.length) {
    deck = [...replies];
    for (let index = deck.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [deck[index], deck[other]] = [deck[other], deck[index]];
    }
    const last = deck.length - 1;
    if (deck[last] === lastReply) [deck[last], deck[0]] = [deck[0], deck[last]];
  }
  lastReply = deck.pop();
  return lastReply;
}

function addMessage(text, sent = false, animate = true) {
  const item = document.createElement('li');
  item.className = sent ? 'chat-item chat-item--sent' : 'chat-item';
  if (animate) item.classList.add('chat-item--new');

  const bubble = document.createElement('p');
  bubble.className = 'chat-bubble';
  const sender = document.createElement('span');
  sender.className = 'chat-visually-hidden';
  sender.textContent = sent ? 'Tú. ' : 'Boluda. ';
  bubble.append(sender, text);

  const reaction = document.createElement('button');
  reaction.type = 'button';
  reaction.className = 'chat-reaction';
  reaction.setAttribute('aria-expanded', 'false');
  reaction.setAttribute('aria-label', 'Reaccionar al mensaje');
  const icon = document.createElement('span');
  icon.textContent = '☺+';
  icon.setAttribute('aria-hidden', 'true');
  reaction.append(icon);
  reaction.addEventListener('click', () => openPicker(reaction));

  const reactions = document.createElement('div');
  reactions.className = 'chat-message-reactions';
  reactions.append(reaction);
  item.append(bubble, reactions);
  messages.append(item);
  return reactions;
}

function reactionInterval() {
  return 2 + Math.floor(Math.random() * 3);
}

function addBoludaReaction(reactions) {
  repliesUntilReaction--;
  if (repliesUntilReaction) return;
  repliesUntilReaction = reactionInterval();

  const [emoji, label] = emojis[Math.floor(Math.random() * emojis.length)];
  const badge = document.createElement('span');
  badge.className = 'chat-auto-reaction';
  badge.textContent = emoji;
  badge.setAttribute('role', 'img');
  badge.setAttribute('aria-label', `Boluda reaccionó. ${label}`);
  badge.title = 'Reacción de Boluda';
  reactions.prepend(badge);
}

function setTyping(active) {
  chat.dataset.state = active ? 'typing' : 'idle';
  typing.hidden = !active;
  presence.textContent = active ? 'escribiendo…' : 'en línea';
  status.textContent = active ? 'Boluda está escribiendo.' : '';
}

function queueReply() {
  if (replyTimer !== undefined || !pendingReplies.length) return;
  const text = drawReply();
  const delay = Math.min(1650, 570 + text.length * 9) + Math.random() * 200;
  const pinned = atEnd();
  setTyping(true);
  if (pinned) scrollToEnd();

  replyTimer = window.setTimeout(() => {
    const follow = atEnd() && !reactionOpener;
    setTyping(false);
    addBoludaReaction(pendingReplies.shift());
    addMessage(text);
    replyTimer = undefined;
    if (follow) scrollToEnd();
    queueReply();
  }, delay);
}

function closePicker(restoreFocus = false) {
  if (!reactionOpener) return;
  picker.remove();
  reactionOpener.setAttribute('aria-expanded', 'false');
  reactionOpener.removeAttribute('aria-controls');
  if (restoreFocus) reactionOpener.focus({ preventScroll: true });
  reactionOpener = undefined;
}

function react(emoji, label) {
  const trigger = reactionOpener;
  const previous = trigger.dataset.emoji;
  const next = previous === emoji ? '' : emoji;
  if (next) trigger.dataset.emoji = next;
  else delete trigger.dataset.emoji;
  trigger.firstElementChild.textContent = next || '☺+';
  trigger.setAttribute('aria-label', next ? `Cambiar reacción. ${label}` : 'Reaccionar al mensaje');
  closePicker(true);
}

function openPicker(trigger) {
  const wasOpen = trigger === reactionOpener;
  closePicker();
  if (wasOpen) return;

  reactionOpener = trigger;
  trigger.setAttribute('aria-expanded', 'true');
  trigger.setAttribute('aria-controls', picker.id);
  picker.replaceChildren(...emojis.map(([emoji, label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = emoji;
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(trigger.dataset.emoji === emoji));
    button.addEventListener('click', () => react(emoji, label));
    return button;
  }));
  trigger.closest('.chat-item').append(picker);
  const clipped = picker.getBoundingClientRect().bottom - history.getBoundingClientRect().bottom;
  if (clipped > 0) history.scrollTop += clipped + 8;
  const nextFocus = picker.querySelector('[aria-pressed="true"]') ?? picker.firstElementChild;
  nextFocus.focus({ preventScroll: true });
}

function updateSend() {
  send.disabled = !input.value.trim();
}

function resetChat() {
  window.clearTimeout(replyTimer);
  replyTimer = undefined;
  pendingReplies.length = 0;
  repliesUntilReaction = reactionInterval();
  deck = [];
  lastReply = opening;
  setTyping(false);
  closePicker();
  form.reset();
  updateSend();
  restart.disabled = true;
  messages.replaceChildren();
  addMessage(opening, false, false);
  history.scrollTop = 0;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  closePicker();
  pendingReplies.push(addMessage(text, true));
  input.value = '';
  updateSend();
  input.focus({ preventScroll: true });
  restart.disabled = false;
  scrollToEnd();
  queueReply();
});
input.addEventListener('input', updateSend);
document.addEventListener('pointerdown', event => {
  if (reactionOpener && !picker.contains(event.target) && !reactionOpener.contains(event.target)) closePicker();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && reactionOpener) {
    event.preventDefault();
    closePicker(true);
  }
});
restart.addEventListener('click', () => {
  closePicker();
  resetDialog.returnValue = 'cancel';
  resetDialog.showModal();
});
resetDialog.addEventListener('close', () => {
  if (resetDialog.returnValue === 'restart') {
    resetChat();
    input.focus({ preventScroll: true });
  }
});

// Ajusta la página cuando el teclado reduce solo la parte visible del navegador.
const viewport = window.visualViewport;
if (viewport) {
  const updateChatHeight = () => {
    const pinned = atEnd();
    const height = viewport.scale === 1 ? `${viewport.height}px` : '';
    document.body.style.setProperty('--boluda-viewport-height', height);
    if (pinned) scrollToEnd();
  };
  viewport.addEventListener('resize', updateChatHeight);
  updateChatHeight();
}

input.disabled = false;
resetChat();
