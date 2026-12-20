# my little garden

A hundred flowers, each one grown out of the same sentence: *I love you*, in
200 languages. One WebGL scene, no build step, no framework, no images.

**Live:** https://mikymiky1.github.io/my-little-garden/

## What it is

Every flower is made of cards. A card is a flat rectangle carrying one
rasterised sentence, and all of them in a flower share one texture atlas, so a
flower of thirteen thousand cards is a single draw call. The shape of the
flower is the arrangement of the cards, not a mesh: petals are surfaces filled
with cards, stems are curves with cards rolled around them, seeds are loose
marks.

A hundred flowers share that one material and still read as different flowers,
because what changes is the geometry: a spiral of seeds and a ring of rays, a
cup of six petals, a spire of whorls, a hundred filaments, a clock of seeds, a
barrel of spines with a crown on top.

Twenty-three of them are hand-built, one module each, in `src/flowers/`. The
other seventy-seven are grown from data in `src/species/catalog.js` by twenty
archetype builders. The garden, the deck and the renderer treat both kinds the
same way.

## The catalog

**77 species · 20 structural archetypes · at most 5 per archetype, at least 3**

An archetype is a structural system: its own petal or bract anatomy, its own
centre or inflorescence construction, its own stem and leaf habit, its own
bloom habit. Colour, scale and rotation are variation axes and never count as
an archetype. Two species in the same archetype must differ in a way you can
name without mentioning colour, which is what `structuralSignature` in
`src/species/catalog.js` encodes and what the tests check.

| # | Archetype | Species |
|---|---|---|
| A1 | Composite disc + ray florets | 5 |
| A2 | Spherical filament puff | 4 |
| A3 | Pendant fused trumpet | 4 |
| A4 | Orchid: lip + column | 4 |
| A5 | Iris: three falls + three standards | 3 |
| A6 | Papery crinkled cup | 4 |
| A7 | Vertical spike of small blooms | 5 |
| A8 | Pendant bells | 4 |
| A9 | Umbel of tiny florets | 5 |
| A10 | Stamen boss, no petals | 3 |
| A11 | Globe of overlapping bracts | 4 |
| A12 | Spadix + spathe | 3 |
| A13 | Capitulum of tubular florets only | 3 |
| A14 | Vertical column of bracts with florets | 4 |
| A15 | Succulent rosette + scape | 4 |
| A16 | Leafless scape of tepals in two whorls | 4 |
| A17 | Pompom of imbricate petals | 4 |
| A18 | Star of wide tepals | 4 |
| A19 | Verticillaster tiers | 3 |
| A20 | Pappus seed clock | 3 |

The full table, species by species, with each one's structural system, its
difference from its neighbours, its bloom habit and its family, is in
[docs/taxonomy.md](docs/taxonomy.md).

A species is a data entry, not a module:

```js
{
  id: 'pasque-flower', name: 'Pasque Flower', arch: 'A10', palette: 'violet',
  bloom: 'single', stage: 'open', scale: [0.5, 0.7], height: 0.4,
  petal: { shape: 'none', count: [0, 0], layers: 0, curl: 0, twist: 0 },
  centre: { type: 'stamens', size: 0.16 },
  stem: { form: 'erect', leaves: 3, leaf: 'needle' },
  s: { bossForm: 'feathery', collar: 5, bossHeight: 0.2, bossScale: 1.6 },
}
```

## How a flower opens

Every card carries a start and a span, so the same flower can perform many
different ways by rewriting those two numbers alone. A **performance** is a
choreography over the cards: a rank that says which card opens first.

Nine ranks come out of the geometry the flower was already built with, its
radius, its height, its angle round the axis and the order it was made in, and
each one reads forwards or backwards, so there are eighteen orders. Each order
is paced three ways (rushed, steady, held) and spread over three widths of the
timeline, and the two orders the flowers were authored with are kept as they
are. The pool that comes out holds **159 performances**, and it is checked
rather than assumed: `distinct` in `src/core/bloom.js` throws away any
performance that opens a stand-in flower the way one already in the pool does,
so the site never carries two animations a person cannot tell apart.

Nothing is picked by hand and nothing is picked by the visitor. A visit deals
every flower its own performance from the pool, so no two species repeat one,
and the next visit deals a different set. The same visit keeps its
performances, so a replay or a step back stays the same performance.
`?bloom=12` starts the page on that performance of the pool, and the button in
the transport row walks through them. The link control puts the performance
into the address as a pool index, so a shared link lands on the same one in
someone else's browser.

## The words

There is one pool of phrases, and every card samples it. That is the whole
model: cards do not carry text of their own.

The pool is **200 languages**, every flower carries all of them, and the
hand-built flowers are no exception. The first 136 were already in the list;
the rest come from Omniglot's table of "I love you" in many languages, one
phrase per language with its native script kept, and nothing machine
translated. Two languages in the same script are both kept on purpose: he
wants every language he can reach, not one per alphabet.

The **words** panel edits the pool, and the change is live: type a line, and
every card pointing at that phrase redraws. It takes **one sentence**, because
only one thing is the thing that changes, and that sentence is what every card
in the flower carries.

The panel also takes a **dedication**, one free line ("from me to you"). It is
not put on the cards: it shows as its own line under the flower's quote, so a
flower can be sent to someone without turning the garden into a different
object.

Under those two, the caption carries a third line while the camera is close
enough to read a card: that card's sentence, in whichever of the two hundred
languages it carries. The flower's quote never changes and is never replaced.

