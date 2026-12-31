# 4fun

[Choose a game](https://iyalvan.github.io/4fun/) on a phone, tablet or computer. Children choose from four games at a time. The house returns to the same category. There are no ads, sign-ins, lost lives or score penalties.

## Play offline on iPhone

1. Open [4fun](https://iyalvan.github.io/4fun/) in Safari while connected to the internet.
2. Tap **Share** → **Add to Home Screen**. Enable **Open as Web App** if shown and tap **Add**.
3. Launch **4fun** from its new icon while still online. Wait for **Ready offline**. This saves all games, including ones you have never played.
4. To check, close the app, turn off Wi-Fi and mobile data, then launch the icon again.

Tap the offline badge to see saving instructions or retry a failed download. If the device clears site data, open the icon with an internet connection to save the games again. To get new games, open the app online and relaunch it after the update finishes.

The speaker controls spoken prompts and effects. Speech needs an English voice installed on the device. All games work without speech. The music note controls optional music. Artwork, fonts, code, and sound effects work locally. The site stores no player profiles or drawings.

## Pick a game

| Category | Game | How to play |
| --- | --- | --- |
| Arcade | [Little Driver](https://iyalvan.github.io/4fun/#drive) | Steer the blue car past eight cars. Tap a lane, swipe, drag, or use the arrows or A and D keys. A bump slows down the traffic and keeps your stars. |
| Arcade | [Fruit Catch](https://iyalvan.github.io/4fun/#catch) | Catch six fruits. Steer with a tap, swipe, drag, arrows or A and D. |
| Arcade | [Bunny Hop](https://iyalvan.github.io/4fun/#hop) | Tap, click or press Space or ↑ when the arrow appears to hop over five logs. After a miss, the next log waits for you. |
| Arcade | [Star Tap](https://iyalvan.github.io/4fun/#stars) | Find nine stars at your own pace. |
| Puzzles | [Memory Fun](https://iyalvan.github.io/4fun/#memory) | Tap two cards to find a pair. Choose animals, numbers, letters or a mix. Peek briefly reveals the hidden cards. The gear offers 2, 3 or 6 pairs. |
| Puzzles | [Odd One Out](https://iyalvan.github.io/4fun/#odd) | Spot the animal that looks different. After two misses the game highlights it. |
| Puzzles | [Picture Puzzle](https://iyalvan.github.io/4fun/#puzzle) | Tap the piece that fits the yellow frame. Finish three pictures with fewer starting clues each time. |
| Puzzles | [Pattern Train](https://iyalvan.github.io/4fun/#patterns) | Choose the next picture in each of five trains. |
| Learn | [Letter Hunt](https://iyalvan.github.io/4fun/#letters) | Pick the first letter of the picture word. Look for the red letter if you need a clue. |
| Learn | [Count Along](https://iyalvan.github.io/4fun/#count) | Tap the objects to count them, then choose a number. Each round covers 1 to 5. |
| Learn | [Shape Builder](https://iyalvan.github.io/4fun/#shapes) | Fill in the outlines to build a house, rocket, boat and robot. |
| Learn | [Colour Garden](https://iyalvan.github.io/4fun/#colours) | Match the dots under a flower by tapping two paints. Try six mixes from four pots each game. There are 35 paint pairs across 12 sets, with new colours on replay. The shades illustrate pretend paint mixing. |
| Play | [Honey Trail](https://iyalvan.github.io/4fun/#maze) | Move the bee to a flower in three little mazes. Tap the next square or an arrow. |
| Play | [Doodle Pad](https://iyalvan.github.io/4fun/#draw) | Draw with six colours and undo a stroke. New game or leaving the pad clears it. |
| Play | [Funny Faces](https://iyalvan.github.io/4fun/#faces) | Mix hats, eyes, mouths and colours, or try the dice. |
| Play | [Bubble Pop](https://iyalvan.github.io/4fun/#pop) | Tap any bubble to meet an animal. Pop all nine to finish. |

## Development

Run `python3 -m http.server 8000` and open <http://localhost:8000/>. GitHub Pages serves the site at the project path. Keep paths relative and assets local.

- `index.html` contains the menu, game boards and dialogs.
- `memory/` contains Memory Fun and the illustrated scene.
- `play/` contains the menu, audio, shared game logic, offline status and shorter activities.
- `discover/` contains the picture puzzles, train, shape drawings and colour mixing.
- `arcade/` contains the handheld games and their artwork.
- `playroom/` contains the alphabet, drawing, maze and face activities.

Run `node tools/release.mjs` with Node 22 or later after editing the site. Commit the generated `sw.js` with the changes. The script includes all game files in a versioned cache. Extend its file list for new folders or file types. A failed install leaves the previous version available.

Use [layout checks](tests/layout.html) to test for overflow, covered controls and tap targets under 44 CSS pixels. Use [motion checks](tests/motion.html) to test controls and see samples of the actual pixels drawn during a lane change and a jump. After the game menu shows **Ready offline**, open [offline checks](tests/offline.html) to check the launch URLs and every game file with network fallback disabled. For a full device check, relaunch from the Home Screen with Wi-Fi and mobile data off and play a game you have never opened.

The bundled [Fredoka font](https://github.com/google/fonts/tree/main/ofl/fredoka) is distributed under the [SIL Open Font License](assets/OFL.txt).
