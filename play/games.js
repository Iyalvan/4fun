'use strict';

const activities = (() => {
  const field = $('field');
  const objects = [
    ['🍎', 'apple'], ['🚗', 'car'], ['⭐', 'star'], ['🦋', 'butterfly', 'butterflies'],
    ['🍓', 'strawberry', 'strawberries'], ['🎈', 'balloon'], ['🚀', 'rocket'], ['🐝', 'bee']
  ];
  const rounds = 5;
  const bubbles = 9;
  let game, done, busy, timer, items, amounts;

  function stop() {
    clearTimeout(timer);
    field.replaceChildren();
  }

  function button(label, text, style, handler) {
    const el = document.createElement('button');
    el.setAttribute('aria-label', label);
    el.textContent = text;
    el.className = style;
    el.onclick = () => { if (!busy) handler(el); };
    return el;
  }

  function progress() {
    $('count').textContent = done + ' / ' + (game === 'pop' ? bubbles : rounds);
  }

  function ask(text) {
    $('question').textContent = text;
    speak(text);
  }

  function tryAgain(el, hint) {
    el.classList.add('retry');
    el.setAttribute('aria-disabled', 'true');
    el.onclick = null;
    speak(hint);
    $('status').textContent = hint;
  }

  function success(el, praise) {
    busy = true;
    done++;
    progress();
    el.classList.add('correct');
    ask(praise);
    tone(784, .25);
    timer = setTimeout(() => {
      if (done === rounds) {
        celebrate(game === 'count' ? 'You counted all five sets!' : 'You spotted all five animals!');
      } else next();
    }, 1350);
  }

  function oddOneOut() {
    const [regular, special] = items.splice(0, 2);
    const index = Math.floor(Math.random() * 6);
    let misses = 0;
    ask('Which one is different?');
    for (let i = 0; i < 6; i++) {
      const animal = i === index ? special : regular;
      const tile = button(animal.name, animal.emoji, 'animalTile', el => {
        if (i === index) return success(el, 'Yes! ' + special.name + '!');
        misses++;
        const hint = misses === 1 ? 'Look for a different animal.' : 'Find the ' + special.name + '!';
        tryAgain(el, hint);
        if (misses >= 2) field.children[index].classList.add('hint');
      });
      field.append(tile);
    }
  }

  function countAlong() {
    const [picture, word, plural = word + 's'] = items[done];
    const answer = amounts[done];
    let touched = 0;
    const prompt = 'How many ' + plural + '?';
    $('question').textContent = prompt;
    speak(done === 0 ? prompt + ' Tap each ' + word + ' to count. Then tap the number.' : prompt);
    const things = document.createElement('div');
    things.className = 'things';
    things.setAttribute('role', 'group');
    things.setAttribute('aria-label', 'Tap each ' + word + ' to count.');
    const numbers = document.createElement('div');
    numbers.className = 'answers';
    for (let i = 0; i < answer; i++) {
      things.append(button(word, picture, 'thing', el => {
        if (el.dataset.step) {
          speak(NUM_WORDS[Number(el.dataset.step) - 1]);
          return;
        }
        touched++;
        el.dataset.step = String(touched);
        el.setAttribute('aria-label', word + ' ' + touched);
        tone(660, .11);
        speak(NUM_WORDS[touched - 1]);
        if (touched === answer) {
          $('question').textContent = 'Find ' + answer + '!';
          $('status').textContent = 'You counted ' + answer + '. Tap that number.';
        }
      }));
    }
    // Keep the number choices close enough to practise counting one by one.
    const start = Math.min(3, Math.max(1, answer - 1));
    for (let n = start; n < start + 3; n++) {
      numbers.append(button(String(n), String(n), 'answer', el => {
        if (n === answer) {
          const label = answer === 1 ? word : plural;
          return success(el, NUM_WORDS[answer - 1] + ' ' + label + '!');
        }
        tryAgain(el, touched === answer ? 'Find ' + answer : 'Tap each ' + word + ' to count!');
        if (numbers.querySelectorAll('.retry').length === 2) {
          numbers.children[answer - start].classList.add('hint');
        }
      }));
    }
    field.append(things, numbers);
  }

  function pop() {
    ask('Pop the bubbles!');
    for (const [index, animal] of items.slice(0, bubbles).entries()) {
      const tile = button('Bubble ' + (index + 1), '', 'bubble', el => {
        el.onclick = null;
        el.setAttribute('aria-disabled', 'true');
        el.setAttribute('aria-label', animal.name);
        el.classList.add('popped');
        el.textContent = animal.emoji;
        done++;
        progress();
        tone(880, .11);
        $('question').textContent = animal.name + '!';
        speak(animal.name);
        if (done === bubbles) {
          busy = true;
          timer = setTimeout(() => celebrate('You popped every bubble!'), 1300);
        }
      });
      const orb = document.createElement('span');
      orb.className = 'orb';
      tile.append(orb);
      field.append(tile);
    }
  }

  function next() {
    field.replaceChildren();
    busy = false;
    $('status').textContent = '';
    if (game === 'count') countAlong();
    if (game === 'odd') oddOneOut();
    if (game === 'pop') pop();
  }

  function start(which) {
    stop();
    game = which;
    done = 0;
    items = shuffle(game === 'count' ? objects : ANIMALS);
    amounts = [...shuffle([1, 2]), ...shuffle([3, 4, 5])];
    progress();
    next();
  }

  return { start, stop };
})();
