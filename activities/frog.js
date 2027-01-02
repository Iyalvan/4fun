'use strict';

numberGame('frog',3,'You crossed the pond!',({field,add,button,ask,wait,pass,score},base) => {
  return round => {
    // Finish with five hops that cross the middle of this range.
    const start = base + [1,6,2+Math.floor(Math.random()*4)][round];
    let next = start;
    const end = next+4;
    const pond = add(field,'pond');
    const lily = new Map();
    const frog = add(pond,'frog','🐸');
    let misses = 0;
    ask('Hop to '+next+'!', 'Help the frog. Start with '+next+' and hop in number order.');
    for (const n of shuffle([next,next+1,next+2,next+3,end])) {
      const pad = button(pond,'lily','Lily pad '+n,String(n),el=>{
        if (n !== next) {
          if (++misses >= 2) lily.get(next).classList.add('hint');
          el.classList.add('retry');
          ask('Hop to '+next+'!');
          return wait(420,()=>el.classList.remove('retry'));
        }
        el.disabled = true;
        el.classList.remove('hint');
        el.classList.add('visited');
        // Percent positions also work when the phone rotates mid-hop.
        frog.style.left = (100*(el.offsetLeft+el.offsetWidth/2)/pond.clientWidth)+'%';
        frog.style.top = (100*(el.offsetTop+el.offsetHeight/2)/pond.clientHeight)+'%';
        misses = 0;
        if (n===end) return pass('Made it to '+end+'!');
        next++;
        score(next-start);
        tone(520+(n%10)*40,.14);
        ask(n+' → ?', String(n)+'. What comes next?');
        wait(350,()=>{});
      });
      lily.set(n,pad);
    }
    add(pond,'lily startPad');
  };
},5);
