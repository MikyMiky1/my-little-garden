# my little garden

One flower so far, and room for six or seven more.

Each flower is a small performance: a thousand-odd flat text cards, every one a copy of
"I love you" in one of 130-odd languages, scattered across a surface that is generated
in code rather than modelled. One number, going from 0 to 1, drives the whole thing —
the bud gathering, the stem growing, the petals opening, the line at the end.

Live: https://mikymiky1.github.io/my-little-garden/

## Run it

No build step, no bundler, no npm. It is a static page that loads three.js from a CDN
through an import map. Any static server works:

```
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Opening `index.html` straight off disk will not work,
because ES modules need a real origin.

## How it is put together

```
index.html            the page, the import map, the HUD
styles.css            everything you see that is not WebGL
src/garden.js         the timeline, the counters, the switcher
src/engine.js         renderer, camera, orbit, bloom. Knows nothing about flowers
src/cards.js          text atlas, the instanced card mesh, its shader, sheet maths
src/flowers/index.js  the registry: one line per flower
src/flowers/rose.js   flower one
src/flowers/_template.js  a working starting point for the next one
```

### One draw call

Every card in the scene is an instance of the same 1x1 plane, and all of them are drawn
by a single `InstancedMesh`-style buffer geometry. The phrases are not 130 separate
textures: they are rasterised once into one canvas atlas, and each card carries the UV
rectangle of its own cell. So 12,000 cards cost one draw call and one texture.

### The animation is in the vertex shader

Nothing moves on the CPU. Each card carries where it starts (the bud), where it ends, its
two orientations, its colour, its size, and the window of progress it moves in. The only
thing that changes per frame is a uniform. That is why the frame time does not care how
many cards there are.

### Cards are not sorted

The shader discards anything below an alpha threshold instead of blending, so cards write
depth and occlude each other properly without any sorting pass. The glow is a bloom pass
over the whole frame, not per-card blending.

## Planting a new flower

1. Copy `src/flowers/_template.js` to `src/flowers/dahlia.js`.
2. Change `id`, `name`, `subtitle`, `quote`, the `phrases`, and the shape inside `build()`.
3. Add one line to `src/flowers/index.js`:

```js
dahlia: { name: 'Dahlia', load: () => import('./dahlia.js') },
```

That is it. The switcher, the timeline, the counters and the URL hash (`#dahlia`) all
follow from the registry.

### What `build()` has to return

Call `b.add({...})` once per card, then `return b.pack()`. A card needs:

| field | meaning |
| --- | --- |
| `p`, `q` | where it ends up, and its orientation, as `[x,y,z]` and `[x,y,z,w]` |
| `sp`, `sq` | where it comes from (the bud) and its orientation there |
| `s` | card width in world units — height follows automatically at 4:1 |
| `c` | a `THREE.Color` |
| `start` | the progress point (0..1) where this card starts moving |
| `span` | how much progress that move takes |
| `seed` | 0..1, used for shimmer and arrival stagger |
| `arc` | how far it lifts on the way |
| `mode` | `0` arrives with the bud, `1` grows in place (stem, leaves) |
| `phrase` | index into `phrases` |

`quatFromBasis(x, y, z)` and `randomQuat(rnd)` are in `src/cards.js` and are usually all
you need for `q`.

### Shape generators

`rose.js` shows the useful pattern: write the surface as a function of two parameters
`(s, t)`, then sample a jittered grid over it. Each sample becomes a card, and the card's
orientation comes from the surface's own tangents — which is why the cards follow the
curve instead of standing up out of it. Any surface you can write as `f(s, t)` works:
a trumpet, a bell, a spiral of phyllotaxis, a torus.

## Notes

- Phrases are rasterised with the browser's own text layout, so Arabic, Devanagari, Thai
  and every other script shape correctly. An MSDF atlas would look sharper at extreme
  zoom but would break the ligatures.
- The bottleneck is fill rate from overlapping transparent-ish quads, not vertex count.
  If a flower gets heavy on a phone, lower the card count before anything else.
- `sw.js` is deliberately absent: there is no service worker to get stuck on a stale copy.
