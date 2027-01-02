'use strict';

roundGame('shop',12,'Twelve happy customers!',({field,add,button,ask,pass})=>{
  const foods = [['🍎','apple'],['🍌','banana'],['🥕','carrot'],['🍓','berry'],['🥨','pretzel'],
    ['🍞','bread'],['🥝','kiwi'],['🍉','melon'],['🥭','mango'],['🫐','blueberries'],['🍇','grapes'],['🌽','corn']];
  const customers = shuffle(ANIMALS);
  return round => {
    const menu = shuffle(foods).slice(0,4);
    const size = round<4 ? 2 : round<8 ? 3 : 4;
    const order = shuffle(menu).slice(0,size);
    if (round>=4 && round%3!==0) order[size-1]=order[0];
    if (round===11) order[2]=order[1];
    const request = add(field,'customer');
    add(request,'shopper',customers[round].emoji);
    const speech = add(request,'order');
    const wants = order.map(([pic])=>add(speech,'food',pic,'span'));
    const tray = add(field,'serving');
    const options = add(field,'snacks');
    const plate = [];
    const slots = order.map((_,i)=>button(tray,'dish','Empty spot '+(i+1),'+',()=>{
      if (i<plate.length) { plate.splice(i,1); update(); }
    }));
    const serve = button(tray,'serve','Serve the order','✓',()=>{
      if (plate.length!==size) return;
      const missing = refresh();
      if (!missing.length) {
        serve.classList.add('correct');
        return pass('Yummy!','Thank you for my snack!',1250);
      }
      plate.splice(0,plate.length,...plate.filter((_,i)=>!slots[i].classList.contains('extra')));
      update();
      const food = missing[0];
      buttons[menu.indexOf(food)].classList.add('hint');
      ask('Try '+food[0]+'!', 'We still need '+food[1]+'.');
    });
    const buttons = menu.map(food=>button(options,'snack',food[1],food[0],el=>{
      if (plate.length>=size) return;
      el.classList.remove('hint');
      plate.push(food);
      update();
      tone(440+plate.length*80,.12);
    }));

    // Remove one occurrence per match so two bananas need two taps.
    function refresh() {
      const needed = order.slice();
      slots.forEach((slot,i)=>{
        const food = plate[i];
        const j = needed.indexOf(food);
        if (j!==-1) needed[j]=null;
        slot.classList.toggle('extra',!!food && j===-1);
        slot.textContent = food ? food[0] : '+';
        slot.setAttribute('aria-label',food ? 'Remove '+food[1] : 'Empty spot '+(i+1));
      });
      wants.forEach((pic,i)=>pic.classList.toggle('packed',!needed[i]));
      serve.disabled = plate.length!==size;
      return needed.filter(Boolean);
    }
    function update() {
      refresh();
      if (plate.length===size) ask('Serve it! ✓','Tap the green tick to serve. Tap a snack on the plate to take it off.');
      else ask('Fill the plate!', 'Give the '+customers[round].name+' the snacks in the picture.');
    }
    update();
  };
});
