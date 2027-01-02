'use strict';

numberGame('count',12,'You counted twelve sets!',({field,add,button,ask,pass},base) => {
  const items = shuffle([['🍎','apples'],['🍓','berries'],['🦋','butterflies'],['🐟','fish'],
    ['🥕','carrots'],['🐥','chicks'],['🚗','cars'],['🌻','flowers'],['🐞','ladybirds'],['🍋','lemons']]);
  // Start with a simple example. Cover every amount once, including 50.
  const small = shuffle([2,3,4,5]), big = shuffle([6,7,8,9]);
  // Revisit two values with different pictures before the final multiple of ten.
  const order = [1,...small,...big,small[0],big[0],10];
  items.push(items[0],items[1]);
  return round => {
    const [picture,word] = items[round];
    const n = base+order[round];
    const tens = n>10 ? Math.floor(n/10) : 0, ones = n-tens*10;
    let value = 0, packsLeft = tens;
    const board = add(field,'countBoard');
    const packs = tens && add(board,'packs');
    const units = ones && add(board,'units');
    const choices = add(field,'numberChoices');
    function count(el,step) {
      if (el.dataset.step) return speak(el.dataset.step);
      if (step===1 && packsLeft) {
        packs.classList.add('guide');
        return ask('Tap the tens first!', 'Each box holds ten. Tap the boxes first.');
      }
      if (step===10) {
        packsLeft--;
        packs.classList.remove('guide');
      }
      value += step;
      el.dataset.step = value;
      el.setAttribute('aria-label','Counted '+value);
      tone(530+value*5,.1);
      ask(value===n ? 'Find '+n+'!' : String(value), String(value));
    }
    for (let i=0;i<tens;i++) {
      const pack = button(packs,'tenPack','Ten '+word+', box '+(i+1),'',el=>count(el,10));
      for (let j=0;j<10;j++) add(pack,'mini',picture,'span');
    }
    for (let i=0;i<ones;i++) {
      button(units,'single',word+' '+(i+1),picture,el=>count(el,1));
    }
    if (units) units.classList.toggle('few',ones<=5);
    let misses = 0, right;
    for (const option of nearbyNumbers(n)) {
      const tile = button(choices,'answer',String(option),String(option),el=>{
        if (option === n) {
          el.classList.add('correct');
          const sum = tens && ones ? (tens*10)+' + '+ones+' = '+n : 'Yes, '+n+'!';
          return pass(sum, tens && ones ? (tens*10)+' and '+ones+' make '+n+'!' : sum,1600);
        }
        el.disabled = true;
        el.classList.add('retry');
        if (++misses===2) right.classList.add('hint');
        if (value===n) ask('Find '+n+'!');
        else if (packsLeft) ask('Tap the tens first!');
        else ask('Tap each one!');
      });
      if (option === n) right = tile;
    }
    if (tens) ask('How many '+word+'?', 'Each box is ten. Tap the boxes, then the single '+word+'. How many altogether?');
    else ask('How many '+word+'?', 'Tap each picture to count the '+word+'. Then choose a number.');
  };
});
