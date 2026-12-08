// One block per scene id of script.mjs. The stage is 1920 x 1080. Keep content between y = 110 and y = 850:
// the top 86 px belong to the brand / chapter line, the bottom to the caption and the progress bar.
//
// Every moving thing is an element with data-... attributes; times are tied to the spoken lines:
//   data-in="up L2 0.5"       come in (type, when, seconds). L2 = when line 2 starts, L2e = when it ends,
//                             L2@0.4 = 40% through line 2, L2+0.3 = 0.3 s after it starts, s / e = scene start / end
//   data-out="fade L3-0.2"    leave           data-em="pulse L2@0.5"  a small nudge (pulse, shake, nod)
//   data-count="95 L1 1.0"    count up to 95  data-grow="width 60% L1 0.8"  grow a CSS value
//   data-draw="L1 1.5"        draw an SVG path   data-type="L2 1.2"  type the text letter by letter
//   data-focus="L2 L3"        white ring while line 2 is spoken, dimmed after   data-sfx="pop"  a small sound
//   data-stagger="pop L2 0.1 0.3"  on a parent: its children come in one after another
// IN types: fade up down left right bigleft bigright bigup pop zoom grow blur stamp slam flip wipe wipeup.
(function () {
  const S = window.SCENES, I = window.I;

  // ---------- s01: title ----------
  S.s01 = { enter: 'zoom', html: () => `
  <div class="abs c" style="left:0;right:0;top:290px">
    <div class="k" data-in="fade s+0.1">An example</div>
    <div class="h0" style="margin-top:22px" data-in="blur L1 0.6">How this video<br><span class="grad">is made.</span></div>
  </div>
  <div class="abs row" style="left:0;right:0;top:700px;justify-content:center;gap:20px">
    <span class="chip r" data-in="pop L2 0.4" data-sfx="pop">${I('video')} nothing recorded</span>
    <span class="chip g" data-in="pop L2@0.45 0.4" data-sfx="pop">${I('code')} drawn by code</span>
  </div>` };

  // ---------- s11: three cards, one per line ----------
  const step = (n, title, sub, at) => `<div class="card" style="flex:1 1 0;min-width:0;height:300px" ${at}>
    <div class="num">${n}</div><div class="h3" style="margin-top:22px">${title}</div><div class="s" style="margin-top:10px">${sub}</div></div>`;
  S.s11 = { html: () => `
  <div class="abs k" style="left:110px;top:124px" data-in="fade s+0.05">The idea</div>
  <div class="abs h2" style="left:110px;top:172px" data-in="up s+0.15 0.5">The voice leads. <span class="grad">The picture follows.</span></div>
  <div class="abs row" style="left:110px;right:110px;top:320px;gap:28px;align-items:stretch">
    ${step(1, 'The script', 'every spoken line', 'data-in="up L1 0.5" data-focus="L1 L2" data-sfx="pop"')}
    ${step(2, 'A picture per line', 'it moves while the line is said', 'data-in="up L2 0.5" data-focus="L2 L3" data-sfx="pop"')}
    ${step(3, 'Motion follows the voice', 'a new voice breaks nothing', 'data-in="up L3 0.5" data-focus="L3 L4" data-sfx="pop"')}
  </div>
  <div class="abs card" style="left:110px;top:668px;padding:20px 28px" data-in="fade L3@0.25 0.4">
    <span class="mono" style="font-size:30px;color:#9ff3d0" data-type="L3@0.3 1.3">data-in="up L3 0.5"</span>
    <span class="s" style="margin-left:22px" data-in="fade L3@0.75 0.4">come up when line 3 starts, in half a second</span>
  </div>` };

  // ---------- s12: bars, a number that counts up, a line that draws itself ----------
  const bar = (label, v, max, at, gold) => `<div class="bar"><span>${label}</span><div class="tr"><div class="fi ${gold ? 'gold' : ''}" data-grow="width ${(v / max) * 100}% ${at} 0.8"></div><span class="v" style="left:calc(${(v / max) * 100}% + 14px);right:auto" data-count="${v} ${at} 0.8">0</span></div></div>`;
  S.s12 = { enter: 'slide', html: () => `
  <div class="abs" style="left:110px;top:124px;width:900px">
    <div class="k" data-in="fade s+0.05">Numbers and bars</div>
    <div class="bars" style="margin-top:34px;width:720px">
      ${bar('Spoken lines', 108, 120, 'L1@0.2')}${bar('Scenes', 22, 120, 'L1@0.35')}${bar('Chapters', 8, 120, 'L1@0.5', true)}
    </div>
    <svg style="display:block;margin-top:40px" width="820" height="230" viewBox="0 0 820 230">
      <path d="M8 214 C 180 206, 270 130, 410 118 S 700 44, 812 16" fill="none" stroke="#34d399" stroke-width="6" stroke-linecap="round" data-draw="L1@0.55 1.6"/>
    </svg>
  </div>
  <div class="abs card b" style="left:1120px;top:170px;width:690px" data-in="left L2 0.55" data-sfx="hit">
    <div class="k">Frames per second</div>
    <div class="big grad" style="margin-top:14px"><span data-count="30 L2+0.1 0.9">0</span></div>
    <div class="p" style="margin-top:18px">each one drawn, then joined into a video</div>
  </div>` };

  // ---------- s21: a numbered list, the current step lit ----------
  const row = (n, t, sub, at) => `<div class="card" style="display:flex;gap:26px;align-items:center;padding:24px 30px" ${at}>
    <div class="num">${n}</div><div><div class="h4">${t}</div><div class="s" style="margin-top:4px">${sub}</div></div></div>`;
  S.s21 = { html: () => `
  <div class="abs k" style="left:110px;top:124px" data-in="fade s+0.05">The steps</div>
  <div class="abs col" style="left:110px;top:184px;width:1020px;gap:22px">
    ${row(1, 'Script, and a yes', 'the lines are shown and agreed first', 'data-in="right L1 0.5" data-focus="L1 L2" data-sfx="pop"')}
    ${row(2, 'Draft with a computer voice', 'free: fix the pictures and the timing here', 'data-in="right L2 0.5" data-focus="L2 L3" data-sfx="pop"')}
    ${row(3, 'Real voice, word check, render', 'credits are spent once, at the end', 'data-in="right L3 0.5" data-focus="L3 L4" data-sfx="pop"')}
  </div>
  <div class="abs" style="left:1290px;top:330px" data-in="stamp L3@0.55 0.45" data-sfx="hit"><span class="stamp g">checked</span></div>` };

  // ---------- s22: closing ----------
  S.s22 = { enter: 'zoom', html: () => `
  <div class="abs c" style="left:0;right:0;top:360px">
    <div class="h1" data-in="blur L1 0.6">That is <span class="grad">all.</span></div>
    <div class="h3 mut" style="margin-top:30px" data-in="up L1@0.5 0.5">Thank you, Sam.</div>
  </div>` };

  // A real screenshot with a camera move and a highlight box (needs assets/shots/pricing.png from tools/shots.mjs):
  //   S.s31 = { html: () => window.BROWSER({ id: 'b31', shot: 'pricing.png', x: 210, y: 118, w: 1500, h: 690, url: 'example.com/pricing',
  //       attr: 'data-in="zoom L1 0.6"', hl: [{ r: [424, 478, 716, 42], attr: 'data-in="fade L1@0.4 0.3"' }] }),
  //     update: (el, t, sc) => window.CAM(el.querySelector('#b31 .view'), t, [{ t: 0, z: 1 }, { t: window.REF(sc, 'L1@0.5'), c: [780, 500], z: 1.7, d: 0.8 }]) };
  //   r = [x, y, width, height] of the text on the 1440-px-wide page: read it from assets/shots/meta.json.
  //   update(el, t, sc) runs on every frame with t = seconds since the scene began: use it for anything the attributes cannot do.
})();
