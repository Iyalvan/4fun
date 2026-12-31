# 4fun

[Play Memory Fun!](https://iyalvan.github.io/4fun/)

A small collection starting with one matching game for little hands. Open the page and tap two cards. Matching cards stay up and earn a star. Peek shows the remaining cards for a moment. There is no timer or score penalty.

- Choose animals, numbers, letters or a mix of all three.
- Use the gear to pick 2, 3 or 6 pairs. The default is 3.
- The speaker controls card names and sound effects. The music note controls the optional music. Speech uses the voices available in the browser.

## Local play

Open `index.html` in a browser or run `python3 -m http.server 8000` from this directory and visit <http://localhost:8000/>. No build, account, analytics or external asset requests.

## Adding another game

The home page opens Memory Fun directly. Its styles, game logic and artwork are in `memory/`. Keep future games in sibling directories and link them from the home page when there is a second game to choose from. Use relative asset paths so the site also works at `/4fun/`.

The bundled [Fredoka font](https://github.com/google/fonts/tree/main/ofl/fredoka) is distributed under the [SIL Open Font License](assets/OFL.txt).
