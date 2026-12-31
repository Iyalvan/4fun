'use strict';

const $ = id => document.getElementById(id);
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

const shuffle = items => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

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
  const voices = speechSynthesis.getVoices().filter(v => v.localService && /^en([-_]|$)/i.test(v.lang));
  const voice = voices.find(v => v.default) || voices.find(v => v.lang === 'en-IN') || voices[0];
  if (!voice) return;
  utterance.voice = voice;
  utterance.lang = voice.lang;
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
    speak(instructions());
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

function celebrate(result, review = false) {
  $('look').hidden = !review;
  $('sizes').close();
  $('result').textContent = result;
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
