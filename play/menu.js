'use strict';

const titles = {
  home: 'Choose a game', memory: 'Memory Fun', count: 'Count Along',
  odd: 'Odd One Out', pop: 'Bubble Pop', patterns: 'Pattern Train',
  shapes: 'Shape Builder', puzzle: 'Picture Puzzle', colours: 'Colour Garden'
};
let current;

function instructions() {
  if (current === 'home') return 'Choose a game!';
  if (current === 'memory') return 'Tap two cards to find a match!';
  if (current === 'pop') return 'Pop the bubbles to find the animals!';
  if (discover.has(current)) return discover.instruction();
  return $('question').textContent;
}

function replay() {
  $('win').close();
  if (current === 'memory') memoryGame.start();
  else if (discover.has(current)) discover.start(current);
  else activities.start(current);
}

function openGame(name, fromTap = false) {
  if (sounds && fromTap) initAudio();
  window.speechSynthesis?.cancel();
  memoryGame.stop();
  activities.stop();
  discover.stop();
  $('sizes').close();
  $('win').close();
  $('status').textContent = '';
  current = Object.hasOwn(titles, name) ? name : 'home';
  document.body.dataset.game = current;
  $('field').classList.toggle('discover', discover.has(current));
  document.title = titles[current] + ' · 4fun';
  const home = current === 'home';
  const memory = current === 'memory';
  $('home').hidden = !home;
  $('memoryView').hidden = !memory;
  $('activity').hidden = home || memory;
  $('settings').hidden = !memory;
  document.querySelector('.progress').hidden = home;
  document.querySelector('.unit').hidden = !memory;
  if (!home && !memory) {
    $('activityTitle').src = 'play/' + current + '.svg';
    $('activityTitle').alt = titles[current];
  }
  if (!home) replay();
  if (fromTap && (home || memory)) speak(instructions());
  window.scrollTo(0, 0);
}

function selectGame(name) {
  const hash = name === 'home' ? '' : '#' + name;
  if (location.hash !== hash) {
    try {
      history.pushState(null, '', location.pathname + location.search + hash);
    } catch {
      location.hash = hash;
    }
  }
  openGame(name, true);
}

for (const button of document.querySelectorAll('[data-play]')) {
  button.onclick = () => selectGame(button.dataset.play);
}
$('homeButton').onclick = $('allGames').onclick = () => selectGame('home');
$('play').onclick = $('reset').onclick = replay;
$('listen').onclick = () => speak(instructions());
$('sound').addEventListener('click', () => { $('listen').hidden = !sounds; });
window.addEventListener('hashchange', () => openGame(location.hash.slice(1)));
openGame(location.hash.slice(1));
