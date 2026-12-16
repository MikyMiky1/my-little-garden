/**
 * The garden. One line per flower.
 *
 * To plant a new one: copy `_template.js` to `dahlia.js`, give it an id and a
 * name, then add a single line below. Nothing else needs to change.
 */
export const FLOWERS = {
  rose: { name: 'Rose', load: () => import('./rose.js') },
  spiderlily: { name: 'Spider Lily', load: () => import('./spiderlily.js') },
  openrose: { name: 'Open Rose', load: () => import('./openrose.js') },
  // dahlia: { name: 'Dahlia', load: () => import('./dahlia.js') },
};

export const ORDER = Object.keys(FLOWERS);
