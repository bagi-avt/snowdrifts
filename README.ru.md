<h1 align="center">❄️ snowdrifts</h1>

<p align="center">Снег идёт на странице, копится на случайных элементах,<br>и его можно смахнуть курсором или пальцем.</p>

<p align="center">
  <a href="https://www.npmjs.com/package/snowdrifts"><img src="https://img.shields.io/npm/v/snowdrifts?color=2b5a56" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/snowdrifts"><img src="https://img.shields.io/npm/dm/snowdrifts?color=2b5a56" alt="npm downloads"></a>
  <a href="https://github.com/bagi-avt/snowdrifts/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/snowdrifts?color=2b5a56" alt="license"></a>
</p>

<p align="center">
  <a href="https://bagi-avt.github.io/snowdrifts/demo/">Демо</a> ·
  <a href="https://github.com/bagi-avt/snowdrifts">GitHub</a> ·
  <a href="https://github.com/bagi-avt/snowdrifts/blob/main/demo/index.html">Код примера</a> ·
  <a href="https://github.com/bagi-avt/snowdrifts/issues">Вопросы и баги</a> ·
  <a href="https://github.com/bagi-avt/snowdrifts/blob/main/README.md">English</a>
</p>

<p align="center">
  <a href="https://bagi-avt.github.io/snowdrifts/demo/"><img src="https://raw.githubusercontent.com/bagi-avt/snowdrifts/main/assets/preview.gif" alt="Снег копится на карточках и кнопках, затем курсор его смахивает" width="800"></a>
</p>

- **Сам находит место.** Сугробы растут на карточках, кнопках и картинках, при каждой загрузке в новых местах.
- **Живой.** Снег можно смахнуть, стряхнуть кликом или сбить, потрясая телефон или окно браузера.
- **Не мешает.** Не перехватывает клики, учитывает уменьшение движения, безопасен при серверном рендеринге.
- **Маленький.** Без зависимостей, около 7 КБ в gzip, типы TypeScript в комплекте.

## Быстрый старт

Одна строка в HTML, без сборки:

```html
<script src="https://cdn.jsdelivr.net/npm/snowdrifts@1" defer></script>
```

Настройки задаются data-атрибутами:

```html
<script src="https://cdn.jsdelivr.net/npm/snowdrifts@1" defer
        data-chance="0.7" data-max-height="24" data-season="12-01,01-14"></script>
```

Запущенный эффект доступен как `Snowdrifts.snow`.

## Установка из npm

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

### TypeScript

```ts
import { createSnow, type Snow, type SnowOptions } from 'snowdrifts';

const options: SnowOptions = { season: ['12-01', '01-14'] };
const snow: Snow = createSnow(options);
```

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
| `jolt` | `true` | Снег слетает, если потрясти телефон или окно браузера |
| `floor` | `true` | Сугроб внизу экрана |
| `season` | `null` | `['12-01', '01-14']` показывает снег только в эти даты |
| `zIndex` | `9990` | Порядок слоя |

## Полезно знать

- Снег не перехватывает клики.
- Снег сам ложится только там, где верхний край элемента явно отличается по цвету от фона над ним. Одной тени мало. Картинки с чужого домена без CORS и блоки с фоновой картинкой проверить нельзя, поэтому снега на них нет; `data-snow` и `selector` эту проверку отключают.
- Если в системе включено уменьшение движения, сугробы неподвижны, а снежинки не падают.
- На элементы, добавленные позже, снег тоже ложится.
- Тряска телефона работает только по HTTPS. На iPhone браузер спросит доступ к датчикам движения при первом касании; без него снег слетает только от клика и смахивания.
- Если политика CSP запрещает CDN, скачайте [snowdrifts.min.js](https://cdn.jsdelivr.net/npm/snowdrifts@1/dist/snowdrifts.min.js) и положите к себе на сайт.

## Ссылки

- [Демо](https://bagi-avt.github.io/snowdrifts/demo/) и его [исходный код](https://github.com/bagi-avt/snowdrifts/blob/main/demo/index.html)
- [Исходный код на GitHub](https://github.com/bagi-avt/snowdrifts)
- [Сообщить о баге или предложить идею](https://github.com/bagi-avt/snowdrifts/issues)

## Лицензия

[MIT](https://github.com/bagi-avt/snowdrifts/blob/main/LICENSE)
