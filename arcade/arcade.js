'use strict';

// Motion is in fractions of the play area. A resized screen keeps its game state.
const arcade = (() => {
  const modes = {
    drive: ['Dodge the cars!', 'Move the blue car left or right to dodge the traffic!', 8, 'You drove past eight cars!'],
    catch: ['Catch the fruit!', 'Move the basket under the fruit!', 6, 'You filled the fruit basket!'],
    hop: ['Jump over the logs!', 'When you see the arrow, tap to jump over the log!', 5, 'You hopped over all five logs!'],
    stars: ['Tap the gold star!', 'Find and tap each gold star!', 9, 'Nine stars! You lit up the sky!']
  };
  const area = $('screen');
  const toggle = $('run');
  const star = $('goldStar');
  const spacing = () => game === 'catch' ? .313 : .245;
  const center = i => .5 + (i-1)*spacing();
  let game, frame, last, state, score, lane, target, time, distance, jumping, freeze, streak, stumble;
  let drag, held, lastStar, helpJump, object;
  let heroX, turnStart, turnProgress, turnLength, lean;

  function text(line) {
    $('arcadeTip').textContent = line;
  }

  function update() {
    $('count').textContent = score + ' / ' + modes[game][2];
  }

  function showState(next) {
    state = next;
    area.dataset.state = next;
    const moving = next === 'playing';
    toggle.setAttribute('aria-label', moving ? 'Pause' : next === 'paused' ? 'Resume' : 'Start');
    toggle.innerHTML = moving ? '<span class="pauseIcon"></span>' : '<span class="playIcon"></span>';
    $('arcadePad').dataset.running = moving;
    toggle.disabled = next === 'finished';
    if (!moving) release();
  }

  function setLane(value) {
    const next = Math.max(0,Math.min(2,value));
    if (next === lane) return;
    lane = next;
    turnStart = heroX;
    turnLength = .16 + .10 * Math.abs(center(lane)-turnStart) / spacing();
    turnProgress = 0;
    steerFrame(.018);
    render();
    tone(480,.07);
  }

  function steerFrame(dt) {
    if (turnProgress >= 1) return;
    turnProgress = Math.min(1,turnProgress + dt/turnLength);
    const dx = center(lane)-turnStart;
    heroX = turnStart + dx * (1 - (1-turnProgress)**2);
    lean = Math.sign(dx) * Math.sin(turnProgress*Math.PI);
  }

  function render() {
    if (!game || game === 'stars') return;
    const hop = game === 'hop';
    paintArcade.draw({
      game, heroX, lean, object, phase:jumping,
      lift:jumping < 0 ? 0 : 4*jumping*(1-jumping),
      x:hop ? 1.08-1.2*time : center(target),
      y:hop ? .78 : 1.2*time-.10,
      dim:area.dataset.feedback === 'again'
    });
  }

  function spawn(first = false) {
    // The first Jump press should clear the first log, even without Start.
    time = first ? (game === 'hop' ? .33 : .19) : 0;
    if (game === 'drive') {
      // Give the child at least one open neighbouring lane on every pass.
      target = first || streak >= 1 || Math.random() < .65 ? lane : (lane + 1 + Math.floor(Math.random()*2)) % 3;
      streak = target !== lane ? 1 : 0;
      object = Math.random() > .5 ? 'red' : 'yellow';
    } else if (game === 'catch') {
      target = first ? 1 : (target + 1 + Math.floor(Math.random()*2)) % 3;
      object = ['🍎','🍓','🍊','🍐','🍌','🍇'][score];
    } else {
      object = 'log';
      cue(first);
    }
  }

  function cue(jump) {
    const value = jump ? 'jump' : '';
    if (area.dataset.cue === value) return;
    area.dataset.cue = value;
    $('arcadePad').dataset.cue = value;
  }

  function feedback(success) {
    cue(false);
    if (success) {
      score++;
      update();
      tone(784, .2);
      $('bonus').textContent = '★';
      if (score === modes[game][2]) {
        showState('finished');
        object = null;
        text('Great job!');
        celebrate(modes[game][3]);
        return;
      }
    } else {
      if (game === 'hop') helpJump = true;
      stumble = Math.min(stumble + .45,1.4);
      tone(290, .12);
      $('bonus').textContent = game === 'hop' ? '↑' : game === 'catch' ? (target < lane ? '←' : '→') : lane === 2 ? '←' : '→';
      text(game === 'catch' ? 'Under the fruit!' : game === 'hop' ? 'Tap when you see ↑' : 'Try the next lane!');
    }
    freeze = success ? .38 : .9;
    area.dataset.feedback = success ? 'yes' : 'again';
    if (success || game === 'drive') object = null;
  }

  function tick(now) {
    if (state !== 'playing' || !game) return;
    const dt = last === null ? 0 : Math.max(0,Math.min((now-last)/1000,.05));
    last = now;
    // Give a first-time driver extra time to steer. Keep the jump arc in
    // sync with log speed so that a tap on the cue always clears the log.
    const duration = (game === 'hop' ? 2.9 : score === 0 ? 5 : 3.65)
      + stumble - Math.min(.65,score*.1);
    if (held && held.offset && held.delay > 0) {
      held.delay -= dt;
      if (held.delay <= 0) setLane(lane + held.offset);
    }
    steerFrame(dt);
    if (jumping >= 0) {
      jumping += dt / (duration * .56);
      if (jumping > 1) jumping = -1;
    }
    if (freeze > 0) {
      freeze -= dt;
      if (freeze <= 0) {
        area.dataset.feedback = '';
        text(modes[game][0]);
        spawn();
      }
    } else {
      // After a miss the next log waits until the child jumps on the cue.
      const waiting = game === 'hop' && helpJump && time >= .48;
      if (!waiting) {
        distance = (distance + dt * 120/duration) % 10000;
        time += dt / duration;
      }
      area.style.setProperty('--scroll', distance + 'cqh');
      if (game === 'drive') {
        if (time >= .635 && time < .899 && lane === target && Math.abs(heroX-center(target)) < .135) feedback(false);
        else if (time >= 1) feedback(true);
      } else if (game === 'catch') {
        if (time >= .742 && time <= .88 && Math.abs(heroX-center(target)) < .103) feedback(true);
        else if (time > .88) feedback(false);
      } else {
        cue(jumping < 0 && time >= .33 && time <= .59);
        if (time > .64 && time < .795 && (jumping < .068 || jumping > .932)) feedback(false);
        else if (time >= .98) feedback(true);
      }
    }
    render();
    if (state === 'playing') frame = requestAnimationFrame(tick);
  }

  function play() {
    if (!game || state === 'playing' || state === 'finished') return;
    if (sounds) initAudio();
    last = null;
    showState('playing');
    text(modes[game][0]);
    if (game !== 'stars') frame = requestAnimationFrame(tick);
  }

  function pause() {
    if (!game || state !== 'playing') return;
    cancelAnimationFrame(frame);
    showState('paused');
    text('Paused');
  }

  function move(offset, absolute = false) {
    if (!game || state === 'finished') return;
    play();
    if (game === 'hop') {
      if (jumping >= 0) return;
      if (freeze > 0) {
        freeze = 0;
        area.dataset.feedback = '';
        text(modes.hop[0]);
        spawn(true);
      }
      if (time >= .33) helpJump = false;
      cue(false);
      jumping = .018;
      render();
      tone(640,.12);
    } else if (game !== 'stars') {
      setLane(absolute ? offset : lane + offset);
    }
  }

  function placeStar() {
    const cell = lastStar === undefined ? 4 : (lastStar + 1 + Math.floor(Math.random()*8)) % 9;
    lastStar = cell;
    star.style.left = 20 + (cell%3)*30 + '%';
    star.style.top = 20 + Math.floor(cell/3)*30 + '%';
  }
  star.onclick = () => {
    if (game !== 'stars' || state === 'finished') return;
    play();
    score++;
    update();
    tone(784,.22);
    if (score === modes.stars[2]) {
      showState('finished');
      celebrate(modes.stars[3]);
    } else placeStar();
  };

// Pointer capture keeps a trackpad drag or finger swipe attached to the
  // board even if the pointer leaves its edges partway through a gesture.
  function capture(el, event) {
    try { el.setPointerCapture(event.pointerId); } catch { /* Pointer was released. */ }
  }

  function release() {
    if (held) held.button.dataset.pressed = 'false';
    held = null;
    drag = null;
  }

  function press(button, offset, source) {
    release();
    held = {button,offset,source,delay:.38};
    button.dataset.pressed = 'true';
    move(offset);
  }

  function bind(button,offset) {
    button.onpointerdown = event => {
      if (event.button !== 0 || !event.isPrimary || button.hidden) return;
      capture(button,event);
      press(button,offset,event.pointerId);
    };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = event => {
      if (held?.source === event.pointerId) release();
    };
    // A mouse/touch click follows pointerdown and must not move twice.
    // Keyboard, assistive technology and programmatic clicks still work.
    button.onclick = event => {
      if (!button.hidden && (!event?.detail || !window.PointerEvent)) move(offset);
    };
  }

  bind($('left'),-1);
  bind($('right'),1);
  bind($('jump'),0);
  toggle.onclick = () => state === 'playing' ? pause() : play();
  $('arcadeReset').onclick = () => start(game);

  function nearestLane(event) {
    const rect = area.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    return Math.max(0,Math.min(2,Math.round((x-.5)/spacing()+1)));
  }

  area.onpointerdown = event => {
    if (!game || game === 'stars' || !event.isPrimary || event.button !== 0) return;
    release();
    if (game === 'hop') return move(0);
    capture(area,event);
    drag = {id:event.pointerId, x:event.clientX, from:lane, changed:false};
    // A mouse click chooses a lane immediately. A touchscreen tap chooses
    // on release so a short swipe can start anywhere on the screen.
    if (event.pointerType === 'mouse') move(nearestLane(event),true);
    else play();
  };
  area.onpointermove = event => {
    if (drag?.id !== event.pointerId || Math.abs(event.clientX-drag.x)<7) return;
    const next = nearestLane(event);
    drag.changed ||= next !== drag.from;
    if (next !== lane) move(next,true);
  };
  area.onpointerup = event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const next = nearestLane(event);
    if (!drag.changed && Math.abs(dx)>24 && event.pointerType !== 'mouse') {
      const direction = Math.sign(dx);
      const dest = Math.abs(next-drag.from)===2 && Math.sign(next-drag.from)===direction
        ? next : drag.from + direction;
      move(dest,true);
    } else if (lane !== next) move(next,true);
    drag = null;
  };
  area.onpointercancel = area.onlostpointercapture = () => { drag = null; };

  // Use the keys regardless of which game control Safari focused on click.
  window.addEventListener('keydown', event => {
    if (!game || $('win').open || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key === ' ' && event.target.tagName === 'BUTTON' && !$('arcadePad').contains(event.target)) return;
    const steer = game === 'drive' || game === 'catch';
    const left = key === 'arrowleft' || key === 'a';
    const right = key === 'arrowright' || key === 'd';
    const jump = key === 'arrowup' || key === 'w' || key === ' ';
    if (steer && (left || right)) {
      if (!event.repeat) press($(left ? 'left' : 'right'),left ? -1 : 1,key);
    } else if (game === 'hop' && jump) {
      if (!event.repeat) press($('jump'),0,key);
    } else if (key === ' ' && event.target.tagName !== 'BUTTON') {
      if (!event.repeat) toggle.click();
    } else if (key === 'escape') pause();
    else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', event => {
    if (held?.source === event.key.toLowerCase()) release();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);
  window.addEventListener('blur', pause);

  function stop() {
    cancelAnimationFrame(frame);
    game = null;
    release();
    paintArcade.stop();
  }

  function start(which) {
    stop();
    game = which;
    score = distance = freeze = stumble = streak = 0;
    jumping = -1;
    helpJump = false;
    cue(false);
    lastStar = undefined;
    area.dataset.feedback = '';
    area.style.setProperty('--scroll','0cqh');
    area.setAttribute('aria-label', modes[game][0]);
    showState('ready');
    update();
    const steer = game === 'drive' || game === 'catch';
    $('left').hidden = $('right').hidden = !steer;
    $('jump').hidden = game !== 'hop';
    $('arcadeReset').hidden = steer;
    star.hidden = game !== 'stars';
    $('keyHelp').textContent = steer ? '←  →  or  A  D   ·   Click or drag to move'
      : game === 'hop' ? 'Space, ↑ or click to jump' : '';
    $('arcadeLogo').src = 'play/' + game + '.svg';
    $('arcadeLogo').alt = titles[game];
    if (game === 'stars') placeStar();
    else {
      lane = 1;
      heroX = turnStart = .5;
      turnProgress = 1;
      lean = 0;
      paintArcade.start();
      spawn(true);
      render();
    }
    text(modes[game][0]);
    speak(modes[game][1]);
  }

  return {start,stop,has:name => Object.hasOwn(modes,name),instruction:() => modes[game][1]};
})();
