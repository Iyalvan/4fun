'use strict';

const pictureWords = [
  '🍎 Apple','🐜 Ant', '🚌 Bus','⚽ Ball', '🐱 Cat','🚗 Car', '🐶 Dog','🦆 Duck',
  '🐘 Elephant','🥚 Egg', '🐸 Frog','🐟 Fish', '🦒 Giraffe','🍇 Grapes',
  '🐴 Horse','🏠 House', '🍦 Ice cream','🧊 Ice', '🧃 Juice','🧥 Jacket',
  '🪁 Kite','🔑 Key', '🦁 Lion','🍋 Lemon', '🐒 Monkey','🌙 Moon',
  '👃 Nose','🪺 Nest', '🍊 Orange','🦉 Owl', '🐧 Penguin','🐷 Pig',
  '👸 Queen','❓ Question', '🌈 Rainbow','🐰 Rabbit', '☀️ Sun','⭐ Star',
  '🐯 Tiger','🌳 Tree', '☂️ Umbrella','🦄 Unicorn', '🚐 Van','🎻 Violin',
  '🐋 Whale','💧 Water', '🎵 Xylophone','🩻 X-ray', '🪀 Yo-yo','🧶 Yarn',
  '🦓 Zebra','🤐 Zip'
].map(entry => {
  const [emoji,...parts] = entry.split(' ');
  const word = parts.join(' ');
  return {emoji,word,letter:word[0]};
});

// Draw without replacement across replays, then reshuffle.
function wordDeck(entries) {
  let deck = [];
  return () => {
    if (!deck.length) deck = shuffle(entries);
    return deck.pop();
  };
}
