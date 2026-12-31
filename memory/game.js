'use strict';

const $ = id => document.getElementById(id);
const board = $('board');
const modes = document.querySelectorAll('[data-mode]');
const choices = document.querySelectorAll('[data-size]');

const ANIMALS = [
  { emoji: '🐶', name: 'Dog'      },
  { emoji: '🐱', name: 'Cat'      },
  { emoji: '🦁', name: 'Lion'     },
  { emoji: '🐰', name: 'Bunny'    },
  { emoji: '🐸', name: 'Frog'     },
  { emoji: '🐘', name: 'Elephant' },
  { emoji: '🐵', name: 'Monkey'   },
  { emoji: '🦒', name: 'Giraffe'  },
  { emoji: '🐷', name: 'Piggy'    },
  { emoji: '🦊', name: 'Fox'      },
  { emoji: '🐻', name: 'Bear'     },
  { emoji: '🐼', name: 'Panda'    },
  { emoji: '🐴', name: 'Horse'    },
  { emoji: '🦆', name: 'Duck'     },
  { emoji: '🐔', name: 'Chicken'  },
  { emoji: '🦉', name: 'Owl'      },
  { emoji: '🐟', name: 'Fish'     },
  { emoji: '🦋', name: 'Butterfly'},
  { emoji: '🐢', name: 'Turtle'   },
  { emoji: '🐭', name: 'Mouse'    },
];

const NUM_WORDS = ['One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'];
const NUMBERS = NUM_WORDS.map((w, i) => ({ big: String(i + 1), name: w }));

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => ({ big: l, name: l, letter: true }));

const COLORS = ['#e03131','#1971c2','#2f9e44','#f08c00','#9c36b5','#0c8599','#e8590c','#6741d9'];
const sets = { animals: ANIMALS, numbers: NUMBERS, letters: LETTERS };
const shuffle = items => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

let mode = 'animals';
let pairs = 3;
let first;
let matches;
let locked;
let timer;

function pickCards() {
  if (mode !== 'mixed') return shuffle(sets[mode]).slice(0, pairs);
  const pools = shuffle(Object.values(sets)).map(shuffle);
  return Array.from({length: pairs}, (_, i) => pools[i % 3].pop());
}

// Audio is optional. Choose a voice supplied by the browser if one is available.
let audioCtx;
let sounds = true;
let music = false;
let musicTimer;
let melodyIdx = 0;
const MELODY = [262, 330, 392, 330, 294, 349, 440, 349];

function initAudio() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  try {
    audioCtx ??= new Context();
    if (audioCtx.state !== 'running') audioCtx.resume().catch(() => {});
  } catch { /* Cards still work without audio support. */ }
}

function tone(freq, duration, delay = 0, backing = false) {
  if (!audioCtx || (!backing && !sounds) || document.hidden) return;
  const t = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = backing ? 'sine' : 'triangle';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(backing ? 0.035 : 0.10, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + duration);
}

