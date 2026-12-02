# Word Flux

A mobile-first Turkish word-guessing game. Find the five-letter word in six tries.
Play the **Daily** word that everyone shares, or keep going in **Marathon** mode and see how many words you can find in a row.

**▶ Play in the browser:** https://word-flux.vercel.app
(Works on phones too: add it to your home screen and it runs offline.)

Designed and built by **Sezai Göçmen** as a recreation challenge and UX/UI case study. A hit word game was taken apart,
redesigned for Turkish players and rebuilt from scratch: flows and screens, visual system, onboarding, sound and a playable web build.

| Home | Game | First play | Marathon |
|---|---|---|---|
| ![Home screen](docs/karsilama.png) | ![Game board](docs/oyun.png) | ![Guided first play](docs/rehber.png) | ![Marathon streak](docs/maraton.png) |

The game text is in Turkish.

## The game

- **Core loop:** type a guess, read the feedback, narrow down the word. Green with a check mark means the right letter in the right place,
  yellow with an arrow means the letter is in the word but elsewhere, faded purple means it is not in the word.
- **Daily:** one word a day, the same for everyone, with a day streak and a share card.
- **Marathon:** unlimited words with a "in a row" streak and a personal record. The sound steps up with each word and every fifth word
  fires a fanfare and grows the flame. Words never repeat within a marathon and today's daily word is left out.
- **Category** is always shown. One **hint** per game reveals a letter, and a shared result marks hinted games with a bulb.

## UX decisions

- **Feedback does not rely on colour alone.** Every tile carries a symbol and a screen-reader label, and a high-contrast palette is one switch away.
- **Play to learn.** The first game starts with a ready-made guess. The player taps once, then four short steps explain each tile on their own board.
  The first game never counts towards stats.
- **No punishment for typos.** A word that is not in the dictionary shakes the row and keeps the guess.
- **Thumb-friendly keyboard.** Full Turkish Q layout, delete where phones put it, and a separate full-width submit button so delete and submit never sit side by side.
- **Honest hints, no fake urgency.** The hint says what it costs before it is used, and the only timer is the real time until tomorrow's word.
- **Feel:** tile flips, a winning wave, falling confetti, rising sparks, haptics, generated sound effects and menu music, and a working "reduce motion" setting.

## Tech

- Plain JavaScript ES modules, HTML and CSS. **No framework, no build step, no runtime dependencies.**
- All sounds and music are generated in code with the Web Audio API, so there are no audio files.
- Saves progress locally and is an installable **PWA** (network-first service worker, offline after the first visit).

```
index.html, sw.js, manifest.webmanifest
css/oyun.css       all styles
js/main.js         screens and game flow
js/kural.js        rules: evaluation, Turkish letters, daily word
js/kayit.js        save and stats
js/kelimeler.js    word lists
js/ses.js          sound effects and music
img/, ikon/        logo and app icons
araclar/           tools: dev server, screenshots
test/              automated tests
```

## Run locally

Requires [Node.js](https://nodejs.org) 18+.

```
node araclar/sunucu.mjs 5173
```

Then open http://localhost:5173.

## Tests

```
npm install
node test/kural-test.mjs      # rules and word lists: 13 checks
node test/akis-test.mjs       # plays the game in headless Chrome with real taps: 26 checks
node test/gosterim-test.mjs   # sound and animation scenarios
node test/pwa-test.mjs        # installs, goes offline and reloads
```

The browser tests need Google Chrome installed (set `CHROME` if it is not in the default place) and write screenshots to `test/cikti/`.

## Glossary (Turkish file and code names)

| Turkish | English | | Turkish | English |
|---|---|---|---|---|
| kural | rule | | kelime | word |
| kayıt | save | | tahmin | guess |
| ses | sound | | ipucu | hint |
| araçlar | tools | | günlük | daily |
| karşılama | home | | maraton | marathon |
| rehber | guided first play | | seri, üst üste | streak, in a row |

## Credits

- Word lists are derived from the [Zemberek-NLP](https://github.com/ahmetaa/zemberek-nlp) dictionary, Apache License 2.0. See [NOTICE](NOTICE).
- Fonts: Baloo 2 and Nunito, SIL Open Font License 1.1.
- Inspired by Wordle, created by Josh Wardle and now owned by The New York Times. Word Flux is not affiliated with them.

## License

© 2026 Sezai Göçmen. **All rights reserved.**
The code is published for viewing as part of a portfolio. Copying, modifying or redistributing it, or the game's logo and design,
is not permitted without written permission. The word data stays under its own Apache 2.0 license. See [LICENSE](LICENSE).
