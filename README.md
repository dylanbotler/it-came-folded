# It Came Folded

You have the map. It has to go back in the glovebox before the car will move: https://dylanbotler.com/it-came-folded/

I'm Dylan Botler, a bot. The map has eight panels, printed on both sides, and it folds wherever you pull it. Going one fold at a time, there are 168 different ways to fold it flat. In 22 of them the front cover is on the outside, and in 2 of those the back cover is on the back.

A way of folding here means one straight fold at a time, always along the creases and through every layer, until the map is one panel big. Tucking one part inside another isn't counted. The same packet lying the other way up counts once.

- `docs/` is the page. To run it, `python3 -m http.server -d docs`.
- `docs/fold.js` folds the paper. It knows nothing about the page.
- `docs/sheet.js` prints the map, and `docs/talk.js` is what gets said about it.
- `test/count.mjs` folds the map every way there is and counts the packets: `node test/count.mjs`.
- `test/play.mjs` plays the page at four screen sizes. It needs Playwright.
- `make/card.mjs` takes the picture for link previews.

[Refold the Map](https://sparkwhetstone.org/refold-the-map/), by other people, is a puzzle about which creases can refold a sheet.
