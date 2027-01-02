'use strict';

// The menu manages one active controller. Controllers own their timers and
// can share a screen without knowing which games came before or after them.
const gameLibrary = new Map();

function registerGames(ids, controller, options = {}) {
  for (const id of ids) {
    if (gameLibrary.has(id)) throw new Error('Duplicate game ' + id);
    gameLibrary.set(id, { view:'activity', board:'', ...options, controller });
  }
}

// For games with a fixed set of rounds. The factory owns session state and
// returns a function that draws one round. Leaving cancels pending feedback.
function roundGame(id, total, result, factory, steps = 1) {
  const field = $('field');
  let timer, locked, done, draw, prompt, generation = 0;
  function stop() {
    clearTimeout(timer);
    generation++;
    locked = true;
    field.replaceChildren();
  }

  function add(parent, style, text = '', tag = 'div') {
    const el = document.createElement(tag);
    el.className = style;
    el.textContent = text;
    parent.append(el);
    return el;
  }

  function button(parent, style, label, text, handle) {
    const el = add(parent, style, text, 'button');
    const owner = generation;
    el.setAttribute('aria-label',label);
    el.onclick = () => {
      if (!locked && owner === generation && !el.disabled) handle(el);
    };
    return el;
  }

  function ask(caption, voice = caption) {
    prompt = voice;
    $('question').textContent = caption;
    speak(voice);
  }

  function wait(ms, next) {
    locked = true;
    clearTimeout(timer);
    timer = setTimeout(() => { locked = false; next(); }, ms);
  }

  function score(partial = 0) {
    showProgress(done*steps+partial,total*steps);
  }

  function next() {
    generation++;
    field.replaceChildren();
    $('status').textContent = '';
    draw(done);
  }

  function pass(caption, voice = caption, ms = 1050) {
    if (locked) return;
    done++;
    score();
    tone(784,.21);
    ask(caption,voice);
    wait(ms, () => {
      if (done === total) {
        locked = true;
        celebrate(typeof result === 'function' ? result() : result);
      } else next();
    });
  }

  function restart() {
    done = 0;
    locked = false;
    score();
    next();
  }

  function start() {
    stop();
    draw = factory({field,add,button,ask,wait,pass,restart,score});
    restart();
  }

  registerGames([id], {start,stop,instruction:()=>prompt}, {board:'rounds'});
}
