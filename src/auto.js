// Сборка для тега script: читает настройки из data-атрибутов и запускается сама.
import { createSnow, defaults } from './index.js';

var tag = document.currentScript, options = {};
Object.keys(defaults).forEach(function (key) {
  var v = tag && tag.dataset[key];                 // data-max-height -> maxHeight
  if (v === undefined) return;
  if (key === 'season') options[key] = v.split(',').map(function (s) { return s.trim(); });
  else if (typeof defaults[key] === 'boolean') options[key] = v !== 'false';
  else if (typeof defaults[key] === 'number') { if (v !== '' && isFinite(v)) options[key] = +v; }
  else options[key] = v;
});

window.Snowdrifts = { create: createSnow, defaults: defaults, snow: null };
if (!tag || tag.dataset.auto !== 'false') window.Snowdrifts.snow = createSnow(options);