function speak(text) {
  if (!sounds || document.hidden || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.85;
  utterance.pitch = 1.15;
  speechSynthesis.speak(utterance);
}

function updateMusic() {
  clearInterval(musicTimer);
  if (!music || document.hidden) return;
  const next = () => tone(MELODY[melodyIdx++ % MELODY.length], 0.5, 0, true);
  next();
  musicTimer = setInterval(next, 550);
}

$('sound').onclick = () => {
  sounds = !sounds;
  $('sound').setAttribute('aria-pressed', sounds);
  if (sounds) {
    initAudio();
    speak('Tap two cards to find a match!');
  } else window.speechSynthesis?.cancel();
};

$('music').onclick = () => {
  music = !music;
  $('music').setAttribute('aria-pressed', music);
  if (music) initAudio();
  updateMusic();
};

document.addEventListener('visibilitychange', () => {
  if (document.hidden) window.speechSynthesis?.cancel();
  updateMusic();
});

function face(item, index) {
  const symbol = item.emoji || item.big;
  const caption = item.letter ? item.big.toLowerCase() : item.name;
  const color = item.emoji ? 'inherit' : COLORS[index % COLORS.length];
  return `<span class="flip" aria-hidden="true">
    <span class="cover">?</span>
    <span class="picture">
      <span class="symbol ${item.emoji ? 'animal' : ''}" style="color:${color}">${symbol}</span>
      <span class="name">${caption}</span>
    </span>
  </span>`;
}

function show(card, up) {
  card.classList.toggle('up', up);
  const label = up ? card.dataset.name : 'Hidden card ' + card.dataset.position;
  card.setAttribute('aria-label', label);
}

function updateCount() {
  $('count').textContent = matches + ' / ' + pairs;
  $('peek').disabled = locked || matches === pairs;
}

// A round owns one delayed action at a time, including the hint and win screen.
function start() {
  clearTimeout(timer);
  window.speechSynthesis?.cancel();
  $('win').close();
  $('sizes').close();
  first = null;
  matches = 0;
  locked = false;
  updateCount();
  modes.forEach(el => el.setAttribute('aria-pressed', el.dataset.mode === mode));
  choices.forEach(el => el.setAttribute('aria-pressed', Number(el.dataset.size) === pairs));
  const picked = pickCards();
  const deck = shuffle([...picked, ...picked]);
  board.dataset.pairs = pairs;
  board.replaceChildren(...deck.map((item, i) => {
    const card = document.createElement('button');
    card.className = 'card';
    card.dataset.name = item.name;
    card.dataset.position = i + 1;
    card.innerHTML = face(item, picked.indexOf(item));
    show(card, false);
    card.onclick = () => flip(card, item);
    return card;
  }));
  $('status').textContent = 'New game. Find ' + pairs + ' pairs.';
}

function flip(card, item) {
  if (locked || card.classList.contains('up')) return;
  if (sounds) initAudio();
  show(card, true);
  tone(660, 0.12);
  speak(item.letter ? 'Letter ' + item.name : item.name);
  if (!first) {
    first = card;
    return;
  }

  const a = first;
  const b = card;
  const same = a.dataset.name === b.dataset.name;
  first = null;
  locked = true;
  updateCount();
  timer = setTimeout(() => {
    if (same) {
      for (const tile of [a, b]) {
        tile.classList.add('matched');
        tile.setAttribute('aria-label', item.name + ', matched');
        tile.setAttribute('aria-disabled', 'true');
      }
      matches++;
      [523, 659, 784].forEach((f, i) => tone(f, 0.24, i * 0.12));
      $('status').textContent = item.name + ' matched. ' + matches + ' of ' + pairs + ' pairs.';
    } else {
      show(a, false);
      show(b, false);
      $('status').textContent = 'Try another pair.';
    }
    locked = matches === pairs;
    updateCount();
    if (locked) timer = setTimeout(celebrate, 740);
  }, same ? 420 : 1450);
}

$('peek').onclick = () => {
  if (locked) return;
  locked = true;
  updateCount();
  const hidden = [...board.querySelectorAll('.card:not(.up)')];
  hidden.forEach(c => show(c, true));
  $('status').textContent = 'Take a peek!';
  speak('Take a peek!');
  timer = setTimeout(() => {
    hidden.forEach(c => show(c, false));
    locked = false;
    updateCount();
    $('status').textContent = 'Your turn.';
  }, pairs === 6 ? 4000 : 2900);
};

function celebrate() {
  $('sizes').close();
  $('result').textContent = 'You found all ' + pairs + ' pairs!';
  $('win').showModal();
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .25, i * .15));
  speak('Yay! Great job!');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#ff685e','#ffd33a','#72dd8e','#4dabf7','#cc5de8'];
  for (let i = 0; i < 48; i++) {
    const piece = document.createElement('i');
    piece.className = 'confetti';
    piece.style.left = Math.random() * 100 + '%';
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = Math.random() * 0.65 + 's';
    piece.style.animationDuration = 1.4 + Math.random() * 1.3 + 's';
    piece.onanimationend = () => piece.remove();
    $('win').append(piece);
  }
}

$('win').onclose = () => $('win').querySelectorAll('i').forEach(c => c.remove());
$('look').onclick = () => $('win').close();
$('play').onclick = $('restart').onclick = start;
$('settings').onclick = () => $('sizes').showModal();
choices.forEach(button => button.onclick = () => {
  pairs = Number(button.dataset.size);
  start();
});
modes.forEach(button => button.onclick = () => {
  if (mode !== button.dataset.mode) {
    mode = button.dataset.mode;
    start();
  }
  speak(button.textContent.replace(/123|ABC/, '').trim());
});
start();
