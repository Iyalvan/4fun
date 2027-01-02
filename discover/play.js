'use strict';

const discover = (() => {
  const field = $('field');
  const rounds = { patterns:12, shapes:4, puzzle:4, colours:12 };
  const puzzleSizes = [2,3,4,4];
  const art = ['tiger','whale','car','penguin'];
  const patterns = ['01010','10101','010101','101010','001001','110110',
    '011011','100100','012012','201201','021021','120120'];
  const cargo = [
    ['🍎','apple'],['🍌','banana'],['🌻','flower'],['⚽','ball'],['🚗','car'],['⭐','star'],
    ['🦋','butterfly'],['🍓','strawberry'],['🥕','carrot'],['🐸','frog'],['🐱','cat'],['🐶','dog']
  ];
  // Each set has six possible pairs. Use familiar paint names and curated
  // swatches rather than averaging light on a screen (blue + yellow = green).
  const colours = {
    red:'#f44754', blue:'#2580e8', yellow:'#ffdc24', white:'#ffffff',
    purple:'#9650da', orange:'#ff8a1d', green:'#32bb60', black:'#272334',
    brown:'#9a5536', pink:'#ff91bb'
  };
  const mixes = {
    'black blue':['navy','#1a3874'],
    'black brown':['chocolate','#562f20'],
    'black green':['forest green','#126044'],
    'black purple':['plum','#612957'],
    'black red':['maroon','#931e3d'],
    'black white':['grey','#8894a2'],
    'black yellow':['olive','#919125'],
    'blue green':['teal','#00aaaa'],
    'blue pink':['lilac','#ad8cec'],
    'blue purple':['indigo','#5438cd'],
    'blue red':['purple',colours.purple],
    'blue white':['sky blue','#6ed6ff'],
    'blue yellow':['green',colours.green],
    'brown green':['moss green','#748735'],
    'brown orange':['caramel','#cc6a24'],
    'brown pink':['dusty rose','#be7886'],
    'brown red':['brick red','#b73f30'],
    'brown white':['sand','#e7c599'],
    'brown yellow':['gold','#dda416'],
    'green red':['brown',colours.brown],
    'green white':['mint','#83ebbc'],
    'green yellow':['lime','#b3df2e'],
    'orange pink':['coral','#ff766b'],
    'orange red':['red-orange','#fc5422'],
    'orange white':['peach','#ffbb8b'],
    'orange yellow':['amber','#ffb700'],
    'pink purple':['orchid','#d966d4'],
    'pink white':['light pink','#ffcee2'],
    'pink yellow':['apricot','#ffaf6a'],
    'purple red':['magenta','#d3368b'],
    'purple white':['lavender','#d1abfa'],
    'purple yellow':['tan','#b28a55'],
    'red white':['pink',colours.pink],
    'red yellow':['orange',colours.orange],
    'white yellow':['light yellow','#fff297']
  };
  const palettes = [
    'red yellow blue white', 'pink yellow blue purple', 'red blue purple black',
    'blue yellow green black', 'yellow green blue white', 'red orange yellow white',
    'red green blue white', 'white orange pink brown', 'purple pink blue white',
    'white brown black yellow', 'red yellow black blue', 'red yellow brown green'
  ];
  let deck = [], lastPaints = [];
  function nextPaints() {
    if (!deck.length) deck = shuffle(palettes);
    // Prefer a change of at least two pots, even across a reshuffle.
    const overlap = entry => entry.split(' ').filter(name => lastPaints.includes(name)).length;
    const pick = deck.findIndex(entry => overlap(entry) <= 2);
    const index = pick >= 0 ? pick : deck.findIndex(entry => overlap(entry) < 4);
    const [entry] = deck.splice(index,1);
    lastPaints = entry.split(' ');
    return shuffle(lastPaints);
  }
  let game, level, timer, busy, items, instruction, turns, goal;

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

  function point() {
    showProgress(++turns,goal);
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
    const objects = shuffle(cargo).slice(0,3);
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
    choose(level < 4 ? [0,1] : [0,1,2], goal, 'cargo', i => objects[i][1], i => objects[i][0], () => {
      point();
      blank.textContent = objects[goal][0];
      blank.classList.remove('missing');
      blank.classList.add('type' + goal);
      train.classList.add('depart');
      const word = objects[goal][1];
      finish('All aboard!', 'You finished twelve trains!', 'Yes! ' + word + '!');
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
        point();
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
    const order = shuffle([0,1,2,3]).slice(0, puzzleSizes[level]);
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
        point();
        tone(660, .18);
        el.disabled = true;
        el.classList.add('placed');
        const location = locations[order.shift()];
        location.classList.remove('waiting','wanted');
        location.classList.add('joined');
        misses = 0;
        if (!order.length) {
          picture.classList.add('complete');
          finish('A ' + subject + '!', 'You finished four puzzles!', 'You made a ' + subject + '!');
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
    const paints = nextPaints();
    const pairs = paints.flatMap((a,i) => paints.slice(i+1).map(b => [a,b]));
    let first = null;
    const meadow = make('div','garden',field);
    const pots = make('div','tray paints',field);
    const pot = {};
    const dot = name => `<i style="background:${colours[name]}"></i>`;
    const plots = shuffle(pairs).map(([a,b]) => {
      const [name,swatch] = mixes[[a,b].sort().join(' ')];
      const dots = '<span>' + dot(a) + '+' + dot(b) + '</span>';
      const el = make('div','plot',meadow,flower('#ffffffa8') + dots);
      el.setAttribute('role','img');
      el.setAttribute('aria-label','Mix ' + a + ' and ' + b);
      return {el,a,b,dots,name,swatch,done:false};
    });
    function suggest() {
      const {a,b} = plots.find(plot => !plot.done);
      pot[a].classList.add('hint');
      pot[b].classList.add('hint');
      ask('Try these two!', 'Try ' + a + ' and ' + b + '.');
    }
    function pick(name) {
      for (const item of Object.values(pot)) {
        item.classList.remove('hint','selected');
        item.setAttribute('aria-pressed','false');
      }
      tone(660,.12);
      if (!first || first === name) {
        first = name;
        pot[name].classList.add('selected');
        pot[name].setAttribute('aria-pressed','true');
        const options = plots.filter(p => !p.done && (p.a === name || p.b === name));
        for (const p of plots) p.el.classList.toggle('candidate', options.includes(p));
        if (!options.length) {
          first = null;
          pot[name].classList.remove('selected');
          pot[name].setAttribute('aria-pressed','false');
          suggest();
          return;
        }
        if (options.length === 1) {
          const {a,b} = options[0];
          pot[a === name ? b : a].classList.add('hint');
        }
        ask(name[0].toUpperCase()+name.slice(1)+' + ?', name + '. Now choose another colour.');
        return;
      }
      for (const p of plots) p.el.classList.remove('candidate');
      const p = plots.find(({a,b}) => (a === name && b === first) || (b === name && a === first));
      const recipe = first + ' and ' + name + ' make ' + p.name + '!';
      const label = p.name[0].toUpperCase() + p.name.slice(1) + '!';
      first = null;
      ask(label,recipe);
      if (p.done) {
        p.el.classList.add('wave');
        pause(1600, () => { p.el.classList.remove('wave'); suggest(); });
        return;
      }
      p.el.innerHTML = flower(p.swatch) + p.dots;
      p.el.setAttribute('aria-label',recipe);
      p.el.classList.add('bloom');
      p.done = true;
      level++;
      point();
      tone(784,.25);
      pause(2050, () => {
        if (level === rounds.colours) {
          busy = true;
          celebrate('You grew twelve flowers!');
        } else if (plots.every(plot=>plot.done)) render();
        else if (plots.filter(plot=>!plot.done).length<=2) suggest();
        else ask('Mix two more!');
      });
    }
    for (const name of paints) {
      const item = action(pots,'paint',name + ' paint','<span></span>',() => pick(name));
      item.style.setProperty('--paint',colours[name]);
      item.setAttribute('aria-pressed','false');
      pot[name] = item;
    }
    ask('Mix two colours!', 'Match two paint pots to the dots under a flower.');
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
    items = shuffle(({shapes:shapeArt.pictures, puzzle:art})[game] || []);
    turns = 0;
    goal = game === 'shapes' ? items.reduce((n,item)=>n+item.holes.length,0)
      : game === 'puzzle' ? puzzleSizes.reduce((sum,n)=>sum+n,0) : rounds[game];
    showProgress(0,goal);
    render();
  }

  return { has:name => Object.hasOwn(rounds,name), start, stop, instruction:() => instruction };
})();
