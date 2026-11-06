# Design

Two sets of references. Both were built in Claude's design canvas.

- `reference/wireframes-*`: low-fidelity screens and notes for Today, Deck, Read, Recall, Urge, Done.
- `reference/ui-design-*`: high-fidelity screens for Today (light and dark), Deck, Urge, Done and the token sheet.
- `reference/*canvas.json`: the canvas layout and design notes.

The `.dc.html` files are markup with inline styles. They depend on the canvas runtime (`support.js`), so they won't render on their own in a browser. Read them for exact sizes, colours and spacing. Better: export PNGs from the canvases and put them in this folder, then Claude Code can look at the images.

Colour, type, spacing and motion live in `ui/tokens.ts`. If a mock and the tokens disagree, the tokens win. The one known difference: no error colour is chosen yet.

Key specs: quote hero 30/38 Newsreader, reader body 18/29 (user range 15 to 26), UI 16/24 Inter, quote card radius 28, buttons and rows radius 16, pill 24, touch targets at least 48 dp (main buttons 56), micro motion 100 to 150 ms, component motion 250 to 350 ms, breathing 4 s in and 6 s out.
