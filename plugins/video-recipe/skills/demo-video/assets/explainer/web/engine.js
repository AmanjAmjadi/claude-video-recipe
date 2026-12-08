// Frame-exact animation engine. Nothing runs on a clock: SEEK(t) draws the picture for time t.
(function () {
  const T = window.TIMING;
  const SC = (window.SCENES = window.SCENES || {});
  const ease = {
    lin: (t) => t,
    out: (t) => 1 - Math.pow(1 - t, 3),
    io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    back: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    expo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  };
  const c01 = (x) => Math.max(0, Math.min(1, x));
  window.EASE = ease; window.C01 = c01;

  // "L2+0.3" = 0.3 s after spoken line 2 starts. "L2e" = when it ends. "L2@0.5" = half way. "s" / "e" = scene start / end.
  function ref(sc, r) {
    if (r == null) return 0;
    r = String(r).trim();
    if (/^-?[\d.]+$/.test(r)) return parseFloat(r);
    const m = r.match(/^(s|e|L(\d+)(e|@([\d.]+))?)([+-][\d.]+)?$/);
    if (!m) { console.warn('bad time ref', r, sc.id); return 0; }
    let v = 0;
    if (m[1] === 's') v = 0;
    else if (m[1] === 'e') v = sc.dur;
    else {
      const ln = sc.lines[parseInt(m[2], 10) - 1];
      if (!ln) { v = sc.dur + 100; }  // a line after the last one = never (used by "focus until the next line")
      else if (m[3] === 'e') v = ln.start + ln.dur;
      else if (m[3]) v = ln.start + ln.dur * parseFloat(m[4]);
      else v = ln.start;
    }
    if (m[5]) v += parseFloat(m[5]);
    return v;
  }
  window.REF = ref;

  const IN = {
    fade: (p) => ({ o: p }),
    up: (p) => ({ o: p, y: (1 - ease.out(p)) * 46 }),
    down: (p) => ({ o: p, y: -(1 - ease.out(p)) * 46 }),
    left: (p) => ({ o: p, x: (1 - ease.out(p)) * 90 }),
    right: (p) => ({ o: p, x: -(1 - ease.out(p)) * 90 }),
    bigleft: (p) => ({ o: Math.min(1, p * 2), x: (1 - ease.expo(p)) * 900 }),
    bigright: (p) => ({ o: Math.min(1, p * 2), x: -(1 - ease.expo(p)) * 900 }),
    bigup: (p) => ({ o: Math.min(1, p * 2), y: (1 - ease.expo(p)) * 700 }),
    pop: (p) => ({ o: Math.min(1, p * 2.5), s: 0.55 + 0.45 * ease.back(p) }),
    zoom: (p) => ({ o: p, s: 1.28 - 0.28 * ease.out(p) }),
    grow: (p) => ({ o: Math.min(1, p * 3), s: 0.86 + 0.14 * ease.out(p) }),
    blur: (p) => ({ o: p, b: (1 - ease.out(p)) * 16 }),
    stamp: (p) => ({ o: Math.min(1, p * 4), s: 2.8 - 1.8 * ease.expo(p), r: -5 }),
    slam: (p) => ({ o: Math.min(1, p * 4), s: 2.2 - 1.2 * ease.expo(p) }),
    flip: (p) => ({ o: Math.min(1, p * 2), rx: (1 - ease.out(p)) * 80 }),
    wipe: (p) => ({ o: 1, clip: `inset(0 ${(1 - ease.io(p)) * 100}% 0 0)` }),
    wipeup: (p) => ({ o: 1, clip: `inset(${(1 - ease.io(p)) * 100}% 0 0 0)` }),
    none: () => ({ o: 1 }),
  };

  function parseAnim(el, sc) {
    const a = { el, baseO: el.style.opacity === '' ? 1 : parseFloat(el.style.opacity) };
    const d = el.dataset;
    if (d.in) { const [type, r, dur] = d.in.split(/\s+/); a.in = { type, t: ref(sc, r), dur: parseFloat(dur || 0.55) }; }
    if (d.out) { const [type, r, dur] = d.out.split(/\s+/); a.out = { type, t: ref(sc, r), dur: parseFloat(dur || 0.35) }; }
    if (d.em) { const [type, r, dur] = d.em.split(/\s+/); a.em = { type, t: ref(sc, r), dur: parseFloat(dur || 0.6) }; }
    if (d.count) { const [to, r, dur, from] = d.count.split(/\s+/); a.count = { to: parseFloat(to), t: ref(sc, r), dur: parseFloat(dur || 1), from: parseFloat(from || 0), dec: (to.split('.')[1] || '').length }; }
    if (d.grow) { const [prop, to, r, dur, from] = d.grow.split(/\s+/); const m = to.match(/^(-?[\d.]+)(.*)$/); a.grow = { prop, to: parseFloat(m[1]), unit: m[2], t: ref(sc, r), dur: parseFloat(dur || 0.9), from: parseFloat(from || 0) }; }
    if (d.draw) { const [r, dur] = d.draw.split(/\s+/); a.draw = { t: ref(sc, r), dur: parseFloat(dur || 1) }; el.style.strokeDasharray = '1'; el.setAttribute('pathLength', '1'); }
    if (d.type) { const [r, dur] = d.type.split(/\s+/); a.type = { t: ref(sc, r), dur: parseFloat(dur || 1.2), text: el.textContent }; }
    if (d.cls) { a.cls = d.cls.split(',').map((x) => { const [c, r] = x.trim().split(/\s+/); return { c, t: ref(sc, r) }; }); }
    if (d.focus) { const [r1, r2] = d.focus.split(/\s+/); const t1 = ref(sc, r1); a.focus = { t1, t2: r2 ? ref(sc, r2) : null }; }
    if (d.sfx) { const [type, r] = d.sfx.split(/\s+/); a.sfx = { type, t: r ? ref(sc, r) : (a.in ? a.in.t : 0) }; }
    return a;
  }

  function applyAnim(a, t) {
    const st = a.el.style;
    let o = 1, x = 0, y = 0, s = 1, r = 0, rx = 0, b = 0, clip = '';
    if (a.in) {
      const p = c01((t - a.in.t) / a.in.dur);
      if (t < a.in.t) { st.opacity = 0; return; }
      const v = (IN[a.in.type] || IN.fade)(p);
      o = v.o ?? 1; x = v.x || 0; y = v.y || 0; s = v.s ?? 1; r = v.r || 0; rx = v.rx || 0; b = v.b || 0; clip = v.clip || '';
    }
    if (a.out) {
      const q = c01((t - a.out.t) / a.out.dur);
      if (q > 0) {
        const e = ease.io(q);
        o *= 1 - e;
        if (a.out.type === 'up') y -= e * 40; else if (a.out.type === 'down') y += e * 40;
        else if (a.out.type === 'left') x -= e * 120; else if (a.out.type === 'right') x += e * 120;
        else if (a.out.type === 'shrink') s *= 1 - 0.2 * e;
        if (q >= 1) { st.opacity = 0; return; }
      }
    }
    if (a.em) {
      const p = c01((t - a.em.t) / a.em.dur);
      if (p > 0 && p < 1) {
        if (a.em.type === 'pulse') s *= 1 + 0.09 * Math.sin(Math.PI * p);
        else if (a.em.type === 'shake') x += Math.sin(p * Math.PI * 8) * 9 * (1 - p);
        else if (a.em.type === 'nod') y += -Math.sin(Math.PI * p) * 14;
      }
    }
    if (a.in || a.out || a.em) {
      st.opacity = (o * a.baseO).toFixed(3);
      const tr = (x || y ? `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) ` : '') + (rx ? `perspective(900px) rotateX(${rx.toFixed(1)}deg) ` : '') + (s !== 1 ? `scale(${s.toFixed(4)}) ` : '') + (r ? `rotate(${r}deg)` : '');
      st.transform = (a.el.dataset.base || '') + ' ' + tr;
      st.filter = b ? `blur(${b.toFixed(1)}px)` : '';
      st.clipPath = clip;
    }
    if (a.count) {
      const p = ease.out(c01((t - a.count.t) / a.count.dur));
      const v = a.count.from + (a.count.to - a.count.from) * p;
      a.el.textContent = (a.el.dataset.pre || '') + v.toFixed(a.count.dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (a.el.dataset.suf || '');
    }
    if (a.grow) {
      const p = ease.io(c01((t - a.grow.t) / a.grow.dur));
      st[a.grow.prop] = (a.grow.from + (a.grow.to - a.grow.from) * p).toFixed(2) + a.grow.unit;
    }
    if (a.draw) { st.strokeDashoffset = (1 - ease.io(c01((t - a.draw.t) / a.draw.dur))).toFixed(4); }
    if (a.type) {
      const p = c01((t - a.type.t) / a.type.dur); const n = Math.round(a.type.text.length * p);
      if (a._n !== n) { a._n = n; a.el.innerHTML = '<span>' + esc(a.type.text.slice(0, n)) + '</span><span style="opacity:0">' + esc(a.type.text.slice(n)) + '</span>'; }
    }
    if (a.cls) for (const c of a.cls) a.el.classList.toggle(c.c, t >= c.t);
    if (a.focus) {
      const on = t >= a.focus.t1 && (a.focus.t2 == null || t < a.focus.t2);
      a.el.classList.toggle('focus', on);
      a.el.classList.toggle('past', a.focus.t2 != null && t >= a.focus.t2);
      a.el.classList.toggle('future', t < a.focus.t1);
    }
  }
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // ---------- build ----------
  const stage = document.getElementById('scenes');
  const scenes = T.scenes.map((s) => ({ ...s, dur: s.end - s.start, chapterObj: T.chapters.find((c) => c.id === s.chapter) }));
  const cues = [];
  for (const sc of scenes) {
    const def = SC[sc.id] || SC[sc.card ? '_card' : '_todo'];
    const el = document.createElement('section');
    el.className = 'scene ' + (sc.card ? 'is-card ' : '') + (def.cls || '');
    el.id = 'sc-' + sc.id;
    el.innerHTML = def.html(sc);
    stage.appendChild(el);
    sc.el = el; sc.def = def;
    // staggered children
    el.querySelectorAll('[data-stagger]').forEach((box) => {
      const [type, r, step, dur] = box.dataset.stagger.split(/\s+/);
      const t0 = ref(sc, r);
      [...box.children].forEach((ch, i) => { if (!ch.dataset.in) ch.dataset.in = `${type} ${(t0 + i * parseFloat(step || 0.1)).toFixed(3)} ${dur || 0.5}`; });
    });
    sc.anims = [...el.querySelectorAll('[data-in],[data-out],[data-em],[data-count],[data-grow],[data-draw],[data-type],[data-cls],[data-focus],[data-sfx]')].map((e) => parseAnim(e, sc));
    for (const a of sc.anims) if (a.sfx) cues.push({ t: +(sc.start + a.sfx.t).toFixed(3), type: a.sfx.type });
    cues.push({ t: sc.start, type: sc.card ? 'impact' : 'whoosh' });
    if (def.setup) def.setup(el, sc);
  }
  window.CUES = () => cues.slice().sort((a, b) => a.t - b.t);
  window.SCENE_LIST = scenes;

  // ---------- captions ----------
  const capEl = document.getElementById('cap');
  function chunks(text) {
    const words = text.split(/\s+/); const out = []; let cur = [];
    const len = (a) => a.join(' ').length;
    for (const w of words) {
      cur.push(w);
      const endP = /[.?!:]$/.test(w), comma = /[,;]$/.test(w);
      if (len(cur) >= 46 || (endP && len(cur) >= 14) || (comma && len(cur) >= 30)) { out.push(cur); cur = []; }
    }
    if (cur.length) { if (out.length && len(cur) < 12) out[out.length - 1].push(...cur); else out.push(cur); }
    return out.map((a) => a.join(' '));
  }
  for (const sc of scenes) for (const ln of sc.lines) {
    const cs = chunks(ln.say); const total = cs.reduce((n, c) => n + c.length + 6, 0); let acc = 0;
    ln.chunks = cs.map((c) => { const a = acc / total; acc += c.length + 6; return { text: c, a, b: acc / total }; });
  }
  let lastCap = '';
  function caption(sc, t) {
    let html = '';
    for (const ln of sc.lines) {
      if (t >= ln.start - 0.05 && t < ln.start + ln.dur + 0.18) {
        const p = c01((t - ln.start) / ln.dur);
        const ck = ln.chunks.find((c) => p >= c.a && p < c.b) || ln.chunks[ln.chunks.length - 1];
        const q = c01((p - ck.a) / (ck.b - ck.a));
        const words = ck.text.split(' '); const lit = Math.ceil(q * words.length + 0.001);
        html = words.map((w, i) => `<span class="${i < lit ? 'lit' : ''}">${esc(w)}</span>`).join(' ');
        break;
      }
    }
    if (html !== lastCap) { lastCap = html; capEl.innerHTML = html; capEl.parentElement.style.opacity = html ? 1 : 0; }
  }

  // ---------- HUD ----------
  const bar = document.getElementById('progfill');
  const ticks = document.getElementById('ticks');
  const chapEl = document.getElementById('chap');
  ticks.innerHTML = T.chapters.map((c, i) => `<i style="left:${(c.start / T.total) * 100}%"></i>`).join('');
  // Each chapter has an accent colour: its own `color` from script.mjs, or the next one of this list.
  const PAL = ['#3b82f6', '#ff5a5f', '#34d399', '#a78bfa', '#fbbf24', '#22d3ee'];
  const root = document.documentElement;
  // Brand in the top-left corner: a name and, when script.mjs gives one, a logo file from assets/.
  const brandName = document.getElementById('brandname'), brandLogo = document.getElementById('brandlogo');
  if (brandName) brandName.textContent = T.brand || '';
  if (brandLogo) { if (T.logo) brandLogo.src = '../assets/' + T.logo; else brandLogo.style.display = 'none'; }

  // background motion (pure function of time)
  const fx = document.getElementById('fx');
  const rings = Array.from({ length: 5 }, () => { const d = document.createElement('div'); d.className = 'ring'; fx.appendChild(d); return d; });
  const dots = Array.from({ length: 22 }, () => { const d = document.createElement('div'); d.className = 'dot'; fx.appendChild(d); return d; });
  function drawFx(t) {
    rings.forEach((d, i) => { const r = ((t * 55 + i * 260) % 1300) + 40; const o = Math.max(0, 0.16 * (1 - r / 1340)); d.style.cssText = `left:${1790 - r}px;top:${-60 - r}px;width:${2 * r}px;height:${2 * r}px;opacity:${o.toFixed(3)}`; });
    dots.forEach((d, i) => { const a = i * 2.399, sp = 0.035 + (i % 5) * 0.012; const x = 960 + Math.cos(a + t * sp) * (300 + i * 34) + Math.sin(t * 0.21 + i) * 40; const y = 540 + Math.sin(a * 1.3 + t * sp * 1.2) * (160 + i * 17) + Math.cos(t * 0.17 + i * 2) * 30; d.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;opacity:${(0.08 + 0.1 * (0.5 + 0.5 * Math.sin(t * 0.8 + i))).toFixed(3)};transform:scale(${(0.6 + (i % 4) * 0.35).toFixed(2)})`; });
  }
  window.SEEK = function (t) {
    t = Math.max(0, Math.min(T.total - 0.001, t));
    for (const sc of scenes) {
      const on = t >= sc.start && t < sc.end;
      if (!on) { if (sc.shown) { sc.el.style.display = 'none'; sc.shown = false; } continue; }
      if (!sc.shown) { sc.el.style.display = 'block'; sc.shown = true; }
      const lt = t - sc.start;
      const pin = ease.out(c01(lt / 0.32)), pout = ease.io(c01((lt - (sc.dur - 0.22)) / 0.22));
      sc.el.style.opacity = (pin * (1 - pout)).toFixed(3);
      const kind = sc.def.enter || 'rise';
      let tr = '';
      const drift = sc.card ? 0 : 0.022 * (lt / sc.dur);
      if (kind === 'rise') tr = `translateY(${((1 - pin) * 26 - pout * 18).toFixed(1)}px) scale(${(1 + drift + (1 - pin) * 0.025 - pout * 0.02).toFixed(4)})`;
      else if (kind === 'zoom') tr = `scale(${(1.12 + drift - 0.12 * pin - pout * 0.03).toFixed(4)})`;
      else if (kind === 'slide') tr = `translateX(${((1 - pin) * 140 - pout * 100).toFixed(1)}px) scale(${(1 + drift).toFixed(4)})`;
      sc.el.style.transform = tr;
      for (const a of sc.anims) applyAnim(a, lt);
      if (sc.def.update) sc.def.update(sc.el, lt, sc);
      caption(sc, lt);
      const ch = sc.chapterObj; const idx = T.chapters.indexOf(ch);
      // The first chapter is the opening: it shows the video's own line (hud) instead of a chapter number.
      chapEl.innerHTML = idx > 0 ? `<b>${idx}</b><span>${esc(ch.name)}</span>` : `<span>${esc(T.hud || T.title || '')}</span>`;
      root.style.setProperty('--acc', ch.color || PAL[idx % PAL.length]);
      document.body.classList.toggle('on-card', !!sc.card);
    }
    drawFx(t);
    bar.style.width = ((t / T.total) * 100).toFixed(3) + '%';
    root.style.setProperty('--gx', (30 + 22 * Math.sin(t * 0.11)).toFixed(2) + '%');
    root.style.setProperty('--gy', (28 + 16 * Math.cos(t * 0.09)).toFixed(2) + '%');
    root.style.setProperty('--hx', (72 + 18 * Math.cos(t * 0.07)).toFixed(2) + '%');
    root.style.setProperty('--hy', (78 + 12 * Math.sin(t * 0.13)).toFixed(2) + '%');
    return true;
  };
  window.READY = Promise.all([...document.images].map((im) => (im.complete ? 1 : new Promise((r) => { im.onload = im.onerror = r; })))).then(() => document.fonts.ready).then(() => { window.SEEK(0); return T.total; });
})();
