# my little garden

Twenty-three flowers, each one grown out of the same sentence: *I love you*, in
136 languages. One WebGL scene, no build step, no framework, no images.

**Live:** https://mikymiky1.github.io/my-little-garden/

## What it is

Every flower is made of cards. A card is a flat rectangle carrying one
rasterised sentence, and all of them in a flower share one texture atlas, so a
flower of eighty thousand cards is a single draw call. The shape of the flower
is the arrangement of the cards, not a mesh: petals are surfaces filled with
cards, stems are curves with cards rolled around them, seeds are loose marks.

Twenty-three designs share that one material and still read as different
flowers, because what changes is the geometry: a spiral of seeds and a ring of
rays, a cup of six petals, a spire of whorls, a hundred filaments, a clock of
seeds, a barrel of spines with a crown on top.

## The flowers

Rose · Open Rose · Spider Lily · Sunflower · Cherry Blossom · Tulip · Iris ·
Dandelion · Water Lily · Orchid · Lavender · Poppy · Bird of Paradise ·
Moonflower · Protea · Wisteria · Hibiscus · Passionflower · Anemone ·
Bluebell · Cactus Flower · Glass Flower · Ember

## Controls

- drag to orbit, scroll or pinch to zoom
- arrow keys or a sideways flick to move between flowers, space to pause, `r` to replay, `g` for the garden
- `#sunflower` in the URL picks a flower; `?t=12` jumps to that second, `?freeze` holds the frame

## Layout

```
index.html              the page, its meta tags and the import map
styles/base.css         tokens, reset, type
styles/garden.css       the hud, the deck, the garden panel
src/main.js             boot: engine, hud, garden, keyboard, routing
src/core/engine.js      renderer, camera, orbit, bloom, framing
src/core/cards.js       the atlas, the card builder, the instanced mesh, the detail layer
src/core/shapes.js      the shape vocabulary: sheet, rope, dots, blade
src/core/flower.js      defineFlower: the defaults every flower shares
src/core/gallery.js     which flower is planted, its timeline, the swap
src/core/hud.js         the page furniture
src/core/phrases.js     the sentence in 136 languages
src/core/math.js        vectors, quaternions, the seeded rng, spirals
src/core/color.js       ramps and nudges
src/flowers/index.js    the registry: one line per flower
src/flowers/<id>.js     one flower each
```

## Adding a flower

Copy `src/flowers/_template.js` to `src/flowers/dahlia.js`, change what is in
it, and add one line to `src/flowers/index.js`. Nothing in the renderer, the
page or the shaders changes.

A flower declares a name, a line under the name, the line it closes on, the
phrases it is made of, and a `sculpt(s)` step. `s` is the shape vocabulary:

| call | what it makes |
| --- | --- |
| `s.sheet({ surface, size, color })` | fills a parametric surface with cards; the normal is worked out from the surface if you don't give one |
| `s.rope({ curve, size, color })` | lays cards along a curve and rolls them around it |
| `s.dots({ count, at, size, color, mark })` | loose marks: seeds, spores, embers |
| `s.blade({ at, dir, length, width, color })` | a leaf |

`size` is the width of one card in world units. The number of cards is derived
from the surface, so a flower never counts them itself.

## Notes on the rendering

- Cards are drawn with `alphaTest` rather than blending: no sorting, crisp
  glyphs, and the whole flower is one instanced draw.
- When the camera comes close, the nearest cards are swapped for individually
  rendered high resolution sentences, so a petal becomes readable text as you
  zoom in. The pool is fixed, so the cost does not grow with the zoom.
- A phone gets slightly larger, fewer cards, one quality step down if it is
  struggling, and no orbit damping. Reduced motion starts the flower at its
  last stage instead of growing it.
- Framing is computed from the flower's own bounding box, so no flower has to
  declare how big it is.

## Running it

Any static server. `python3 -m http.server` in the project root is enough; the
page loads three.js from a CDN through an import map, so there is nothing to
install and nothing to build.
