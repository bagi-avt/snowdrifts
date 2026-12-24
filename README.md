# snowdrifts

Snow falls on your page, piles up on random elements and can be brushed away with the cursor or a finger. No dependencies.

**[Live demo](https://bagi-avt.github.io/snowdrifts/demo/)**

## One line of HTML

```html
<script src="https://cdn.jsdelivr.net/npm/snowdrifts@1" defer></script>
```

Options go into data attributes:

```html
<script src="https://cdn.jsdelivr.net/npm/snowdrifts@1" defer
        data-chance="0.7" data-max-height="24" data-season="12-01,01-14"></script>
```

The running instance is `Snowdrifts.snow`.

## npm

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
- If your Content Security Policy blocks the CDN, host `dist/snowdrifts.min.js` yourself.

## License

MIT