The pool can arrive in the link:

```
?words=the%20garden%20remembers&dedication=from%20Miky%20to%20you
?panel=words      open the editor on load, ready to type
```


### Text at the edge of a cell

A cell is 384px wide. A phrase is drawn at the size that fills the cell, and it
shrinks to fit down to a floor of **24px**, which is 1/16 of the cell width.
Below that floor it stops shrinking and is clipped with an ellipsis, so no
phrase can spill outside its card however long it is. 24px is the floor because
it is the smallest size at which a whole cell is still legible on a 390px
screen when the camera is close enough to read it; anything smaller turns into
texture rather than words.

That texture has one failure mode worth naming. A card small enough to be
sampled from the mip chain shows its cell's mean ink, and a cell inked heavily
enough fills the whole quad: the card stops being a sentence and becomes a flat
plate of its own colour in the middle of a petal. A card in that state is not
drawn. The atlas measures each cell's mean ink as it is built, and the vertex
shader drops a card whose cell is inked more than twice as heavily as an average
one while the card is under 12px tall on screen. The gap it leaves is the size
of a card, and the rest of the petal reads as texture around it; drawing it
would leave a grey slab instead.

## Kept on the device, or not at all

Words are stored in `localStorage` under one key, on that device and in that
browser. Every read and every write is wrapped, and a failure is swallowed: in
a private window, or with storage disabled, the words live in memory for the
session and are simply gone on reload. There is no save indicator and no error
message, because there is nothing the visitor could do about it and nothing was
lost that they typed a second ago. Nothing else about the visit is stored
except the per-visit bloom nonce in `sessionStorage`, which is also wrapped.

## Controls

- drag to orbit, scroll or pinch to zoom
- `←` / `→` or a sideways flick to move between flowers, `space` to pause
- `,` and `.` step the performance back and forward by a second, `[` and `]`
  change the speed from 0.25× to 3×
- `b` walks to the next performance, `w` opens the words panel, `esc` closes a panel
- `r` replays, `g` opens the garden, `#sunflower` in the URL picks a flower,
  `?t=12` jumps to that second, `?bloom=12` plays that performance, `?freeze` holds the frame

## Screen sizes

The phone is the first screen this is designed for, at 390px wide, and the
layout is checked there at every step. It is also checked at 430px and at
1280px wide. Tablet widths are not yet checked.

Two things change at phone width rather than merely getting smaller: the bloom
button shows which bloom of how many (`3/7`) instead of its name, and the
transport row tightens its gaps so all of it stays on one line.

A flower is judged as a silhouette first: if you cannot name it without the
colour, it is not finished. That standard is why the camera margin is tight
(1.18× the flower's own half-extent): a wide flower on a narrow screen fills
the width, and any more margin turns it into a smudge in the middle.

A species may also ask for its own elevation, with `view: { pitch: 58 }` in the
catalog. A succulent rosette is the case that needs it: from the side it is a
smear of leaves, from above it is a spiral. The framing measures the subject in
the camera's own frame rather than in world height, so a top-down plant is
framed by its width; the measurement can only pull the camera back, never in,
so a pitched species does not zoom in on a flat subject.

## Cost

About 276,000 cards across the seventy-seven catalog species, between roughly
500 and 14,000 in a single flower. `tests/smoke.html` prints the exact count
for every species. Every flower is one draw call and one atlas. Quality steps down on a slow frame by lowering the pixel ratio, and
the cards coarsen with it.

## Layout

```
index.html              the page, its meta tags and the import map
styles/base.css         tokens, reset, type
styles/garden.css       the hud, the deck, the panels, the breakpoints
src/main.js             boot: engine, hud, garden, keyboard, routing
src/core/engine.js      renderer, camera, controls, bloom pass, framing
src/core/cards.js       the atlas, the text cells, the instanced field
src/core/shapes.js      petals, cups, surfaces, stems as cards
src/core/bloom.js       the seven bloom variants
src/core/gallery.js     the deck: selection, timing, transport, words
src/core/hud.js         the page furniture and the two panels
src/core/phrases.js     the sentence pool
src/flowers/            the twenty-three hand-built flowers
src/species/catalog.js  the seventy-seven species as data
src/species/archetypes-a.js, -b.js   the twenty structural builders
src/species/parts.js    petals, centres, stems, leaves
docs/taxonomy.md        every species, its system and its neighbours
tests/                  the checks below
```

## Tests

```sh
node --test tests/catalog.test.mjs     # 14 checks: ids, archetypes, palettes,
                                       # signatures, distinctness, seeds
```

The rest need a browser, because three.js cannot be imported in node. Serve the
folder and open:

- `tests/smoke.html` builds all seventy-seven, asserts every one builds, every
  silhouette is unique and every build is reproducible from its seed, then
  prints the card counts
- `tests/atlas.html` renders text cells at their extremes: a short line at full
  size, a long line shrunk to the floor, a longer line clipped with an ellipsis
- `tests/a11y.html` opens and closes both panels and asserts where focus lands,
  that a closed panel is `inert` and `aria-hidden`, and that nothing focused is
  left inside it
- `tests/debug.html?id=<species>&pitch=&yaw=&zoom=` one species, one fixed
  camera, with the numbers the framing depends on

```sh
python3 -m http.server 8811     # then open http://127.0.0.1:8811/
```

## What it is not

No accounts, no server, no analytics, no fonts to download, no images. Nothing
leaves the page: the words you type stay in that browser. It is a garden you
can send to one person, which is the whole point.
