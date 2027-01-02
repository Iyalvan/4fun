'use strict';

roundGame('stars',10,'You remembered ten star maps!',({field,add,button,ask,wait,pass}) => {
  let last = '';
  return round => {
    const board = add(field,'starMap');
    const amount = Math.min(4,1+Math.floor((round+1)/3));
    const locations = shuffle([0,1,2,3,4,5,6,7,8]);
    const key = () => locations.slice(0,amount).sort().join();
    if (key() === last) [locations[0],locations[amount]] = [locations[amount],locations[0]];
    last = key();
    const remaining = new Set(locations.slice(0,amount));
    const tools = add(field,'starTools');
    const dots = add(tools,'starDots','☆'.repeat(amount));
    const peek = button(tools,'watch','Show the stars again','↻ Show me',show);
    let misses = 0;
    const places = locations.map((_,i) => button(board,'skySpot','Sky spot '+(i+1),'',el => {
      if (!remaining.has(i)) {
        el.classList.add('miss');
        tone(330,.11);
        wait(470,()=>{
          el.classList.remove('miss');
          if (++misses >= 2) show();
          else speak('Try another spot.');
        });
        return;
      }
      el.classList.add('lit','found');
      el.disabled = true;
      remaining.delete(i);
      dots.textContent = '★'.repeat(amount-remaining.size)+'☆'.repeat(remaining.size);
      if (!remaining.size) return pass('You found them!', 'You found all the stars!');
      tone(740,.13);
      wait(240,()=>{});
    }));

    function show() {
      misses = 0;
      peek.disabled = true;
      ask('Watch the stars!', 'Remember where the stars shine.');
      for (const i of remaining) places[i].classList.add('lit');
      wait(1500+remaining.size*360,()=>{
        for (const i of remaining) places[i].classList.remove('lit');
        peek.disabled = false;
        ask('Where were they?', 'Tap the spots where the stars were.');
      });
    }
    show();
  };
});
