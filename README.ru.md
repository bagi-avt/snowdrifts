# snowdrifts

Снег идёт на странице, копится на случайных элементах, и его можно смахнуть курсором или пальцем. Без зависимостей.

## Одна строка в HTML

```html
<script src="https://cdn.jsdelivr.net/npm/snowdrifts@1" defer></script>
```

Настройки задаются data-атрибутами:

```html
<script src="https://cdn.jsdelivr.net/npm/snowdrifts@1" defer
        data-chance="0.7" data-max-height="24" data-season="12-01,01-14"></script>
```

Запущенный эффект доступен как `Snowdrifts.snow`.

## npm

```sh
npm install snowdrifts
```

```js
import { createSnow } from 'snowdrifts';

const snow = createSnow({ chance: 0.7 });

snow.reroll(); // намести заново в других местах
snow.stop();   // убрать всё со страницы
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

При серверном рендеринге импорт и вызов безопасны: там ничего не происходит.

## Выбор элементов

```html
<div data-snow>сугроб будет всегда</div>
<div data-no-snow>никогда, включая вложенные элементы</div>
```

## Настройки

| Параметр | По умолчанию | Что делает |
|---|---|---|
| `selector` | `null` | CSS-селектор элементов для сугробов; `null` ищет сам |
| `chance` | `0.5` | Вероятность сугроба на элементе, от 0 до 1 |
| `maxDrifts` | `40` | Максимум сугробов на странице |
| `maxHeight` | `32` | Предельная высота сугроба, px |
| `growTime` | `25` | За сколько секунд вырастает сугроб |
| `flakes` | `90` | Снежинок на экране 1440×900, пересчитывается под реальный |
| `wind` | `14` | Сила ветра, px/с |
| `flakeColor` | `null` | Цвет снежинок; `null` подбирает под фон |
| `swipe` | `true` | Смахивание курсором или пальцем |
| `brush` | `13` | Радиус смахивания, px |
| `shake` | `true` | От клика снег осыпается |
| `floor` | `true` | Сугроб внизу экрана |
| `season` | `null` | `['12-01', '01-14']` показывает снег только в эти даты |
| `zIndex` | `9990` | Порядок слоя |

## Полезно знать

- Снег не перехватывает клики.
- Если в системе включено уменьшение движения, сугробы неподвижны, а снежинки не падают.
- На элементы, добавленные позже, снег тоже ложится.
- Если политика CSP запрещает CDN, положите файл `dist/snowdrifts.min.js` к себе на сайт.

## Лицензия

MIT
