'use strict';

const titles = {
  drive:'Little Driver', catch:'Fruit Catch', hop:'Bunny Hop', stars:'Star Tap',
  letters:'Letter Hunt', maze:'Honey Trail', draw:'Doodle Pad', faces:'Funny Faces',
  home: 'Choose a game', memory: 'Memory Fun', count: 'Count Along',
  odd: 'Odd One Out', pop: 'Bubble Pop', patterns: 'Pattern Train',
  shapes: 'Shape Builder', puzzle: 'Picture Puzzle', colours: 'Colour Garden'
};
let current;
const tiles = document.querySelectorAll('[data-play]');
const groups = document.querySelectorAll('[data-group]');
function category(name) {
  groups.forEach(b => b.setAttribute('aria-pressed',b.dataset.group === name));
  tiles.forEach(tile => { tile.hidden = tile.dataset.category !== name; });
}
groups.forEach(button => {
  button.onclick = () => {
    category(button.dataset.group);
    speak(button.dataset.group);
  };
});

function instructions() {
  if (current === 'home') return 'Choose a game!';
  if (current === 'memory') return 'Tap two cards to find a match!';
  if (arcade.has(current)) return arcade.instruction();
  if (room.has(current)) return room.instruction();
  if (current === 'pop') return 'Pop the bubbles to find the animals!';
  if (discover.has(current)) return discover.instruction();
  return $('question').textContent;
}

function replay() {
  $('win').close();
  if (current === 'memory') memoryGame.start();
  else if (arcade.has(current)) arcade.start(current);
  else if (room.has(current)) room.start(current);
  else if (discover.has(current)) discover.start(current);
  else activities.start(current);
}

function openGame(name, fromTap = false) {
  if (sounds && fromTap) initAudio();
  window.speechSynthesis?.cancel();
  arcade.stop();
  room.stop();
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
  const handheld = arcade.has(current);
  const activeTile = Array.from(tiles).find(tile => tile.dataset.play === current);
  if (activeTile) category(activeTile.dataset.category);
  $('offline').hidden = !home;
  $('arcadeView').hidden = !handheld;
  $('field').classList.toggle('room',room.has(current));
  $('home').hidden = !home;
  $('memoryView').hidden = !memory;
  $('activity').hidden = home || memory || handheld;
  $('settings').hidden = !memory;
  document.querySelector('.progress').hidden = home;
  document.querySelector('.unit').hidden = !memory;
  document.querySelector('.score').hidden = current === 'draw' || current === 'faces';
  if (!home && !memory && !handheld) {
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

for (const button of tiles) {
  button.onclick = () => selectGame(button.dataset.play);
}
$('homeButton').onclick = $('allGames').onclick = () => selectGame('home');
$('play').onclick = $('reset').onclick = replay;
$('listen').onclick = () => speak(instructions());
$('sound').addEventListener('click', () => { $('listen').hidden = !sounds; });
window.addEventListener('hashchange', () => openGame(location.hash.slice(1)));
openGame(location.hash.slice(1));
