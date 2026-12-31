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
  const player = $('hero');
  const obstacle = $('incoming');
  const toggle = $('run');
  const star = $('goldStar');
  const lanes = [25,50,75];
  let game, frame, last, state, score, lane, target, time, distance, jumping, freeze, streak, stumble;
  let startX, lastStar, helpJump;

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
  }

  function setLane(value) {
    lane = Math.max(0,Math.min(2,value));
    player.style.left = lanes[lane] + '%';
  }

  function spawn(first = false) {
    time = first ? .19 : 0;
    obstacle.hidden = false;
    if (game === 'drive') {
      // Give the child at least one open neighbouring lane on every pass.
      target = first || streak >= 1 || Math.random() < .65 ? lane : (lane + 1 + Math.floor(Math.random()*2)) % 3;
      streak = target !== lane ? 1 : 0;
      obstacle.innerHTML = '<img src="arcade/' + (Math.random() > .5 ? 'red' : 'yellow') + '.svg" alt="">';
    } else if (game === 'catch') {
      target = first ? 1 : (target + 1 + Math.floor(Math.random()*2)) % 3;
      obstacle.textContent = ['🍎','🍓','🍊','🍐','🍌','🍇'][score];
    }
    if (game !== 'hop') obstacle.style.left = lanes[target] + '%';
    position();
  }

  function position() {
    if (game === 'hop') {
      obstacle.style.left = 108 - 120*time + '%';
      const altitude = jumping < 0 ? 0 : 4 * jumping * (1 - jumping);
      player.style.top = 72 - 47*altitude + '%';
    } else {
      obstacle.style.top = 120*time - 10 + '%';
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
        obstacle.hidden = true;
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
    if (success || game === 'drive') obstacle.hidden = true;
  }

  function tick(now) {
    if (state !== 'playing' || !game) return;
    const dt = last === null ? 0 : Math.max(0,Math.min((now-last)/1000,.05));
    last = now;
    // Give a first-time driver extra time to steer. Keep the jump arc in
    // sync with log speed so that a tap on the cue always clears the log.
    const duration = (game === 'hop' ? 2.9 : score === 0 ? 5 : 3.65)
      + stumble - Math.min(.65,score*.1);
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
      } else if (game === 'hop') position();
    } else {
      // After a miss the next log waits until the child jumps on the cue.
      const waiting = game === 'hop' && helpJump && time >= .48;
      if (!waiting) {
        distance = (distance + dt * 120/duration) % 10000;
        time += dt / duration;
      }
      area.style.setProperty('--scroll', distance + 'cqh');
      position();
      if (game === 'drive') {
        if (time >= .635 && time < .899 && lane === target) feedback(false);
        else if (time >= 1) feedback(true);
      } else if (game === 'catch') {
        if (time >= .742 && time <= .862 && lane === target) feedback(true);
        else if (time > .862) feedback(false);
      } else {
        cue(jumping < 0 && time >= .33 && time <= .59);
        if (time > .64 && time < .795 && (jumping < .068 || jumping > .932)) feedback(false);
        else if (time >= .98) feedback(true);
      }
    }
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
      if (jumping >= 0 || freeze > 0) return;
      if (time >= .33) helpJump = false;
      cue(false);
      jumping = 0;
      tone(640,.12);
    } else if (game !== 'stars') {
      setLane(absolute ? offset : lane + offset);
      tone(480, .07);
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

  area.onpointerdown = e => {
    if (game === 'stars' || !e.isPrimary) return;
    startX = e.clientX;
    if (game === 'hop') move(0);
  };
  area.onpointerup = e => {
    if (!e.isPrimary || startX == null || !['drive','catch'].includes(game)) return;
    const rect = area.getBoundingClientRect();
    if (Math.abs(e.clientX - startX) > 24) move(Math.sign(e.clientX - startX));
    else move(Math.round(((e.clientX - rect.left)/rect.width - .25)*4),true);
    startX = null;
  };
  area.onpointercancel = () => { startX = null; };
  $('left').onclick = () => move(-1);
  $('right').onclick = () => move(1);
  $('jump').onclick = () => move(0);
  toggle.onclick = () => state === 'playing' ? pause() : play();
  $('arcadeReset').onclick = () => start(game);

  window.addEventListener('keydown', event => {
    if (!game || $('win').open || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key;
    if (key === 'ArrowLeft' || key === 'ArrowRight') move(key === 'ArrowLeft' ? -1 : 1);
    else if (key === 'ArrowUp' && game === 'hop') move(0);
    else if (key === ' ' && event.target.tagName !== 'BUTTON') {
      if (game === 'hop') move(0);
      else toggle.click();
    } else if (key === 'Escape') pause();
    else return;
    event.preventDefault();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);
  window.addEventListener('blur', pause);

  function stop() {
    cancelAnimationFrame(frame);
    game = null;
    startX = null;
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
    player.hidden = obstacle.hidden = game === 'stars';
    $('arcadeLogo').src = 'play/' + game + '.svg';
    $('arcadeLogo').alt = titles[game];
    player.removeAttribute('style');
    obstacle.removeAttribute('style');
    if (game === 'stars') placeStar();
    else {
      const sprite = {drive:'blue',catch:'basket',hop:'bunny'}[game];
      player.innerHTML = '<img src="arcade/' + sprite + '.svg" alt="">';
      if (steer) setLane(1);
      else obstacle.innerHTML = '<img src="arcade/log.svg" alt="">';
      spawn(true);
    }
    text(modes[game][0]);
    speak(modes[game][1]);
  }

  return {start,stop,has:name => Object.hasOwn(modes,name),instruction:() => modes[game][1]};
})();
