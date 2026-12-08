// Small helpers shared by all scenes: icons, browser frame with camera, phone frame.
window.SCENES = {};
(function () {
  const P = {
    check: '<path d="M20 6L9 17l-5-5"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    right: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    down: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
    star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>',
    mail: '<path d="M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z"/><path d="M22 6l-10 7L2 6"/>',
    call: '<path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><path d="M1 1l22 22"/>',
    users: '<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>',
    box: '<path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/>',
    play: '<path d="M5 3l14 9-14 9V3z"/>',
    file: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    chart: '<path d="M12 20V10M18 20V4M6 20v-4"/>',
    zap: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    store: '<path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M3 9h18M9 20v-6h6v6"/>',
    printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><path d="M7 7h.01"/>',
    link: '<path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    chat: '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>',
    dollar: '<path d="M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    video: '<path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>',
    ai: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/>',
    tup: '<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
    tdown: '<path d="M23 18l-9.5-9.5-5 5L1 6"/><path d="M17 18h6v-6"/>',
    sync: '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>',
    wifi: '<path d="M5 12.55a11 11 0 0114.08 0M1.42 9a16 16 0 0121.16 0M8.53 16.11a6 6 0 016.95 0M12 20h.01"/>',
    award: '<circle cx="12" cy="8" r="7"/><path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    q: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01"/>',
    user: '<path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    code: '<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>',
    layers: '<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
    send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
    key: '<path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.78 7.78 5.5 5.5 0 017.78-7.78zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>',
    truck: '<rect x="1" y="3" width="15" height="13"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  };
  window.I = (n, style) => `<svg class="ic" viewBox="0 0 24 24"${style ? ` style="${style}"` : ''}>${P[n] || P.q}</svg>`;

  // Browser frame showing a real screenshot. cam(t) moves a camera over the picture.
  // shot: file name in assets/shots (1440 px wide page). w,h: size of the visible page area on screen.
  window.BROWSER = (o) => {
    const k = o.w / 1440;
    const hl = (o.hl || []).map((h) => `<div class="hl ${h.cls || ''}" style="left:${h.r[0]}px;top:${h.r[1]}px;width:${h.r[2]}px;height:${h.r[3]}px" ${h.attr || ''}></div>`).join('');
    return `<div class="browser ${o.cls || ''}" id="${o.id || ''}" style="left:${o.x}px;top:${o.y}px;width:${o.w}px" ${o.attr || ''}>
      <div class="top"><i></i><i></i><i></i><span>${o.url || ''}</span></div>
      <div class="view" style="height:${o.h}px" data-k="${k}" data-w="${o.w}" data-h="${o.h}">
        <div class="in" style="transform:translate(0px,${-(o.oy || 0) * k}px) scale(${k})"><img src="../assets/${o.dir || 'shots'}/${o.shot}" style="width:1440px">${hl}</div>
      </div></div>`;
  };
  // Camera: keys = [{t, c:[cx,cy] | null, z}] in page pixels. Interpolates and applies to .in
  window.CAM = (view, t, keys) => {
    const k = parseFloat(view.dataset.k), W = parseFloat(view.dataset.w), Hh = parseFloat(view.dataset.h);
    let a = keys[0], b = keys[0];
    for (let i = 0; i < keys.length; i++) { if (t >= keys[i].t) { a = keys[i]; b = keys[Math.min(keys.length - 1, i + 1)]; } }
    const span = Math.max(0.001, (b.d ?? 0.9));
    const p = a === b ? 1 : window.EASE.io(window.C01((t - (b.t - span)) / span));
    const st = (key) => { const z = key.z || 1; const vw = W / (k * z), vh = Hh / (k * z); const cx = key.c ? key.c[0] : vw / 2, cy = key.c ? key.c[1] : vh / 2 + (key.oy || 0); return { z, ox: Math.max(0, Math.min(1440 - vw, cx - vw / 2)), oy: Math.max(0, cy - vh / 2) }; };
    const A = st(a), B = st(b);
    const z = A.z + (B.z - A.z) * p, ox = A.ox + (B.ox - A.ox) * p, oy = A.oy + (B.oy - A.oy) * p;
    view.querySelector('.in').style.transform = `translate(${(-ox * k * z).toFixed(2)}px,${(-oy * k * z).toFixed(2)}px) scale(${(k * z).toFixed(5)})`;
  };
  window.PHONE = (src, x, y, w, attr) => `<div class="phone" style="left:${x}px;top:${y}px;width:${w}px" ${attr || ''}><img src="../assets/app/${src}"></div>`;

  // Chapter title card and a placeholder for scenes not built yet.
  window.SCENES._card = {
    enter: 'zoom',
    html: (sc) => `<div class="cc"><div class="cnum" data-in="zoom s+0.05 0.5">${sc.num}</div><div class="ctitle" data-in="up s+0.2 0.5">${sc.title}</div><div class="cline" data-grow="width 520px s+0.3 0.7"></div></div>`,
  };
  window.SCENES._todo = { html: (sc) => `<div class="todo">${sc.id}</div>` };
})();
