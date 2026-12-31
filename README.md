# 4fun

[Choose a game](https://iyalvan.github.io/4fun/) on a phone, tablet or computer. Every game uses taps, with no time limit, sign-in, ads or score penalties.

| Game | How to play |
| --- | --- |
| [Memory Fun](https://iyalvan.github.io/4fun/#memory) | Tap two cards to find a pair. Choose animals, numbers, letters or a mix. Peek briefly reveals the hidden cards. The gear offers 2, 3 or 6 pairs. |
| [Count Along](https://iyalvan.github.io/4fun/#count) | Tap the objects to count them, then choose a number. Each round covers 1 to 5. |
| [Odd One Out](https://iyalvan.github.io/4fun/#odd) | Spot the animal that looks different. After two misses the game highlights it. |
| [Bubble Pop](https://iyalvan.github.io/4fun/#pop) | Tap any bubble to meet an animal. Pop all nine to finish. |
| [Shape Builder](https://iyalvan.github.io/4fun/#shapes) | Fill in the outlines to build a house, rocket, boat and robot. |
| [Pattern Train](https://iyalvan.github.io/4fun/#patterns) | Choose the next picture in each of five trains. |
| [Picture Puzzle](https://iyalvan.github.io/4fun/#puzzle) | Tap the piece that fits the yellow frame. Finish three pictures with fewer starting clues each time. |
| [Colour Garden](https://iyalvan.github.io/4fun/#colours) | Mix two paint pots to grow a flower. Discover all three mixtures. |

The house returns to the game picker. The speaker controls spoken prompts and effects. The music note controls optional music separately. Speech depends on the voices available in the browser. All artwork, code and fonts load from this site. The games store no player data.

## Development

Run `python3 -m http.server 8000` and open <http://localhost:8000/>. There is no build step. GitHub Pages publishes the root of `main`. Use relative URLs to support the project path.

- `index.html` contains the picker, game boards and dialogs.
- `memory/` contains Memory Fun and the original illustrated scene.
- `play/` contains the menu, common audio and celebration, and the shorter activities.
- `discover/` contains the picture puzzles, train, shape drawings and colour mixing.
- [Layout checks](tests/layout.html) preview phone and tablet sizes. The Run checks button tests each screen for overflow, covered controls and tap targets smaller than 44 CSS pixels.

The bundled [Fredoka font](https://github.com/google/fonts/tree/main/ofl/fredoka) is distributed under the [SIL Open Font License](assets/OFL.txt).
