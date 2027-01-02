# 4fun

[Choose a game](https://iyalvan.github.io/4fun/) on a phone, tablet or computer. Each of the five tabs offers four games. The house returns to the same category. There are no ads, sign-ins, lost lives or score penalties.

## Play offline on iPhone

1. Open [4fun](https://iyalvan.github.io/4fun/) in Safari while connected to the internet.
2. Tap **Share** → **Add to Home Screen**. Enable **Open as Web App** if shown and tap **Add**.
3. Launch **4fun** from its new icon while still online. Wait for **Ready offline**. This saves all games, including ones you have never played.
4. To check, close the app, turn off Wi-Fi and mobile data, then launch the icon again.

Tap the offline badge to see saving instructions or retry a failed download. If the device clears site data, open the icon with an internet connection to save the games again. To get new games, open the app online and relaunch it after the update finishes.

The speaker controls spoken prompts and effects. Speech needs an English voice installed on the device. All games work without speech. The music note controls optional music. Artwork, fonts, code, and sound effects work locally. The site stores no player profiles or drawings.

## Pick a game

The guided games have 12–15 turns with no time limit. A turn means a correct answer, a pair of cards, a puzzle piece, a hop or a completed order or trail. Wrong answers cost nothing. Doodle Pad and Funny Faces are open-ended.

Little Driver, Fruit Catch and Bunny Hop keep going until you stop. Earn a star per success. The level badge changes at 5, 10 and 15 stars. Each level gets a little faster, with a speed limit at level 4 and extra time after a miss. Scenery changes every ten stars. Tap **Pause** and then **Finish** to see your score.

| Category | Game | How to play |
| --- | --- | --- |
| Arcade | [Little Driver](https://iyalvan.github.io/4fun/#drive) | Steer the blue car past the traffic. Tap a lane, swipe, drag, or use the arrows or A and D keys. A bump slows down the traffic and keeps your stars. |
| Arcade | [Fruit Catch](https://iyalvan.github.io/4fun/#catch) | Catch twelve kinds of fruit. Steer with a tap, swipe, drag, arrows or A and D. |
| Arcade | [Bunny Hop](https://iyalvan.github.io/4fun/#hop) | Tap, click or press Space or ↑ when the arrow appears to hop over the logs. After a miss, the next log waits for you. |
| Arcade | [Star Tap](https://iyalvan.github.io/4fun/#stars) | Remember where one to four stars lit up. Tap those spots after the stars disappear. Tap Show me for a reminder. |
| Puzzles | [Memory Fun](https://iyalvan.github.io/4fun/#memory) | Tap two cards to find a pair. Choose animals, numbers, letters or a mix. Peek briefly reveals the hidden cards. The gear offers 2, 3 or 6 pairs per board. New boards appear until you match 12 pairs. |
| Puzzles | [Odd One Out](https://iyalvan.github.io/4fun/#odd) | Spot the animal that looks different. After two misses the game highlights it. |
| Puzzles | [Picture Puzzle](https://iyalvan.github.io/4fun/#puzzle) | Tap the piece that fits the yellow frame. Place 13 pieces across four pictures, with fewer starting clues each time. |
| Puzzles | [Pattern Train](https://iyalvan.github.io/4fun/#patterns) | Choose the next picture in each of twelve trains. |
| Learn | [Letter Hunt](https://iyalvan.github.io/4fun/#letters) | Try first letters, matching capitals to small letters, picture clues and missing letters. Two picture words per letter cover A to Z. |
| Learn | [Count Along](https://iyalvan.github.io/4fun/#count) | Choose a range from 1–10 through 41–50. Tap each box of ten, then count singles and pick the total. Play again advances to the next range. |
| Learn | [Shape Builder](https://iyalvan.github.io/4fun/#shapes) | Fill in the outlines to build a house, rocket, boat and robot. |
| Learn | [Colour Garden](https://iyalvan.github.io/4fun/#colours) | Match the dots under a flower by tapping two paints. Grow six flowers, then try six more with a different set of pots. There are 35 paint pairs across 12 sets, with new colours on replay. The shades illustrate pretend paint mixing. |
| Play | [Honey Trail](https://iyalvan.github.io/4fun/#maze) | Move the bee to a flower in twelve little mazes. Tap the next square or an arrow. |
| Play | [Doodle Pad](https://iyalvan.github.io/4fun/#draw) | Draw with six colours and undo a stroke. New game or leaving the pad clears it. |
| Play | [Funny Faces](https://iyalvan.github.io/4fun/#faces) | Mix hats, eyes, mouths and colours, or try the dice. |
| Play | [Bubble Pop](https://iyalvan.github.io/4fun/#pop) | Free the animals in the order shown. Start with one animal and build up to three. |
| Explore | [Twin Cards](https://iyalvan.github.io/4fun/#twins) | Spot the one animal shared by both cards. Tap it on each card. |
| Explore | [Snack Shop](https://iyalvan.github.io/4fun/#shop) | Match each picture order, including repeated snacks. Tap the plate to undo an item and the tick to serve. |
| Explore | [Word Builder](https://iyalvan.github.io/4fun/#words) | Arrange the letters to spell pictured three- and four-letter words, in capitals and lowercase. |
| Explore | [Frog Steps](https://iyalvan.github.io/4fun/#frog) | Make 15 hops across three ponds of five numbered lily pads each. Pick any range up to 50. |

## Development

Run `python3 -m http.server 8000` and open <http://localhost:8000/>. GitHub Pages serves the site at the project path. Keep paths relative and assets local.

- `index.html` contains the menu, game boards and dialogs.
- `memory/` contains Memory Fun and the illustrated scene.
- `play/` contains the menu, audio, shared game logic, offline status, the game registry and shared celebrations.
- `activities/` has one file per short activity. The two number games share range controls. Letter Hunt and Word Builder share a picture vocabulary.
- `discover/` contains the picture puzzles, train, shape drawings and colour mixing.
- `arcade/` contains the handheld games and their artwork.
- `playroom/` contains the drawing, maze and face activities.

For a short activity, add a tile, title SVG and deferred script before `play/menu.js`. Call `roundGame` with its ID, length, completion message and a session factory. The factory receives UI helpers and returns a function that draws a round. Use `wait` and `pass` to prevent stray taps and cancel pending actions on exit. For a custom board, use `registerGames` with a controller that implements `start`, `stop` and `instruction`. Add the screen to the layout checks.

Run `node tools/release.mjs` with Node 22 or later after editing the site. Commit the generated `sw.js` with the changes. The script includes all game files in a versioned cache. Extend its file list for new folders or file types. A failed install leaves the previous version available.

Use [layout checks](tests/layout.html) to test for overflow, covered controls and tap targets under 44 CSS pixels. Use [motion checks](tests/motion.html) to test controls and see samples of the actual pixels drawn during a lane change and a jump. After the game menu shows **Ready offline**, open [offline checks](tests/offline.html) to check the launch URLs and every game file with network fallback disabled. For a full device check, relaunch from the Home Screen with Wi-Fi and mobile data off and play a game you have never opened.

The bundled [Fredoka font](https://github.com/google/fonts/tree/main/ofl/fredoka) is distributed under the [SIL Open Font License](assets/OFL.txt).
