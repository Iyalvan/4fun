'use strict';

// Deal from a single pack. Only the shared animal is placed on both cards.
roundGame('twins',12,'You found twelve matching pairs!',({field,add,button,ask,wait,pass})=>{
  return round => {
    const pool = shuffle(ANIMALS);
    const twin = pool.pop();
    const size = round<4 ? 3 : round<8 ? 4 : 5;
    const matches = [];
    let selected, misses=0;
    for (let side=0; side<2; side++) {
      const card = add(field,'twinCard');
      card.setAttribute('aria-label','Card '+(side+1));
      card.setAttribute('role','group');
      for (const item of shuffle([twin,...pool.splice(0,size-1)])) {
        const tile = button(card,'twin',item.name+' on card '+(side+1),item.emoji,el=>{
          if (!selected || selected.side===side) {
            selected?.el.classList.remove('picked');
            selected={item,side,el};
            el.classList.add('picked');
            ask('Find its twin!',item.name+'. Find it on the other card.');
            return;
          }
          const first = selected.el;
          first.classList.remove('picked');
          if (selected.item === item) {
            for (const b of matches) b.classList.add('correct');
            return pass('A match! '+item.name+'!');
          }
          selected = null;
          el.classList.add('retry');
          first.classList.add('retry');
          ask('Look at both cards!');
          wait(620,()=>{
            for (const b of [el,first]) b.classList.remove('retry');
            if (++misses>=2) {
              matches[0].classList.add('hint');
              ask('Find the '+twin.name+'!');
            }
          });
        });
        if (item===twin) matches.push(tile);
      }
    }
    ask('Find the twins!', 'One animal is on both cards. Tap it on each card.');
  };
});
