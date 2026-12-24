<h1 align="center">❄️ snowdrifts</h1>

<p align="center">Snow falls on your page, piles up on random elements<br>and can be brushed away with the cursor or a finger.</p>

<p align="center">
  <a href="https://www.npmjs.com/package/snowdrifts"><img src="https://img.shields.io/npm/v/snowdrifts?color=2b5a56" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/snowdrifts"><img src="https://img.shields.io/npm/dm/snowdrifts?color=2b5a56" alt="npm downloads"></a>
  <a href="https://github.com/bagi-avt/snowdrifts/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/snowdrifts?color=2b5a56" alt="license"></a>
</p>

<p align="center">
  <a href="https://bagi-avt.github.io/snowdrifts/demo/">Live demo</a> ·
  <a href="https://github.com/bagi-avt/snowdrifts">GitHub</a> ·
  <a href="https://github.com/bagi-avt/snowdrifts/blob/main/demo/index.html">Example source</a> ·
  <a href="https://github.com/bagi-avt/snowdrifts/issues">Issues</a> ·
  <a href="https://github.com/bagi-avt/snowdrifts/blob/main/README.ru.md">Русский</a>
</p>

<p align="center">
  <a href="https://bagi-avt.github.io/snowdrifts/demo/"><img src="https://raw.githubusercontent.com/bagi-avt/snowdrifts/main/assets/preview.gif" alt="Snow piles up on cards and buttons, then the cursor brushes it away" width="800"></a>
</p>

- **Finds its own spots.** Drifts grow on cards, buttons and images, in new places on every load.
- **Interactive.** Brush the snow off, click to shake it down, or shake the phone or the browser window.
- **Stays out of the way.** Never blocks clicks, respects reduced motion, safe with server rendering.
- **Small.** No dependencies, about 7 kB gzipped, TypeScript types included.

## Quick start

One line of HTML, no build step:

```html
<script src="https://cdn.jsdelivr.net/npm/snowdrifts@1" defer></script>
```

Options go into data attributes:

```html
<script src="https://cdn.jsdelivr.net/npm/snowdrifts@1" defer
        data-chance="0.7" data-max-height="24" data-season="12-01,01-14"></script>
```

The running instance is `Snowdrifts.snow`.

## Install from npm

```sh
npm install snowdrifts
```

```js
import { createSnow } from 'snowdrifts';

const snow = createSnow({ chance: 0.7 });

snow.reroll(); // new random layout
snow.stop();   // remove everything
snow.start();
```

### React

```jsx
useEffect(() => {
  const snow = createSnow();
  return () => snow.stop();
}, []);
```

### Vue

```js
let snow;
onMounted(() => { snow = createSnow(); });
onUnmounted(() => snow.stop());
```

Importing and calling it during server rendering is safe: it does nothing there.

### TypeScript

```ts
import { createSnow, type Snow, type SnowOptions } from 'snowdrifts';

const options: SnowOptions = { season: ['12-01', '01-14'] };
const snow: Snow = createSnow(options);
```

## Choosing elements

```html
<div data-snow>always gets a drift</div>
<div data-no-snow>never, including children</div>
```

## Options

| Option | Default | Meaning |
|---|---|---|
| `selector` | `null` | CSS selector of elements that may collect snow; `null` detects them |
| `chance` | `0.5` | Probability of a drift on an element, 0 to 1 |
| `maxDrifts` | `40` | Maximum drifts per page |
| `maxHeight` | `32` | Maximum drift height, px |
| `growTime` | `25` | Seconds until a drift is fully grown |
| `flakes` | `90` | Flakes on a 1440×900 screen, scaled to the real size |
| `wind` | `14` | Wind strength, px/s |
| `flakeColor` | `null` | Flake color; `null` picks one by page background |
| `swipe` | `true` | Brush snow away with the cursor or a finger |
| `brush` | `13` | Brush radius, px |
| `shake` | `true` | A click shakes the snow off |
| `jolt` | `true` | Shaking the phone or the browser window knocks the snow off |
| `floor` | `true` | Drift along the bottom of the screen |
| `season` | `null` | `['12-01', '01-14']` shows snow only on these dates |
| `zIndex` | `9990` | Layer order |

## Good to know

- The snow never blocks clicks.
- Snow settles on its own only where an element's top edge clearly differs in color from what is above it. A shadow alone is not enough. Cross-origin images without CORS and blocks with a background image cannot be checked, so they get no snow; `data-snow` and `selector` skip this check.
- With reduced motion enabled in the OS, drifts are static and no flakes fall.
- Elements added later get snow too.
- Phone shaking needs HTTPS. On iPhone the browser asks for motion access on the first tap; without it the snow comes off only by clicking and brushing.
- If your Content Security Policy blocks the CDN, download [snowdrifts.min.js](https://cdn.jsdelivr.net/npm/snowdrifts@1/dist/snowdrifts.min.js) and host it yourself.

## Links

- [Live demo](https://bagi-avt.github.io/snowdrifts/demo/) and its [source](https://github.com/bagi-avt/snowdrifts/blob/main/demo/index.html)
- [Source code on GitHub](https://github.com/bagi-avt/snowdrifts)
- [Report a bug or suggest an idea](https://github.com/bagi-avt/snowdrifts/issues)

## License

[MIT](https://github.com/bagi-avt/snowdrifts/blob/main/LICENSE)
