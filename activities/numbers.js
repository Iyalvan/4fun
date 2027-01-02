'use strict';

// Both number games use ten-number ranges. Advance one range on
// completion. Each game keeps its own progress while this page is open.
function numberGame(id,total,result,create,steps = 1) {
  let base = 0;
  function complete() {
    base = (base+10)%50;
    return result;
  }
  roundGame(id,total,complete,ui => {
    let play;
    function select(start) {
      base = start;
      play = create(ui,base);
    }
    select(base);
    return round => {
      const ranges = ui.add(ui.field,'ranges');
      for (let start=0;start<50;start+=10) {
        const label = (start+1)+'–'+(start+10);
        const pick = ui.button(ranges,'range','Numbers '+label,label,()=>{
          if (base === start) return;
          select(start);
          ui.restart();
        });
        pick.setAttribute('aria-pressed',start===base);
      }
      play(round);
    };
  },steps);
}

function nearbyNumbers(n) {
  const neighbours = shuffle([n-1,n+1,n+2,n-2].filter(v=>v>=1 && v<=50));
  const other = n>10 ? n-10 : neighbours[1];
  return shuffle([n,neighbours[0],other]);
}
