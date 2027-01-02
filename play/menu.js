'use strict';

registerGames(['memory'], memoryGame, {view:'memoryView', guide:'Tap two cards to find a match!'});
registerGames(['drive','catch','hop'], arcade, {view:'arcadeView'});
registerGames(['patterns','shapes','puzzle','colours'], discover, {board:'discover'});
registerGames(['maze'], room, {board:'room'});
registerGames(['faces','draw'], room, {board:'room', unscored:true});

let active;
const tiles = document.querySelectorAll('[data-play]');
const groups = document.querySelectorAll('[data-group]');
for (const tile of tiles) {
  const game = gameLibrary.get(tile.dataset.play);
  if (!game) throw new Error('Missing controller for ' + tile.dataset.play);
  game.id = tile.dataset.play;
  game.title = tile.querySelector('.caption').textContent.trim();
  game.category = tile.dataset.category;
}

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
  if (!active) return 'Choose a game!';
  return active.guide || active.controller.instruction();
}

function replay() {
  $('win').close();
  active.controller.start(active.id,active.title);
}

function openGame(name, fromTap = false) {
  if (sounds && fromTap) initAudio();
  window.speechSynthesis?.cancel();
  active?.controller.stop();
  $('sizes').close();
  $('win').close();
  $('status').textContent = '';
  active = gameLibrary.get(name);
  const view = active?.view || 'home';
  const memory = view === 'memoryView';
  document.body.dataset.game = active?.id || 'home';
  document.title = (active?.title || 'Choose a game') + ' · 4fun';
  if (active) category(active.category);
  for (const el of document.querySelectorAll('main')) el.hidden = el.id !== view;
  $('offline').hidden = !!active;
  $('settings').hidden = !memory;
  document.querySelector('.progress').hidden = !active;
  document.querySelector('.unit').hidden = !memory;
  document.querySelector('.score').hidden = !!active?.unscored;
  $('field').className = active?.board || '';
  if (view === 'activity') {
    $('activityTitle').src = 'play/' + active.id + '.svg';
    $('activityTitle').alt = active.title;
  }
  if (active) replay();
  if (fromTap && (!active || memory)) speak(instructions());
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
