'use strict';

roundGame('pop',10,'You freed all the animals!',({field,add,button,ask,wait,pass}) => {
  let previous = -1;
  return round => {
    const order = add(field,'bubbleOrder');
    const board = add(field,'bubbleBoard');
    const animals = shuffle(ANIMALS).slice(0,6);
    const length = round < 2 ? 1 : round < 6 ? 2 : 3;
    const sequence = shuffle([0,1,2,3,4,5]);
    if (sequence[0] === previous) [sequence[0],sequence[1]] = [sequence[1],sequence[0]];
    const targets = sequence.slice(0,length);
    const clues = targets.map((i,k) => {
      if (k) add(order,'then','➜');
      return add(order,'animalClue',animals[i].emoji);
    });
    let step = 0, misses = 0;
    function prompt() {
      clues[step].classList.add('wanted');
      const name = animals[targets[step]].name;
      ask('Pop the ' + name + '!', 'Find the ' + name + ' in a bubble. Pop it!');
    }
    const bubbles = animals.map((animal,i) => {
      const tile = button(board,'bubble',animal.name+' bubble','',el => {
        if (i !== targets[step]) {
          el.classList.add('retry');
          if (++misses >= 2) bubbles[targets[step]].classList.add('hint');
          speak('Look for the ' + animals[targets[step]].name + '.');
          wait(440,()=>el.classList.remove('retry'));
          return;
        }
        previous = i;
        el.disabled = true;
        el.classList.remove('hint');
        el.classList.add('popped');
        el.textContent = '✦';
        clues[step].classList.remove('wanted');
        clues[step].classList.add('done');
        misses = 0;
        if (++step === length) return pass('Pop! Well done!', animal.name + '! Well done!',850);
        tone(880,.14);
        wait(300,prompt);
      });
      const orb = add(tile,'orb','','span');
      add(orb,'inside',animal.emoji,'span');
      return tile;
    });
    prompt();
  };
});
