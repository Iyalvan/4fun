'use strict';

const discover = (() => {
  const field = $('field');
  const rounds = { patterns:5, shapes:4, puzzle:3, colours:3 };
  const art = ['tiger','whale','car','penguin'];
  const patterns = ['01010','10101','010101','001001','012012'];
  const cargo = [
    ['🍎','apple'],['🍌','banana'],['🌻','flower'],['⚽','ball'],['🚗','car'],['⭐','star'],
    ['🦋','butterfly'],['🍓','strawberry'],['🥕','carrot'],['🐸','frog'],['🐱','cat'],['🐶','dog']
  ];
  const colours = {
    red:'#f44754', blue:'#2580e8', yellow:'#ffdc24',
    purple:'#9650da', orange:'#ff8a1d', green:'#42c56e'
  };
  const recipes = [
    ['red','yellow','orange'], ['blue','yellow','green'], ['red','blue','purple']
  ];
  let game, level, timer, busy, items, instruction;

  function make(tag, style, parent, html = '') {
    const el = document.createElement(tag);
    el.className = style;
    el.innerHTML = html;
    parent.append(el);
    return el;
  }

  function action(parent, style, label, html, handler) {
    const el = make('button', style, parent, html);
    el.setAttribute('aria-label', label);
    el.onclick = () => { if (!busy) handler(el); };
    return el;
  }

  function ask(caption, voice = caption) {
    $('question').textContent = caption;
    instruction = voice;
    speak(voice);
  }

  function score() {
    $('count').textContent = level + ' / ' + rounds[game];
  }

  function pause(ms, callback) {
    busy = true;
    timer = setTimeout(() => {
      busy = false;
      callback();
    }, ms);
  }

  function finish(caption, result, voice = caption) {
    level++;
    score();
    ask(caption, voice);
    tone(784, .25);
    pause(1800, () => {
      if (level === rounds[game]) {
        busy = true;
        celebrate(result);
      } else render();
    });
  }

  // A miss never costs a turn. Point to the right option after two tries.
  function choose(options, answer, style, label, icon, onMatch, hint) {
    const tray = make('div', 'tray ' + style, field);
    let misses = 0;
    let correct;
    for (const option of shuffle(options)) {
      const tile = action(tray, 'choice', label(option), icon(option), button => {
        if (option === answer) {
          button.classList.add('chosen');
          onMatch(button);
          return;
        }
        button.classList.add('retry');
        button.onanimationend = () => button.classList.remove('retry');
        if (++misses >= 2) correct.classList.add('hint');
        speak(hint);
        $('status').textContent = hint;
      });
      if (option === answer) correct = tile;
    }
    return tray;
  }

  function patternTrain() {
    const digits = [...patterns[level]].map(Number);
    const objects = items.slice(level * 2, level * 2 + 3);
    const goal = digits.pop();
    const station = make('div', 'station', field);
    const train = make('div', 'train', station);
    const engine = make('img', 'engine', train);
    engine.alt = '';
    engine.src = 'discover/train.svg';
    for (const digit of digits) make('span', 'wagon type' + digit, train, objects[digit][0]);
    const blank = make('span', 'wagon missing', train, '?');
    const sequence = digits.map(i => objects[i][1]).join(', ');
    train.setAttribute('role', 'img');
    train.setAttribute('aria-label', sequence + ', missing wagon');
    ask('What comes next?', sequence + '. What comes next?');
    choose(level < 2 ? [0,1] : [0,1,2], goal, 'cargo', i => objects[i][1], i => objects[i][0], () => {
      blank.textContent = objects[goal][0];
      blank.classList.remove('missing');
      blank.classList.add('type' + goal);
      train.classList.add('depart');
      const word = objects[goal][1];
      finish('All aboard!', 'You finished five trains!', 'Yes! ' + word + '!');
    }, 'Look again. ' + sequence + '.');
  }

  function builder() {
    const picture = items[level];
    const scene = make('div', 'sceneBox', field);
    function place(step) {
      scene.innerHTML = shapeArt.draw(picture, step);
      if (step === picture.holes.length) {
        scene.classList.add('complete');
        finish('A ' + picture.name + '!', 'You built four pictures!', 'You built a ' + picture.name + '!');
        return;
      }
      const [target] = picture.holes[step];
      const other = shuffle(shapeArt.shapes.filter(s => s !== target)).slice(0, level === 0 ? 1 : 2);
      const prompt = 'Find the ' + target + '!';
      ask(prompt, step === 0 ? 'Build a ' + picture.name + '. ' + prompt : prompt);
      const tray = choose([target, ...other], target, 'geometry', s => s, kind => shapeArt.tile(kind, picture), () => {
        scene.innerHTML = shapeArt.draw(picture, step + 1);
        tone(660, .17);
        pause(440, () => {
          if (step < picture.holes.length - 1) tray.remove();
          place(step + 1);
        });
      }, prompt);
    }
    place(0);
  }

  function puzzle() {
    const subject = items[level];
    const corners = ['top left','top right','bottom left','bottom right'];
    const path = 'url("discover/' + subject + '.svg")';
    const picture = make('div', 'pictureGrid', field);
    const order = shuffle([0,1,2,3]).slice(0, level + 2);
    const locations = corners.map((name, i) => {
      const tile = make('div', 'fragment part' + i, picture);
      tile.style.backgroundImage = path;
      if (order.includes(i)) tile.classList.add('waiting');
      return tile;
    });
    const tray = make('div', 'tray pieces', field);
    let misses = 0;
    const buttons = {};
    function highlight() {
      locations[order[0]].classList.add('wanted');
      ask('Which piece fits?', 'Find the piece for the ' + corners[order[0]] + '.');
    }
    for (const i of shuffle(order)) {
      const button = action(tray, 'choice piece part' + i, corners[i] + ' piece', '', el => {
        if (i !== order[0]) {
          el.classList.add('retry');
          el.onanimationend = () => el.classList.remove('retry');
          if (++misses >= 2) buttons[order[0]].classList.add('hint');
          speak('Look at the yellow frame.');
          return;
        }
        tone(660, .18);
        el.disabled = true;
        el.classList.add('placed');
        const location = locations[order.shift()];
        location.classList.remove('waiting','wanted');
        location.classList.add('joined');
        misses = 0;
        if (!order.length) {
          picture.classList.add('complete');
          finish('A ' + subject + '!', 'You finished three puzzles!', 'You made a ' + subject + '!');
        } else pause(340, highlight);
      });
      button.style.backgroundImage = path;
      buttons[i] = button;
    }
    highlight();
  }

  function flower(colour) {
    const petals = Array.from({length:8}, (_,i) =>
      `<ellipse cy="-30" rx="13" ry="21" transform="rotate(${45*i})"/>`).join('');
    return `<svg viewBox="-54 -54 108 108" aria-hidden="true">
      <g fill="${colour}">${petals}</g>
      <circle r="24" fill="#ffda3c" stroke="#ffac22" stroke-width="2.5"/>
      <g fill="#633538"><circle cx="-9" cy="-3" r="3"/><circle cx="9" cy="-3" r="3"/></g>
      <path d="M-7 6Q0 14 7 6" fill="none" stroke="#633538" stroke-linecap="round" stroke-width="3"/>
    </svg>`;
  }

  function garden() {
    let first = null;
    const found = new Map();
    const meadow = make('div', 'garden', field);
    const plots = recipes.map(() => make('div', 'plot', meadow, flower('#fffc')));
    const pots = make('div', 'tray paints', field);
    const pot = {};
    const dot = name => `<i style="background:${colours[name]}"></i>`;
    function suggest() {
      const [left,right] = recipes.find(recipe => !found.has(recipe[2]));
      pot[left].classList.add('hint');
      pot[right].classList.add('hint');
      ask('Try a new mix!', 'Try ' + left + ' and ' + right + '.');
    }
    function pick(name) {
      for (const item of Object.values(pot)) item.classList.remove('hint','selected');
      tone(660, .12);
      if (!first || first === name) {
        first = name;
        pot[name].classList.add('selected');
        ask('Pick another colour!', name + '. Now choose a different colour.');
        return;
      }
      const [, , mix] = recipes.find(pair => pair.includes(first) && pair.includes(name));
      const recipe = first + ' and ' + name + ' make ' + mix + '!';
      const label = mix[0].toUpperCase() + mix.slice(1) + '!';
      const previous = first;
      first = null;
      if (found.has(mix)) {
        const existing = found.get(mix);
        existing.classList.add('wave');
        ask(label, recipe);
        pause(2050, () => { existing.classList.remove('wave'); suggest(); });
        return;
      }
      const plot = plots[level];
      plot.innerHTML = flower(colours[mix]) + '<span>' + dot(previous) + '+' + dot(name) + '</span>';
      plot.setAttribute('aria-label', recipe);
      plot.setAttribute('role', 'img');
      plot.classList.add('bloom');
      found.set(mix, plot);
      level++;
      score();
      ask(label, recipe);
      tone(784, .25);
      pause(2350, () => {
        if (level === recipes.length) {
          busy = true;
          celebrate('You grew all three colours!');
        } else if (level === 2) suggest();
        else ask('Mix two more!');
      });
    }
    for (const name of ['red', 'yellow', 'blue']) {
      pot[name] = action(pots, 'paint', name + ' paint', '<span></span>', () => pick(name));
      pot[name].style.setProperty('--paint', colours[name]);
    }
    ask('Mix two colours!', 'Tap two different paint pots to grow a flower!');
  }

  function render() {
    field.replaceChildren();
    $('status').textContent = '';
    ({ patterns:patternTrain, shapes:builder, puzzle, colours:garden })[game]();
  }

  function stop() {
    clearTimeout(timer);
    busy = false;
    field.replaceChildren();
  }

  function start(name) {
    stop();
    game = name;
    level = 0;
    items = shuffle(({patterns:cargo, shapes:shapeArt.pictures, puzzle:art, colours:[]})[game]);
    score();
    render();
  }

  return { has:name => Object.hasOwn(rounds,name), start, stop, instruction:() => instruction };
})();
