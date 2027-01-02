'use strict';

(() => {
  const short = wordDeck(pictureWords.filter(x=>x.word.length===3));
  const long = wordDeck(pictureWords.filter(x=>x.word.length===4));
  roundGame('words',12,'You built twelve words!',({field,add,button,ask,wait,pass})=>{
    return round => {
      const item = round<6 ? short() : long();
      const word = round%4<2 ? item.word.toUpperCase() : item.word.toLowerCase();
      const card = add(field,'spelling whiteBoard');
      add(card,'spellingPic',item.emoji);
      const row = add(card,'slots');
      const slots = [...word].map(letter=>add(row,'slot',letter,'span'));
      const tray = add(field,'letterButtons');
      let next=0, misses=0;
      slots[0].classList.add('here');
      ask('Build '+word+'!', 'Make the word '+item.word+'. Tap the letters in order.');
      const keys = shuffle([...word]);
      if (keys.join('')===word) keys.push(keys.shift());
      for (const letter of keys) {
        button(tray,'letterKey',letter,letter,el=>{
          if (letter!==word[next]) {
            if (++misses>=2) {
              const key = Array.from(tray.children).find(k=>!k.disabled && k.textContent===word[next]);
              key.classList.add('hint');
            }
            el.classList.add('retry');
            ask('Next is '+word[next]+'!');
            return wait(380,()=>el.classList.remove('retry'));
          }
          el.disabled = true;
          el.classList.add('used');
          for (const key of tray.children) key.classList.remove('hint');
          slots[next].classList.remove('here');
          slots[next].classList.add('filled');
          misses=0;
          if (++next===word.length) return pass(word+'!',item.word+'!',1350);
          slots[next].classList.add('here');
          tone(540+next*70,.13);
          ask('Build '+word+'!', 'Letter '+letter);
          wait(230,()=>{});
        });
      }
    };
  });
})();
