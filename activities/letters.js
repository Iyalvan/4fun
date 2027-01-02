'use strict';

(() => {
  const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  const initials = wordDeck(alphabet);
  const pictures = new Map();
  for (const letter of alphabet) pictures.set(letter,wordDeck(pictureWords.filter(x=>x.letter===letter)));

  function picture(add,parent,item) {
    if (item.word==='Xylophone') {
      const img = add(parent,'xylophone','','img');
      img.alt = '';
      img.src = 'playroom/xylophone.svg';
    } else add(parent,'wordEmoji',item.emoji,'span');
  }

  roundGame('letters',12,'You found twelve letters!',({field,add,button,ask,pass}) => {
    const modes = ['initial','case','picture','missing'];
    return round => {
      const mode = modes[round%modes.length];
      const letter = initials();
      const item = pictures.get(letter)();
      const card = add(field,'letterPrompt whiteBoard');
      const choices = add(field,'letterButtons');
      const other = shuffle(alphabet.filter(c=>c!==letter)).slice(0,round<2 ? 1 : 2);
      if (mode === 'initial') {
        picture(add,card,item);
        const label = add(card,'wordLabel');
        add(label,'initial',letter,'b');
        add(label,'',item.word.slice(1),'span');
        ask('First letter?', item.word+'. Which letter comes first?');
      } else if (mode === 'case') {
        add(card,'capital',letter);
        ask('Find little '+letter+'!', 'Find the small letter '+letter+'.');
      } else if (mode === 'picture') {
        add(card,'capital',letter+' '+letter.toLowerCase());
        ask('Which starts with '+letter+'?', 'Which picture starts with '+letter+'?');
      } else {
        const index = alphabet.indexOf(letter);
        const start = Math.min(23,Math.max(0,index-1));
        const row = add(card,'letterRow');
        for (const ch of alphabet.slice(start,start+3)) add(row,ch===letter?'blank':'',ch===letter?'?':ch,'span');
        ask('Which is missing?',row.textContent.split('').map(c=>c==='?'?'blank':c).join(', ')+'. Which letter is missing?');
      }
      let right;
      for (const c of shuffle([letter,...other])) {
        const option = c===letter ? item : pictureWords.find(x=>x.letter===c);
        const label = mode==='case' ? c.toLowerCase() : c;
        const tile = button(choices,'letterKey',mode==='picture'?option.word:label,mode==='picture'?'':label,el=>{
          if (c===letter) {
            el.classList.add('correct');
            if (mode==='missing') card.querySelector('.blank').textContent=letter;
            return pass(letter+' for '+item.word+'!',letter+' for '+item.word+'!',1450);
          }
          el.disabled = true;
          el.classList.add('retry');
          right.classList.add('hint');
          const tip = mode==='picture' ? 'Find the '+item.word+'!' : 'Find '+letter+'!';
          ask(tip);
        });
        if (mode==='picture') picture(add,tile,option);
        if (c===letter) right=tile;
      }
    };
  });
})();
