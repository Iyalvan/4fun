'use strict';

const memoryGame = (() => {
  const board = $('board');
  const modes = document.querySelectorAll('[data-mode]');
  const choices = document.querySelectorAll('[data-size]');

  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => ({ big: l, name: l, letter: true }));

  const COLORS = ['#e03131','#1971c2','#2f9e44','#f08c00','#9c36b5','#0c8599','#e8590c','#6741d9'];
  const sets = { animals: ANIMALS, numbers: NUMBERS, letters: LETTERS };
  let mode = 'animals';
  const goal = 12;
  let pairs = 3, banked;
  let first;
  let matches;
  let locked;
  let timer;

  function pickCards() {
    if (mode !== 'mixed') return shuffle(sets[mode]).slice(0, pairs);
    const pools = shuffle(Object.values(sets)).map(shuffle);
    return Array.from({length: pairs}, (_, i) => pools[i % 3].pop());
  }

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
    showProgress(banked+matches,goal);
    $('peek').disabled = locked || matches === pairs;
  }

  // A round owns one delayed action at a time, including the hint and win screen.
  function start() {
    banked = 0;
    deal();
  }

  function deal() {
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
    $('status').textContent = 'Find ' + pairs + ' pairs.';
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
      if (locked) timer = setTimeout(() => {
        banked += matches;
        if (banked === goal) return celebrate('You found all twelve pairs!',true);
        deal();
      }, 1250);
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

  $('look').onclick = () => $('win').close();
  $('restart').onclick = start;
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
  function stop() {
    clearTimeout(timer);
    board.replaceChildren();
    first = null;
  }
  return { start, stop };
})();
