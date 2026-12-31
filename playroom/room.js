'use strict';

const room = (() => {
  const field = $('field');
  const names = {
    letters: 'Find the first letter!',
    maze: 'Help the bee reach the flower!',
    draw: 'Draw with your finger!',
    faces: 'Make a funny face!'
  };
  const alphabet = [
    '🍎 Apple','🚌 Bus','🐱 Cat','🐶 Dog','🐘 Elephant','🐸 Frog','🦒 Giraffe',
    '🐴 Horse','🍦 Ice cream','🧃 Juice','🪁 Kite','🦁 Lion','🐒 Monkey',
    '👃 Nose','🍊 Orange','🐧 Penguin','👸 Queen','🌈 Rainbow','☀️ Sun',
    '🐯 Tiger','☂️ Umbrella','🚐 Van','🐋 Whale','🎵 Xylophone','🪀 Yo-yo','🦓 Zebra'
  ];
  let game, progress, words, voice, locked, timer, keyboard, clean;

  function element(parent,tag,style,html='') {
    const el = document.createElement(tag);
    el.className = style;
    el.innerHTML = html;
    parent.append(el);
    return el;
  }

  function button(parent, style, label, html, action) {
    const b = element(parent,'button',style,html);
    b.setAttribute('aria-label', label);
    b.onclick = () => { if (!locked) action(b); };
    return b;
  }

  function ask(prompt, spoken = prompt) {
    $('question').textContent = prompt;
    voice = spoken;
    speak(voice);
  }

  function count() {
    $('count').textContent = progress + ' / ' + (game === 'letters' ? 5 : 3);
  }

  function advance(rounds, drawNext, praise, result) {
    locked = true;
    tone(784,.25);
    progress++;
    count();
    ask(praise);
    timer = setTimeout(() => {
      if (progress === rounds) return celebrate(result);
      locked = false;
      field.replaceChildren();
      drawNext();
    },1700);
  }

  function letters() {
    const [picture,...parts] = words[progress].split(' ');
    const word = parts.join(' ');
    const answer = word[0];
    const options = shuffle(alphabet.map(entry => entry.split(' ')[1][0]).filter(x => x !== answer)).slice(0,progress < 2 ? 1 : 2);
    options.push(answer);
    const art = answer === 'X' ? '<img alt="" src="playroom/xylophone.svg">' : picture;
    element(field,'div','letterCard','<span class="wordArt">' + art + '</span><span><b>' + answer + '</b>' + word.slice(1) + '</span>');
    ask(names.letters, word + '. Find the letter ' + answer + '!');
    const tray = element(field,'div','letterChoices');
    let right;
    for (const letter of shuffle(options)) {
      const choice = button(tray,'alphabet',letter,letter,el => {
        if (letter === answer) {
          el.classList.add('correct');
          advance(5,letters,letter + ' for ' + word + '!', 'Five letters found!');
        } else {
          el.classList.add('retry');
          right.classList.add('hint');
          ask('Find ' + answer + '!', 'That is ' + letter + '. Try ' + answer + '.');
        }
      });
      if (letter === answer) right = choice;
    }
  }

  // Each row is a path or hedge. Adjacent squares and arrows work alike.
  const maps = [
    ['...#','##..','#.#.','....'],
    ['.#..','...#','.#.#','##..'],
    ['..##','#...','###.','....'],
    ['...#','##.#','#..#','#...']
  ];
  const moves = [[-1,0,'↑','Up'],[0,-1,'←','Left'],[0,1,'→','Right'],[1,0,'↓','Down']];
  let trails;
  function maze() {
    const map = trails[progress];
    const n = map.length;
    const garden = element(field,'div','maze');
    garden.style.setProperty('--n',n);
    const cells = [];
    let y = 0, x = 0;
    const visited = new Set([0]);
    function refresh() {
      for (const [i,cell] of cells.entries()) {
        const r = Math.floor(i/n), c = i%n;
        if (map[r][c] === '#') continue;
        const here = r === y && c === x;
        const end = i === n*n-1;
        cell.innerHTML = here ? '🐝' : end ? '🌻' : '';
        cell.classList.toggle('trail', visited.has(i));
        const near = Math.abs(r-y)+Math.abs(c-x) === 1;
        cell.classList.toggle('near',near);
        cell.setAttribute('aria-label', (here ? 'Bee' : end ? 'Flower' : 'Path') + ', row ' + (r+1) + ', column ' + (c+1));
      }
    }
    function step(r,c) {
      if (locked || map[r]?.[c] !== '.' || Math.abs(r-y)+Math.abs(c-x)!==1) {
        if (!locked) speak('Tap a spot next to the bee.');
        return;
      }
      y = r; x = c;
      visited.add(y*n+x);
      refresh();
      tone(580,.09);
      if (x===n-1 && y===n-1) {
        cells.at(-1).classList.add('goal');
        advance(3, maze, 'You found it!', 'Three flowers for the bee!');
      }
    }
    map.forEach((row,r) => [...row].forEach((type,c) => {
      cells.push(type === '#' ? element(garden,'div','hedge')
        : button(garden,'path','Path','',() => step(r,c)));
    }));
    const arrows = element(field,'div','mazeKeys');
    for (const [r,c,arrow,label] of moves) button(arrows,'dir',label,arrow,() => step(y+r,x+c));
    keyboard = key => {
      const move = moves.find(m => key === 'Arrow' + m[3]);
      if (!move) return;
      step(y+move[0],x+move[1]);
      return true;
    };
    refresh();
    ask('Find the flower!', 'Move the bee. Tap a path next to it or use the arrows.');
  }

  function draw() {
    const canvas = element(field,'canvas','paper');
    canvas.setAttribute('aria-label','Finger drawing area');
    const ctx = canvas.getContext('2d');
    const controls = element(field,'div','crayons');
    const colours = {red:'#f34f52',orange:'#ff9620',green:'#219d63',blue:'#277be9',purple:'#9545ce',black:'#293251'};
    const lines = [];
    let pen = colours.red, currentLine, finger, active;
    function point(e) {
      const rect = canvas.getBoundingClientRect();
      return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height];
    }
    function segment(ink,a,b) {
      const {width:w,height:h} = canvas;
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.lineWidth = Math.min(w,h)*.034;
      ctx.strokeStyle = ink;
      ctx.beginPath();
      ctx.moveTo(a[0]*w,a[1]*h);
      ctx.lineTo(b[0]*w+.001,b[1]*h);
      ctx.stroke();
    }
    function redraw() {
      const dpi = Math.min(2,window.devicePixelRatio || 1);
      canvas.width = Math.max(1,Math.round(canvas.clientWidth*dpi));
      canvas.height = Math.max(1,Math.round(canvas.clientHeight*dpi));
      for (const {ink,points} of lines) {
        points.forEach((p,i) => segment(ink,points[Math.max(0,i-1)],p));
      }
    }
    const observer = new ResizeObserver(redraw);
    observer.observe(canvas);
    clean = () => observer.disconnect();
    canvas.onpointerdown = e => {
      if (finger !== undefined) return;
      finger = e.pointerId;
      canvas.setPointerCapture(finger);
      const p = point(e);
      currentLine = {ink:pen,points:[p]};
      lines.push(currentLine);
      segment(pen,p,p);
    };
    canvas.onpointermove = e => {
      if (finger !== e.pointerId) return;
      const p = point(e);
      segment(currentLine.ink,currentLine.points.at(-1),p);
      currentLine.points.push(p);
    };
    canvas.onpointerup = canvas.onlostpointercapture = canvas.onpointercancel = e => {
      if (e.pointerId === finger) finger = undefined;
    };
    for (const [name,colour] of Object.entries(colours)) {
      const swatch = button(controls,'crayon', name,'', el => {
        active.setAttribute('aria-pressed',false);
        active = el;
        el.setAttribute('aria-pressed',true);
        pen = colour;
        speak(name);
      });
      swatch.style.setProperty('--ink',colour);
      swatch.setAttribute('aria-pressed',pen===colour);
      if (pen===colour) active = swatch;
    }
    button(controls,'undo','Undo last line','↶',() => {
      if (finger !== undefined) return;
      lines.pop();
      redraw();
    });
    ask(names.draw);
  }

  function faces() {
    const hats = ['👑','🎩','🎀','🧢','🌻','🎃'];
    const eyes = ['●　●','⌒　⌒','★　★','◕　◕','♥　♥','●　−'];
    const mouths = ['M80 125Q110 160 140 125Z','M82 140Q109 109 138 140','M97 134a13 17 0 1 0 26 0a13 17 0 1 0-26 0','M76 122Q100 142 144 118Q119 177 76 122','M86 131h48'];
    const tints = ['#ffdc58','#87eaac','#ffb2d0','#98dfff','#edb9ff'];
    const face = element(field,'div','portrait');
    const controls = element(field,'div','faceParts');
    const indexes = [0,0,0,0];
    const parts = [hats,eyes,mouths,tints];
    function render() {
      const [hat,eye,mouth,skin] = parts.map((list,i) => list[indexes[i]]);
      face.innerHTML = `<svg viewBox="0 0 220 200" aria-hidden="true">
        <g fill="${skin}" stroke="#fff" stroke-width="5">
          <circle cx="28" cy="117" r="19"/><circle cx="192" cy="117" r="19"/>
          <ellipse cx="110" cy="112" rx="85" ry="79"/></g>
        <g fill="#ff8d80"><ellipse cx="59" cy="123" rx="15" ry="8"/><ellipse cx="161" cy="123" rx="15" ry="8"/></g>
        <text x="110" y="113" text-anchor="middle" font-size="29" font-family="sans-serif" fill="#472d54">${eye}</text>
        <path d="${mouth}" stroke="#4c2849" stroke-width="5" stroke-linecap="round" fill="${indexes[2]===1?'none':'#df4d69'}"/>
      </svg><span aria-hidden="true">${hat}</span>`;
    }
    ['Hat','Eyes','Mouth','Colour','Surprise'].forEach((name,i) => {
      button(controls,'feature',name,['👑','👀','👄','🎨','🎲'][i],() => {
        if (i===4) parts.forEach((list,k) => { indexes[k] = Math.floor(Math.random()*list.length); });
        else indexes[i] = (indexes[i]+1)%parts[i].length;
        render();
        tone(640,.14);
        speak(name);
      });
    });
    render();
    ask('Make a funny face!', 'Tap the eyes, mouth or hat. Try the dice for a surprise!');
  }

  window.addEventListener('keydown',e => {
    if (keyboard && !e.metaKey && !e.ctrlKey && !$('win').open && keyboard(e.key)) e.preventDefault();
  });
  function stop() {
    clearTimeout(timer);
    clean?.();
    keyboard = clean = null;
    game = null;
    field.replaceChildren();
  }
  function start(name) {
    stop();
    game = name;
    progress = 0;
    locked = false;
    count();
    if (game === 'letters') words = shuffle(alphabet);
    if (game === 'maze') trails = [...shuffle(maps.slice(0,2)), ...shuffle(maps.slice(2))];
    ({ letters, maze, draw, faces })[game]();
  }
  return {start,stop,has:name => Object.hasOwn(names,name),instruction:() => voice};
})();
