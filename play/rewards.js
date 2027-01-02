'use strict';

// The counter measures successful actions. Challenges decide what one action is.
function showProgress(value, target) {
  const label = $('count');
  label.textContent = target ? value+' / '+target : String(value);
  label.dataset.milestone = value && value%(target ? 4 : 5)===0 ? 'yes' : '';
}

const parties = [
  ['sunny','You did it!'],
  ['twilight','Super star!'],
  ['peach','Hooray!']
];
let party = 0;

function celebrate(result, review = false) {
  $('look').hidden = !review;
  $('sizes').close();
  $('result').textContent = result;
  const [sky,title] = parties[party];
  party = (party+1)%parties.length;
  $('win').dataset.sky = sky;
  $('winTitle').textContent = title;
  $('win').showModal();
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .25, i * .15));
  speak(title+' '+result);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#ff685e','#ffd33a','#72dd8e','#4dabf7','#cc5de8'];
  for (let i = 0; i < 48; i++) {
    const piece = document.createElement('i');
    piece.className = 'confetti';
    if (i%3===0) piece.classList.add('twinkle');
    piece.style.left = Math.random() * 100 + '%';
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = Math.random() * 0.65 + 's';
    piece.style.animationDuration = 1.4 + Math.random() * 1.3 + 's';
    piece.onanimationend = () => piece.remove();
    $('win').append(piece);
  }
}

$('win').onclose = () => $('win').querySelectorAll('i').forEach(c => c.remove());
