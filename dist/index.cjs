var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var index_exports = {};
__export(index_exports, {
  createSnow: () => createSnow,
  default: () => index_default,
  defaults: () => defaults
});
module.exports = __toCommonJS(index_exports);
/*! snowdrifts | MIT */
const defaults = {
  selector: null,
  // null = найти подходящие блоки автоматически, или '.card, .btn'
  chance: 0.5,
  // вероятность сугроба на элементе, 0..1
  maxDrifts: 40,
  // максимум сугробов на странице
  maxHeight: 32,
  // предельная высота сугроба, px
  growTime: 25,
  // за сколько секунд наметает сугроб
  flakes: 90,
  // снежинок на экране 1440x900 (на телефоне будет меньше)
  wind: 14,
  // сила ветра, px/с
  flakeColor: null,
  // null = подобрать под фон страницы
  shake: true,
  // при клике по элементу снег осыпается
  jolt: true,
  swipe: true,
  // снег можно смахивать курсором или пальцем
  brush: 13,
  // ширина «ладони» при смахивании, px
  floor: true,
  // сугроб вдоль нижнего края экрана
  zIndex: 9990,
  season: null
  // ['12-01', '01-14'] = только в эти даты (ММ-ДД), null = всегда
};
function createSnow(options) {
  var cfg = Object.assign({}, defaults, options);
  if (typeof window === "undefined" || typeof document === "undefined") {
    var noop = function() {
    };
    return { options: cfg, running: false, start: noop, stop: noop, reroll: noop };
  }
  var STEP = 5, PAD = 4, CONTRAST = 30, shades = {};
  var probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)"), waiting = false;
  var layer, sky, ctx, dpr, W, H, floor, hand = null, raf = 0, last = 0, clock = 0, checkAt = 0;
  var drifts = [], flakes = [], crumbs = [], seen = /* @__PURE__ */ new WeakSet();
  var observer, rescanTimer, color, tilt = null, joltAt = 0, sx, sy;
  var Motion = window.DeviceMotionEvent;
  function rnd(a, b) {
    return a + Math.random() * (b - a);
  }
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function inSeason() {
    if (!cfg.season) return true;
    var d = /* @__PURE__ */ new Date();
    var now = ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    var a = cfg.season[0], b = cfg.season[1];
    return a <= b ? now >= a && now <= b : now >= a || now <= b;
  }
  function opaque(c) {
    return c && c !== "transparent" && !/(,|\/)\s*0(\.0+)?\)$/.test(c);
  }
  function rgba(c) {
    if (!shades[c]) {
      probe.clearRect(0, 0, 1, 1);
      probe.fillStyle = "transparent";
      probe.fillStyle = c;
      probe.fillRect(0, 0, 1, 1);
      shades[c] = Array.prototype.slice.call(probe.getImageData(0, 0, 1, 1).data);
    }
    return shades[c];
  }
  function paint(colors, under) {
    if (!under.length) return colors.every(function(c) {
      return c[3] > 127;
    }) ? colors : [];
    var out = [];
    colors.forEach(function(c) {
      under.forEach(function(u) {
        var a = c[3] / 255;
        out.push([0, 1, 2].map(function(i) {
          return c[i] * a + u[i] * (1 - a);
        }).concat(255));
      });
    });
    return out.slice(0, 32);
  }
  function surface(cs, under) {
    var bg = cs.backgroundImage, base = paint([rgba(cs.backgroundColor)], under);
    if (bg === "none") return base;
    var stops = /url\(|image-set\(/.test(bg) ? null : bg.match(/(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)/g);
    return stops ? paint(stops.map(rgba), base) : [];
  }
  function picture(el) {
    var w = el.naturalWidth || el.videoWidth, h = el.naturalHeight || el.videoHeight, out = [];
    if (!w || !h) return out;
    var c = document.createElement("canvas").getContext("2d");
    try {
      c.drawImage(el, 0, 0, w, Math.max(1, h * 0.08), 0, 0, 8, 1);
      var px = c.getImageData(0, 0, 8, 1).data;
      for (var i = 0; i < 32; i += 4) out.push([px[i], px[i + 1], px[i + 2], px[i + 3]]);
    } catch (e) {
      return [];
    }
    return out;
  }
  function differs(own, under) {
    var far = 0;
    own.forEach(function(a) {
      under.forEach(function(b) {
        if (Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2) + Math.pow(a[2] - b[2], 2)) >= CONTRAST) far++;
      });
    });
    return own.length > 0 && far >= own.length * under.length * 0.75;
  }
  function isMedia(el) {
    return /^(IMG|VIDEO)$/.test(el.tagName);
  }
  function paintedBoxes(els) {
    var boxes = [];
    els.forEach(function(el) {
      var cs = getComputedStyle(el), media = isMedia(el);
      if (!media && cs.backgroundImage === "none" && !rgba(cs.backgroundColor)[3]) return;
      if (cs.visibility === "hidden" || cs.opacity === "0") return;
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      boxes.push({ el, r, cs, media, floating: isFixed(el) && (r.width < W || r.height < H) });
    });
    return boxes;
  }
  function backdrop(el, x, y, boxes) {
    var list = surface(
      getComputedStyle(document.body),
      surface(getComputedStyle(document.documentElement), [[255, 255, 255, 255]])
    );
    var fixed = isFixed(el);
    for (var i = 0; i < boxes.length && boxes[i].el !== el; i++) {
      var b = boxes[i];
      if (b.floating && !fixed || x < b.r.left || x > b.r.right || y < b.r.top || y > b.r.bottom) continue;
      list = b.media ? [] : surface(b.cs, list);
    }
    return list;
  }
  function hasVisibleTop(el, cs, r, boxes) {
    var border = parseFloat(cs.borderTopWidth) > 0;
    return [0.15, 0.5, 0.85].every(function(k) {
      var x = r.left + r.width * k, under = backdrop(el, x, r.top - 3, boxes);
      if (border && differs(paint([rgba(cs.borderTopColor)], under), under)) return true;
      var own = surface(cs, backdrop(el, x, r.top + 3, boxes));
      if (isMedia(el)) {
        var shot = picture(el);
        own = shot.length ? paint(shot, own) : [];
      }
      return differs(own, under);
    });
  }
  function suitable(el, forced, boxes) {
    if (el.closest("[data-no-snow]")) return false;
    var r = el.getBoundingClientRect();
    if (r.width < 48 || r.height < 18) return false;
    if (forced) return true;
    if (r.top + window.scrollY < 14) return false;
    if (el.closest("svg, table, pre, iframe") && el.tagName !== "TABLE") return false;
    if (el.matches("[type=checkbox], [type=radio], [type=range]")) return false;
    var cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "inline" && el.tagName !== "IMG") return false;
    return !!cfg.selector || hasVisibleTop(el, cs, r, boxes);
  }
  function isFixed(el) {
    for (; el && el !== document.documentElement; el = el.parentElement) {
      if (getComputedStyle(el).position === "fixed") return true;
    }
    return false;
  }
  function scan() {
    if (cfg.floor && !floor) {
      floor = document.createElement("div");
      floor.setAttribute("aria-hidden", "true");
      floor.style.cssText = "position:fixed;left:0;right:0;top:100%;height:200px;visibility:hidden;pointer-events:none";
      document.documentElement.appendChild(floor);
      drifts.push(makeDrift(floor));
    }
    drifts = drifts.filter(function(d) {
      if (d.el.isConnected) return true;
      d.cv.remove();
      return false;
    });
    var forced = [], pool = [];
    document.querySelectorAll("[data-snow]").forEach(function(el) {
      if (!seen.has(el) && suitable(el, true)) forced.push(el);
    });
    var els = Array.prototype.slice.call(document.body.querySelectorAll(cfg.selector || "*"), 0, 4e3);
    var boxes = cfg.selector ? [] : paintedBoxes(els);
    els.forEach(function(el) {
      if (seen.has(el) || el.hasAttribute("data-snow") || !suitable(el, false, boxes)) return;
      seen.add(el);
      if (Math.random() < cfg.chance) pool.push(el);
    });
    pool.sort(function() {
      return Math.random() - 0.5;
    });
    forced.concat(pool).forEach(function(el) {
      if (drifts.length >= cfg.maxDrifts) return;
      seen.add(el);
      var r = el.getBoundingClientRect();
      var clash = drifts.some(function(d) {
        if (d.el === floor) return false;
        var q = d.el.getBoundingClientRect();
        return Math.abs(q.top - r.top) < 12 && q.left < r.right && r.left < q.right;
      });
      if (!clash) drifts.push(makeDrift(el));
    });
  }
  function makeDrift(el) {
    var cv = document.createElement("canvas");
    var pinned = el === floor || isFixed(el);
    cv.style.cssText = "position:" + (pinned ? "fixed" : "absolute") + ";left:0;top:0;display:none;transition:opacity .15s;filter:drop-shadow(0 1px 1px rgba(40,70,110,.28))";
    layer.appendChild(cv);
    var d = { pinned, el, cv, c: cv.getContext("2d"), speed: rnd(0.7, 1.4), w: 0, delay: rnd(0, 3), shook: -9, amp: 0 };
    shape(d);
    return d;
  }
  function bump(x, c, s) {
    return Math.exp(-(x - c) * (x - c) / (2 * s * s));
  }
  function shape(d) {
    var r = d.el.getBoundingClientRect(), w = r.width;
    var cs = getComputedStyle(d.el), lim = Math.min(w / 2, r.height / 2);
    function radius(v2) {
      v2 = String(v2);
      return Math.min(lim, (parseFloat(v2) || 0) * (/%/.test(v2) ? w / 100 : 1));
    }
    d.w = w;
    d.eh = r.height;
    d.rl = radius(cs.borderTopLeftRadius);
    d.rr = radius(cs.borderTopRightRadius);
    var top = Math.min(cfg.maxHeight, 7 + r.height * 0.3) * rnd(0.55, 1);
    var kind = d.el === floor ? 0 : Math.random(), n = Math.ceil(w / STEP) + 1, i, f;
    var p1 = rnd(0, 6), p2 = rnd(0, 6), l1 = rnd(35, 70), l2 = rnd(12, 24);
    if (kind < 0.35) {
      f = function(x2) {
        return 0.62 + 0.26 * Math.sin(x2 / l1 + p1) + 0.1 * Math.sin(x2 / l2 + p2);
      };
    } else if (kind < 0.7) {
      var left = kind < 0.525, s = clamp(w * rnd(0.18, 0.4), 22, 190);
      f = function(x2) {
        return bump(left ? x2 : w - x2, s * 0.35, s);
      };
    } else {
      var hills = [], k = 1 + Math.floor(Math.random() * clamp(w / 110, 1, 5));
      for (i = 0; i < k; i++) hills.push([rnd(0.12, 0.88) * w, rnd(14, clamp(w * 0.16, 18, 80)), rnd(0.5, 1)]);
      f = function(x2) {
        return Math.max.apply(null, hills.map(function(q) {
          return q[2] * bump(x2, q[0], q[1]);
        }));
      };
    }
    d.goal = [];
    d.h = [];
    d.base = [];
    for (i = 0; i < n; i++) {
      var x = Math.min(i * STEP, w), e = Math.min(x, w - x);
      var v = top * f(x) * Math.sqrt(clamp(e / 16, 0, 1)) + (e > 3 ? rnd(-0.5, 0.5) : 0);
      d.goal.push(v < 1 ? 0 : v);
      d.h.push(0);
      d.base.push(corner(x, d.rl) + corner(w - x, d.rr));
    }
    d.sky = cfg.maxHeight + PAD + 4;
    d.hh = d.sky + Math.max(d.rl, d.rr) + 10;
    d.cv.width = Math.ceil((w + PAD * 2) * dpr);
    d.cv.height = Math.ceil(d.hh * dpr);
    d.cv.style.width = w + PAD * 2 + "px";
    d.cv.style.height = d.hh + "px";
    d.dirty = true;
    d.drawn = 0;
    if (calm.matches) {
      d.h = d.goal.slice();
    }
  }
  function corner(x, r) {
    if (r <= 0 || x >= r) return 0;
    return r - Math.sqrt(Math.max(0, r * r - (r - x) * (r - x)));
  }
  function grow(d, dt) {
    if (d.delay > 0) {
      d.delay -= dt;
      return;
    }
    for (var i = 0; i < d.h.length; i++) {
      if (d.h[i] < d.goal[i]) {
        d.h[i] = Math.min(d.goal[i], d.h[i] + d.goal[i] * dt * d.speed / cfg.growTime);
        d.dirty = true;
      }
    }
  }
  function draw(d) {
    var c = d.c, n = d.h.length, i, x, y, nx, ny;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, d.w + PAD * 2, d.hh);
    c.translate(PAD, d.sky);
    c.beginPath();
    for (var from = 0; from < n - 1; from++) {
      if (!(d.h[from] > 0.3 || d.h[from + 1] > 0.3)) continue;
      var to = from + 1;
      while (to < n - 1 && (d.h[to] > 0.3 || d.h[to + 1] > 0.3)) to++;
      c.moveTo(from * STEP, d.base[from] - d.h[from]);
      for (i = from; i < to; i++) {
        x = i * STEP;
        y = d.base[i] - d.h[i];
        nx = Math.min(x + STEP, d.w);
        ny = d.base[i + 1] - d.h[i + 1];
        c.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
      }
      for (i = to; i >= from; i--) {
        x = Math.min(i * STEP, d.w);
        c.lineTo(x, d.base[i] + Math.min(4, d.h[i] * 0.22) * (0.75 + 0.25 * Math.sin(i * 0.9)));
      }
      c.closePath();
      from = to;
    }
    var g = c.createLinearGradient(0, -cfg.maxHeight * 0.8, 0, 5);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.55, "#f4f9ff");
    g.addColorStop(1, "#c9def3");
    c.fillStyle = g;
    c.fill();
    d.dirty = false;
    d.drawn = clock;
  }
  function place(d, origin, check) {
    var r = d.el.getBoundingClientRect();
    d.r = r;
    d.near = r.width > 0 && r.bottom > -H && r.top < H * 2 && r.right > 0 && r.left < W;
    if (d.near !== d.on) {
      d.on = d.near;
      d.cv.style.display = d.near ? "block" : "none";
    }
    if (!d.near) return;
    if (Math.abs(r.width - d.w) > 1 || Math.abs(r.height - d.eh) > 8) {
      var full = d.h.some(function(v) {
        return v > 0;
      });
      shape(d);
      if (full) d.h = d.goal.slice();
    }
    if (d.pinned) origin = { left: 0, top: 0 };
    d.px = r.left - origin.left;
    d.py = r.top - origin.top;
    var k = Math.max(0, 1 - (clock - d.shook) / 0.5), wx = k ? Math.sin(clock * 60 + d.speed * 9) * d.amp * k : 0;
    var t = "translate(" + (d.px - PAD + wx).toFixed(1) + "px," + (d.py - d.sky).toFixed(1) + "px)";
    if (t !== d.t) {
      d.t = t;
      d.cv.style.transform = t;
    }
    if (check) {
      var o = covered(d) ? "0" : "1";
      if (o !== d.o) {
        d.o = o;
        d.cv.style.opacity = o;
      }
    }
    if (d.dirty && (clock - d.drawn > 0.12 || !d.drawn)) draw(d);
  }
  function clipped(d) {
    var x = d.r.left + d.w / 2, y = d.r.top, pos = getComputedStyle(d.el).position;
    for (var p = d.el.parentElement; p && p !== document.body && pos !== "fixed"; p = p.parentElement) {
      var cs = getComputedStyle(p);
      if (pos === "absolute" && cs.position === "static" && cs.transform === "none") continue;
      pos = cs.position;
      var q = p.getBoundingClientRect();
      if (cs.overflowY !== "visible" && (y < q.top - 1 || y >= q.bottom)) return true;
      if (cs.overflowX !== "visible" && (x < q.left || x > q.right)) return true;
    }
    return false;
  }
  function covered(d) {
    if (d.r.top < 5) return true;
    if (clipped(d)) return true;
    var x = clamp(d.r.left + d.w / 2, 1, W - 1), y = d.r.top + Math.min(6, d.r.height / 2), hit;
    if (y > 0 && y < H) {
      hit = document.elementFromPoint(x, y);
      if (hit && hit !== d.el && !d.el.contains(hit) && !hit.contains(d.el)) return true;
    }
    y = d.r.top - 8;
    if (y > 0 && y < H) {
      for (hit = document.elementFromPoint(x, y); hit && hit !== document.body; hit = hit.parentElement) {
        if (hit.contains(d.el)) return false;
        if (/fixed|sticky/.test(getComputedStyle(hit).position)) return true;
      }
    }
    return false;
  }
  function newFlake(anywhere) {
    var z = Math.random();
    return {
      x: rnd(-40, W + 40),
      y: anywhere ? rnd(-H, H) : rnd(-60, -5),
      r: 1 + z * 2.4,
      v: 24 + z * 46,
      a: 0.45 + z * 0.5,
      p: rnd(0, 6),
      s: rnd(0.5, 1.4),
      lands: Math.random() < 0.6
    };
  }
  function dot(x, y, r, a) {
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.2832);
    ctx.fill();
  }
  function snowfall(dt) {
    var i, j, f, d, wind = cfg.wind * (0.6 + 0.8 * Math.sin(clock * 0.13));
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = color;
    for (i = 0; i < flakes.length; i++) {
      f = flakes[i];
      f.y += f.v * dt;
      f.x += (wind * f.r / 2 + Math.sin(clock * f.s + f.p) * 12) * dt;
      var gone = f.y > H + 8 || f.x < -60 || f.x > W + 60;
      if (f.lands && !gone && f.y > 0) {
        for (j = 0; j < drifts.length; j++) {
          d = drifts[j];
          if (!d.near || d.o === "0" || f.x < d.r.left || f.x > d.r.right) continue;
          var k = clamp(Math.round((f.x - d.r.left) / STEP), 0, d.h.length - 1);
          var surf = d.r.top + d.base[k] - d.h[k];
          if (d.goal[k] > 0 && f.y >= surf && f.y < surf + 6) {
            if (d.h[k] < d.goal[k]) {
              for (var m = -2; m <= 2; m++) {
                if (d.goal[k + m]) d.h[k + m] = Math.min(d.goal[k + m], d.h[k + m] + 0.5 / (1 + Math.abs(m)));
              }
              d.dirty = true;
            }
            gone = true;
            break;
          }
        }
      }
      if (gone) flakes[i] = newFlake(false);
      else dot(f.x, f.y, f.r, f.a);
    }
    crumbs = crumbs.filter(function(c) {
      c.vy += 620 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.life -= dt;
      if (c.vy > 0 && settle(c)) return false;
      if (c.life > 0) dot(c.x, c.y, c.r, Math.min(1, c.life * 2));
      return c.life > 0 && c.y < H;
    });
    ctx.globalAlpha = 1;
  }
  function settle(c) {
    for (var j = 0; j < drifts.length; j++) {
      var d = drifts[j];
      if (d === c.from || !d.near || d.o === "0" || c.x < d.r.left || c.x > d.r.right) continue;
      var k = clamp(Math.round((c.x - d.r.left) / STEP), 0, d.h.length - 1);
      var surf = d.r.top + d.base[k] - d.h[k];
      if (d.goal[k] > 0 && c.y >= surf && c.y < surf + 14) {
        add(d, k, c.r * 0.35);
        return true;
      }
    }
    return false;
  }
  function add(d, k, v) {
    for (var m = -2; m <= 2; m++) {
      var i = k + m;
      if (!(d.goal[i] > 0)) continue;
      d.h[i] = Math.max(d.h[i], Math.min(cfg.maxHeight, d.h[i] + v / (1 + Math.abs(m))));
      d.goal[i] = Math.max(d.goal[i], d.h[i]);
    }
    d.dirty = true;
  }
  function crumb(d, x, y, vx, vy) {
    if (crumbs.length < 500) crumbs.push({ from: d, x, y, vx, vy, r: rnd(1, 3), life: rnd(1.2, 2.4) });
  }
  function sweep(x, y) {
    var now = performance.now(), old = hand;
    hand = { x, y, t: now };
    if (!cfg.swipe || calm.matches || !old || now - old.t > 150) return;
    var dx = x - old.x, dy = y - old.y, len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1) return;
    var t = Math.max(8, now - old.t) / 1e3, R = cfg.brush;
    var vx = clamp(dx / t, -700, 700), vy = clamp(dy / t, -500, 300), dir = dx < 0 ? -1 : 1;
    var steps = Math.ceil(len / 6);
    drifts.forEach(function(d) {
      if (!d.near || d.o === "0") return;
      for (var s = 1; s <= steps; s++) {
        var px = old.x + dx * s / steps, py = old.y + dy * s / steps;
        if (px < d.r.left - R || px > d.r.right + R || py > d.r.top + d.hh || py < d.r.top - d.sky - R) continue;
        var a = Math.max(0, Math.ceil((px - R - d.r.left) / STEP));
        var b = Math.min(d.h.length - 1, Math.floor((px + R - d.r.left) / STEP));
        for (var i = a; i <= b; i++) {
          if (d.h[i] < 0.8) continue;
          var cx = d.r.left + i * STEP, bottom = d.r.top + d.base[i];
          var reach = Math.sqrt(Math.max(0, R * R - (cx - px) * (cx - px)));
          if (py + reach < bottom - d.h[i] || py - reach > bottom + 3) continue;
          var left = Math.max(0, bottom - (py + reach));
          var cut = d.h[i] - left;
          if (cut <= 0) continue;
          d.h[i] = left;
          d.dirty = true;
          if (Math.abs(dx) > Math.abs(dy)) add(d, i + dir * (Math.ceil(R / STEP) + 2), cut * 0.12);
          for (var q = Math.random() * 1.2; q < cut / 7; q++) {
            crumb(
              d,
              cx + rnd(-3, 3),
              bottom - left - rnd(0, cut),
              vx * rnd(0.2, 0.6) + rnd(-40, 40),
              Math.min(0, vy * 0.4) - rnd(20, 150)
            );
          }
        }
      }
    });
  }
  function onMove(e) {
    if (e.pointerType !== "touch") sweep(e.clientX, e.clientY);
  }
  function onTouch(e) {
    sweep(e.touches[0].clientX, e.touches[0].clientY);
  }
  function drop(d) {
    for (var i = 0; i < d.h.length; i++) {
      for (var k = 0; k < 2 && d.h[i] > 2 && !calm.matches; k++) {
        crumb(d, d.r.left + i * STEP + rnd(-3, 3), d.r.top + d.base[i] - rnd(0, d.h[i]), rnd(-45, 45), rnd(-90, 10));
      }
      d.h[i] = 0;
    }
    d.delay = Math.max(d.delay, 2);
    draw(d);
  }
  function onClick(e) {
    if (!cfg.shake || calm.matches) return;
    drifts.forEach(function(d) {
      if (d.near && d.o !== "0" && (d.el === e.target || d.el.contains(e.target))) drop(d);
    });
  }
  function onScroll() {
    var origin = layer.getBoundingClientRect();
    drifts.forEach(function(d) {
      if (!d.near || d.py == null || d.el === floor) return;
      var r = d.el.getBoundingClientRect(), o = d.pinned ? { left: 0, top: 0 } : origin;
      if (Math.abs(r.left - o.left - d.px) + Math.abs(r.top - o.top - d.py) > 1) drop(d);
    });
  }
  function jolt(power, dir) {
    if (!cfg.jolt || calm.matches) return;
    drifts.forEach(function(d) {
      if (!d.near || d.o === "0") return;
      d.shook = clock;
      d.amp = 1.5 + 3 * power;
      for (var i = 0; i < d.h.length; i++) {
        var cut = d.h[i] * (0.2 + 0.5 * power);
        if (cut < 0.5) continue;
        d.h[i] -= cut;
        for (var q = Math.random(); q < cut / 7; q++) {
          crumb(
            d,
            d.r.left + i * STEP + rnd(-3, 3),
            d.r.top + d.base[i] - d.h[i] - rnd(0, cut),
            dir * rnd(40, 260) * power + rnd(-30, 30),
            -rnd(40, 220) * power
          );
        }
      }
      d.delay = Math.max(d.delay, 1.5);
      d.dirty = true;
    });
  }
  function swing(a, pos) {
    var dp = pos - a.pos;
    a.pos = pos;
    if (clock - a.t > 0.25) a.seg = 0;
    if (!dp) return;
    if (dp * a.seg < 0) {
      if (Math.abs(a.seg) > 30 && clock - a.t0 < 0.5) jolt(Math.min(1, Math.abs(a.seg) / 250), a.seg > 0 ? 1 : -1);
      a.seg = 0;
    }
    if (!a.seg) a.t0 = clock;
    a.seg += dp;
    a.t = clock;
  }
  function onMotion(e) {
    var a = e.accelerationIncludingGravity, prev = tilt;
    if (!a || a.x == null) return;
    tilt = { x: a.x, y: a.y, z: a.z };
    if (!prev) return;
    var dx = a.x - prev.x, kick = Math.abs(dx) + Math.abs(a.y - prev.y) + Math.abs(a.z - prev.z);
    var now = performance.now();
    if (kick < 15 || now - joltAt < 150) return;
    joltAt = now;
    jolt(clamp((kick - 15) / 30, 0.2, 1), dx > 0 ? -1 : 1);
  }
  function askMotion() {
    Motion.requestPermission().then(function(state) {
      if (state === "granted" && raf) window.addEventListener("devicemotion", onMotion);
    }, function() {
    });
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (ts - last) / 1e3 || 0);
    last = ts;
    clock += dt;
    var check = clock >= checkAt;
    if (check) checkAt = clock + 0.1;
    var origin = layer.getBoundingClientRect();
    for (var i = 0; i < drifts.length; i++) {
      grow(drifts[i], dt);
      place(drifts[i], origin, check);
    }
    if (!calm.matches) snowfall(dt);
    if (cfg.jolt) {
      swing(sx, window.screenX);
      swing(sy, window.screenY);
    }
  }
  function resize() {
    W = document.documentElement.clientWidth;
    H = window.innerHeight;
    sky.width = W * dpr;
    sky.height = H * dpr;
    sky.style.width = W + "px";
    sky.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = calm.matches ? 0 : Math.round(cfg.flakes * clamp(W * H / 1296e3, 0.35, 1.6));
    while (flakes.length < n) flakes.push(newFlake(true));
    flakes.length = n;
  }
  function pickColor() {
    var bg = [document.body, document.documentElement].map(function(e) {
      return getComputedStyle(e).backgroundColor;
    }).filter(opaque)[0] || "rgb(255,255,255)";
    var m = (bg.match(/[\d.]+/g) || [255, 255, 255]).map(Number);
    return /^rgb/.test(bg) && 0.3 * m[0] + 0.59 * m[1] + 0.11 * m[2] < 170 ? "#ffffff" : "#a9c8e8";
  }
  function rescan() {
    clearTimeout(rescanTimer);
    rescanTimer = setTimeout(scan, 400);
  }
  function start() {
    if (raf || waiting || !inSeason()) return;
    if (document.readyState !== "complete") {
      waiting = true;
      window.addEventListener("load", onLoad);
      return;
    }
    dpr = Math.min(2, window.devicePixelRatio || 1);
    color = cfg.flakeColor || pickColor();
    layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "position:absolute;left:0;top:0;width:100%;height:0;margin:0;overflow-x:clip;overflow-y:visible;pointer-events:none;z-index:" + cfg.zIndex;
    sky = document.createElement("canvas");
    sky.setAttribute("aria-hidden", "true");
    sky.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;z-index:" + (cfg.zIndex + 1);
    ctx = sky.getContext("2d");
    document.documentElement.appendChild(layer);
    document.documentElement.appendChild(sky);
    resize();
    scan();
    window.addEventListener("resize", resize);
    document.addEventListener("click", onClick, true);
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    document.addEventListener("load", rescan, true);
    observer = new MutationObserver(rescan);
    observer.observe(document.body, { childList: true, subtree: true });
    sx = { pos: window.screenX, seg: 0, t: 0, t0: 0 };
    sy = { pos: window.screenY, seg: 0, t: 0, t0: 0 };
    if (cfg.jolt && Motion) {
      window.addEventListener("devicemotion", onMotion);
      if (typeof Motion.requestPermission === "function") document.addEventListener("touchend", askMotion, { once: true });
    }
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function onLoad() {
    waiting = false;
    window.removeEventListener("load", onLoad);
    start();
  }
  function stop() {
    if (waiting) {
      waiting = false;
      window.removeEventListener("load", onLoad);
    }
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = 0;
    clearTimeout(rescanTimer);
    observer.disconnect();
    document.removeEventListener("load", rescan, true);
    window.removeEventListener("resize", resize);
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("scroll", onScroll, true);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("touchmove", onTouch);
    window.removeEventListener("devicemotion", onMotion);
    document.removeEventListener("touchend", askMotion);
    layer.remove();
    sky.remove();
    if (floor) floor.remove();
    floor = hand = tilt = null;
    drifts = [];
    flakes = [];
    crumbs = [];
    seen = /* @__PURE__ */ new WeakSet();
    clock = checkAt = 0;
  }
  start();
  return {
    options: cfg,
    get running() {
      return !!raf || waiting;
    },
    start,
    stop,
    reroll: function() {
      stop();
      start();
    }
  };
}
var index_default = createSnow;
