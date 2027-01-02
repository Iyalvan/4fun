'use strict';

roundGame('odd', 12, 'You spotted twelve animals!', ({field,button,ask,pass}) => {
  let animals = shuffle(ANIMALS);
  return () => {
    if (!animals.length) animals = shuffle(ANIMALS);
    const [regular, special] = animals.splice(0,2);
    const index = Math.floor(Math.random()*6);
    let misses = 0;
    ask('Which one is different?');
    for (let i = 0; i < 6; i++) {
      const animal = i === index ? special : regular;
      button(field,'animalTile',animal.name,animal.emoji, tile => {
        if (i === index) {
          tile.classList.add('correct');
          return pass('Yes! ' + special.name + '!');
        }
        tile.classList.add('retry');
        tile.disabled = true;
        if (++misses >= 2) {
          field.children[index].classList.add('hint');
          ask('Find the ' + special.name + '!');
        } else speak('Look for a different animal.');
      });
    }
  };
});
