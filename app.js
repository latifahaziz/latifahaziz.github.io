/* Latifah Alhafith — portfolio. One idea, used everywhere: the pen's dot, the unit of the mark. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  // deterministic randomness, so the "messy" states look the same every visit
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ---------- smooth scroll ----------
  let lenis = null;
  if (!calm && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, easing: t => 1 - Math.pow(1 - t, 3) });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }
  const rail = $('.rail');
  const veil = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'veil' }));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); const el = id.length > 1 && $(id); if (!el) return;
    e.preventDefault(); rail.classList.remove('open'); $('.chapters-btn').setAttribute('aria-expanded', 'false');
    const off = innerWidth <= 900 ? -58 : 0;
    const far = Math.abs(el.getBoundingClientRect().top + off) > innerHeight * 2;
    // a far jump, such as "Get in touch" from the top, fades out and in rather than racing past every chapter
    if (far && !calm) {
      veil.classList.add('on');
      setTimeout(() => {
        lenis ? lenis.scrollTo(el, { offset: off, immediate: true, force: true }) : scrollTo({ top: el.getBoundingClientRect().top + scrollY + off, behavior: 'instant' });
        requestAnimationFrame(() => requestAnimationFrame(() => veil.classList.remove('on')));
      }, 200);
      return;
    }
    lenis ? lenis.scrollTo(el, { offset: off }) : scrollTo({ top: el.getBoundingClientRect().top + scrollY + off, behavior: calm ? 'auto' : 'smooth' });
  }));
  $('.chapters-btn').addEventListener('click', e => { const o = rail.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(o)); });

  // ---------- chapter rail: where you are ----------
  const links = new Map($$('.chapters a').map(a => [a.getAttribute('href').slice(1), a]));
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.removeAttribute('aria-current'));
    links.get(e.target.id)?.setAttribute('aria-current', 'true');
  }), { rootMargin: '-45% 0px -54% 0px' });
  $$('[data-chapter]').forEach(s => seen.observe(s));

  // ---------- hello: the name writes itself right to left, then the pen sets the dot ----------
  const hello = $('.hello');
  if (calm) hello.classList.add('write', 'ready');
  else requestAnimationFrame(() => requestAnimationFrame(() => { hello.classList.add('write'); setTimeout(() => hello.classList.add('ready'), 150); }));

  // ---------- stages: one diagram per chapter, made of the same cells ----------
  const COL = { l: 'var(--lilac)', m: 'var(--mist)', d: 'var(--line)', v: 'var(--violet)', w: 'var(--violet-l)', s: 'var(--signal)' };
  const H = (o) => ({ o: 0, ...o }); // hidden helper

  const DEF = {};

  // ITKB ------------------------------------------------------------
  DEF.itkb = (() => {
    const N = 48, r = rng(11);
    const jit = Array.from({ length: N }, () => [r() * 2 - 1, r() * 2 - 1, r()]);
    const clusters = [[22, 30, 'in people’s heads'], [72, 26, 'in chats'], [26, 72, 'in shared folders'], [74, 72, 'in old emails']];
    const S = [];
    // 0 scattered
    S.push({ cells: i => { const [cx, cy] = clusters[i % 4], [a, b, c] = jit[i]; return { x: cx + a * 13, y: cy + b * 12, s: 2.4 + c * 1.6, c: c > .7 ? 'm' : 'l', o: .55 + c * .45 }; },
      labels: clusters.map(([x, y, t]) => ({ t, x, y: y + 15, cls: 'c' })) });
    // 2 one page per system, one fix found
    const fix = 2 * 8 + 5;
    S.push({ cells: i => { const k = Math.floor(i / 8), rr = i % 8; return { x: 17 + k * 13.2, y: 30 + rr * 7, s: 3.2, c: i === fix ? 's' : 'l', o: i === fix ? 1 : .8 }; },
      labels: [{ t: 'how it’s built, who owns it, how it changed', x: 50, y: 7, cls: 'c key' }, { t: 'one page per system', x: 12, y: 88, cls: '' }, { t: 'the fix that worked last time', x: 88, y: 88, cls: 'r sig' }],
      wires: [{ d: [[50, 15], [43.4, 15], [43.4, 63]] }] });
    // 3 folders
    S.push({ cells: i => {
        if (i < 32) { const k = Math.floor(i / 8), rr = i % 8; return { x: 12 + k * 10, y: 30 + rr * 7, s: 3.2, c: 'l', o: .8 }; }
        const j = i - 32, g = j < 6 ? 0 : j < 11 ? 1 : 2, q = g === 0 ? j : g === 1 ? j - 6 : j - 11;
        return { x: 60 + q * 4.2, y: 42 + g * 15, s: 3.2, c: 'w', o: 1 };
      },
      labels: [{ t: 'systems', x: 27, y: 18, cls: 'c' }, { t: 'folders, for what belongs to no single system', x: 58, y: 9, w: 40, cls: 'key wrap' },
        { t: 'Printers', x: 60, y: 45.5, cls: '' }, { t: 'Network faults', x: 60, y: 60.5, cls: '' }, { t: 'Vendor cases', x: 60, y: 75.5, cls: '' },
        { t: 'a few “who can see this” choices, and free tags', x: 58, y: 86, w: 40, cls: 'wrap' }] });
    // 4 the real screen
    S.push({ cells: i => ({ x: 50 + ((i % 8) - 3.5) * 3, y: 52 + (Math.floor(i / 8) - 2.5) * 3.5, s: 2, c: 'l', o: 0 }), shot: true });
    return { N, S };
  })();

  // ED --------------------------------------------------------------
  const DESKS = [12, 31, 50, 69, 88], DESK_Y = 60;
  DEF.ed = (() => {
    const N = 40, r = rng(5);
    const names = ['Registration', 'Nurse triage', 'Medical triage', 'Consultant', 'Discharge'];
    const desk = i => { const d = Math.floor(i / 4), q = i % 4; return { x: DESKS[d] + (q % 2 - .5) * 4.4, y: DESK_Y + (Math.floor(q / 2) - .5) * 6, s: 3.4, c: 'd', o: 1 }; };
    const S = [];
    const deskLabels = names.map((t, d) => ({ t, x: DESKS[d], y: DESK_Y + 8, w: 17, cls: 'c wrap' }));
    const path = [{ d: [[DESKS[0], DESK_Y - 13], [DESKS[4], DESK_Y - 13]], cls: 'dash' }];
    // 0 one patient walks through (scrubbed)
    S.push({ cells: i => i < 20 ? desk(i) : i === 20 ? { x: DESKS[0], y: DESK_Y - 13, s: 4.4, c: 's', o: 1 } : H({ x: 50, y: 30, s: 3 }),
      labels: [...deskLabels, { t: '0', x: 8, y: 10, cls: 'big', id: 'edclock' }, { t: 'minutes since arrival, test patient', x: 8, y: 25, cls: '' }], wires: path, scrub: true });
    // 1 everyone waiting, coloured by their clock
    const q = Array.from({ length: 19 }, () => [Math.floor(r() * 4), r()]);
    const stackCount = [0, 0, 0, 0, 0];
    const queued = q.map(([d, c]) => { const n = stackCount[d]++; return { x: DESKS[d] + (n % 2 - .5) * 4.4, y: DESK_Y - 16 - Math.floor(n / 2) * 6, c: c > .82 ? 's' : c > .6 ? 'v' : 'l' }; });
    S.push({ cells: i => i < 20 ? desk(i) : i === 20 ? H({ x: DESKS[4], y: DESK_Y - 13, s: 3 }) : { ...queued[i - 21], s: 3.4, o: 1 },
      labels: [...deskLabels, { html: `<span class="keys">${[['l', 'on time'], ['v', 'near the target'], ['s', 'past it']].map(([c, t]) => `<span class="key-row"><i style="background:${COL[c]}"></i>${t}</span>`).join('')}</span>`, x: 5, y: 8, cls: '' }] });
    // 2 several hands: five layers
    const who = ['My supervisor', 'Me', 'IT team', 'Me', 'Me'];
    const what = ['prototype', 'desktop app', 'service, web pilot', 'updated workflow', 'tested, installed'];
    const mine = [1, 3, 4];
    const layers = (fade) => i => { const row = Math.floor(i / 8), k = i % 8; const me = mine.includes(row); if (k > 5) return H({ x: 40, y: 16 + row * 16, s: 1 }); return { x: 40, dx: 1.5 + k * 5.6, y: 16 + row * 16, s: 3.4, c: me ? (k === 0 ? 's' : 'l') : 'm', o: (fade && row === 1) ? .12 : me ? 1 : .45 }; };
    const layerLabels = (fade) => [...what.map((t, row) => ({ t, x: 34, y: 13.5 + row * 16, cls: 'r' + (mine.includes(row) ? ' key' : '') })), ...who.map((t, row) => ({ t, x: 40, dx: 36.5, y: 13.5 + row * 16, cls: mine.includes(row) ? 'sig' : '' })),
      ...(fade ? [{ t: 'replaced when the architecture changed', x: 40, dx: 15.5, y: 21.5, cls: 'c' }] : [])];
    // a line down the left edge, so the rows read in order, top to bottom
    S.push({ cells: layers(false), labels: layerLabels(false), wires: [{ d: [[37, 12], [37, 84]], cls: 'dash' }] });
    // 3 screen
    S.push({ cells: i => ({ x: 50, y: 52, s: 2, c: 'l', o: 0 }), shot: true });
    return { N, S };
  })();

  // Halm ------------------------------------------------------------
  DEF.halm = (() => {
    const N = 120, r = rng(3);
    const tex = Array.from({ length: N }, () => [r(), r(), r()]);
    const S = [];
    const screwdriver = `<svg viewBox="0 0 100 40" width="100%"><g transform="rotate(-16 50 20)"><rect x="2" y="10" width="36" height="20" rx="9" fill="var(--violet-l)"/><rect x="10" y="13" width="2" height="14" fill="var(--plum)" opacity=".5"/><rect x="18" y="13" width="2" height="14" fill="var(--plum)" opacity=".5"/><rect x="26" y="13" width="2" height="14" fill="var(--plum)" opacity=".5"/><rect x="38" y="15" width="7" height="10" rx="1.5" fill="var(--mist)"/><rect x="45" y="18" width="42" height="4" fill="var(--lilac)"/><polygon points="87,17 97,20 87,23" fill="var(--lilac)"/></g></svg>`;
    const pothole = `<svg viewBox="0 0 100 64" width="100%"><path d="M8 34 C6 18 28 8 50 9 C74 10 95 18 93 33 C92 49 70 58 48 57 C24 56 10 48 8 34 Z" fill="#241A3A" stroke="var(--lilac)" stroke-width="2"/><path d="M22 34 C22 24 36 18 50 19 C66 20 79 25 78 34 C77 43 64 48 50 48 C35 48 22 43 22 34 Z" fill="#0F0919"/><path d="M93 33 L99 30 M8 34 L1 38 M50 57 L48 63" stroke="var(--mist)" stroke-width="1.5"/><polygon points="80,52 83,49 86,52 83,55" fill="var(--mist)"/><polygon points="14,15 16,13 18,15 16,17" fill="var(--mist)"/></svg>`;
    S.push({ cells: i => { if (i >= 48) return H({ x: 50, y: 50, s: 1 }); const [a, b, c] = tex[i]; return { x: 4 + a * 92, y: 16 + b * 78, s: 1 + c * .8, c: 'm', o: .22 }; },
      labels: [{ t: 'the camera’s view of the ground, from the helmet', x: 5, y: 6, cls: '' },
        { html: screwdriver, x: 15, y: 58, w: 30, cls: 'art' }, { t: '', x: 12, y: 52, w: 36, h: 24, cls: 'frame', tag: 'sharp tool' },
        { html: pothole, x: 58, y: 24, w: 30, cls: 'art' }, { t: '', x: 55, y: 20, w: 36, h: 30, cls: 'frame', tag: 'pothole' }] });
    // 1 inertial trace with a fall
    S.push({ cells: i => { if (i >= 48) return H({ x: 50, y: 62, s: 1 }); const x = 7 + i * (86 / 47); let y = 62 + Math.sin(i * .9) * 2.5 + (tex[i][0] - .5) * 3; const sp = i >= 29 && i <= 33; if (sp) y = [44, 18, 12, 30, 52][i - 29]; return { x, y, s: 2.2, c: sp ? 's' : 'l', o: 1 }; },
      labels: [{ t: 'inertial sensor, helmet movement', x: 6, y: 7, cls: '' }, { t: 'fall', x: 61, y: 3.5, cls: 'sig' }, { t: 'alert sent, with the GPS location', x: 94, y: 84, cls: 'r key' }],
      wires: [{ d: [[64, 16], [88, 16], [88, 78]] }] });
    // 2 the results as four dotted gauges: each ring is 30 dots, lit in proportion
    const res = [[92.2, 'hazard detection (mAP@50)'], [91.5, 'precision'], [87.7, 'recall'], [91.7, 'falls caught']];
    const G = [[28, 30], [72, 30], [28, 72], [72, 72]];
    S.push({ cells: i => { const g = Math.floor(i / 30), k = i % 30; if (g > 3) return H({ x: 50, y: 50, s: 1 });
        const [cx, cy] = G[g], ang = -Math.PI / 2 + k / 30 * Math.PI * 2, lit = k < Math.round(res[g][0] / 100 * 30);
        return { x: cx, y: cy, dx: Math.cos(ang) * 14, dy: Math.sin(ang) * 14, s: 2.2, c: lit ? (g === 3 ? 's' : 'l') : 'd', o: 1 }; },
      labels: res.flatMap(([v, t], g) => [{ t: v + '%', x: G[g][0], y: G[g][1], cls: 'ring' }, { t, x: G[g][0], y: G[g][1], dy: 18, cls: 'c' }]) });
    // 3 the photo of the assembled helmet: the dots step aside
    S.push({ cells: () => H({ x: 50, y: 50, s: 1 }), labels: [] });
    return { N, S };
  })();

  // Moanis ----------------------------------------------------------
  const TASKS = ['ok', 'ok', 'rep', 'ok', 'no', 'ok', 'rep', 'ok', 'ok'];
  let credit = 0;
  DEF.moanis = (() => {
    const N = 80;
    const S = [];
    // 0 a classroom, practised first in a world that feels safe
    S.push({ cells: i => { if (i >= 12) return H({ x: 50, y: 60, s: 2 }); const row = Math.floor(i / 4), col = i % 4; const child = row === 2 && col === 1;
        return { x: 26 + col * 16, y: 42 + row * 15, s: child ? 4.4 : 3.6, c: child ? 's' : 'l', o: child ? 1 : .75 }; },
      labels: [{ t: 'an everyday situation, practised in VR first', x: 50, y: 88, cls: 'c key' }] });
    // 1 the lab: nine tasks
    S.push({ cells: i => {
        if (i >= 9) return H({ x: 50, y: 30, s: 2 });
        const t = TASKS[i]; const c = t === 'ok' ? 'l' : t === 'no' ? 'd' : credit === 1 ? 'l' : credit === .5 ? 'v' : 'd';
        return { x: 10 + i * 10, y: 24, s: 6, c, o: t === 'rep' && credit === 0 ? .7 : 1 };
      },
      labels: [{ t: 'nine tasks, one made-up session', x: 6, y: 7, cls: '' }, ...TASKS.map((t, i) => ({ t: t === 'ok' ? '' : t === 'rep' ? 'repeat' : 'none', x: 10 + i * 10, y: 34, cls: 'c' + (t === 'rep' ? ' sig' : '') })), { t: 'the others: right first time', x: 6, y: 44, cls: '' }], shot: true, live: true });
    // 2 recognition: a trophy, drawn in amber dots
    const CUP = ['.XXXXXXXXX.', 'XXXXXXXXXXX', 'X.XXXXXXX.X', 'X.XXXXXXX.X', '.XXXXXXXXX.', '..XXXXXXX..', '...XXXXX...', '....XXX....', '.....X.....', '.....X.....', '...XXXXX...', '..XXXXXXX..'];
    const cup = []; CUP.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'X') cup.push([x, y]); }));
    S.push({ cells: i => { if (i >= cup.length) return H({ x: 50, y: 50, s: 1 }); const [x, y] = cup[i];
        return { x: 50 + (x - 5) * 4.6, y: 18 + y * 5.6, s: 2.9, c: (y === 1 || y >= 10) ? 'w' : 's', o: 1 }; },
      labels: [{ t: 'four recognitions, 2024 to 2025', x: 50, y: 90, cls: 'c key' }] });
    return { N, S };
  })();

  // ---------- stage runtime ----------
  const stages = {};
  $$('.stage').forEach(stage => {
    const name = stage.dataset.stage, def = DEF[name]; if (!def) return;
    const cellsEl = $('.cells', stage), labelsEl = $('.labels', stage), wires = $('.wires', stage);
    const cells = Array.from({ length: def.N }, (_, k) => { const i = document.createElement('i'); i.style.transitionDelay = (k % 12) * 14 + 'ms'; cellsEl.appendChild(i); return i; });
    const last = cells.map(() => ({ x: 50, y: 50, s: 2, c: 'l', o: 0 }));
    const st = { name, stage, def, cells, last, cur: -1, W: 0, H: 0 };
    const measure = () => { st.W = stage.clientWidth; st.H = stage.clientHeight; st.U = Math.min(st.W, st.H) / 100; stage.style.setProperty('--u', st.U + 'px'); };
    measure();
    st.place = (k, p) => {
      const L = last[k] = { ...last[k], dx: 0, dy: 0, ...p }; const sz = L.s * st.U * 1.4, hz = sz * 1.16;
      const el = cells[k];
      el.style.width = sz + 'px'; el.style.height = hz + 'px';
      el.style.transform = `translate(${L.x / 100 * st.W + (L.dx || 0) * st.U - sz / 2}px, ${L.y / 100 * st.H + (L.dy || 0) * st.U - hz / 2}px)`;
      el.style.opacity = L.o; el.style.backgroundColor = COL[L.c] || COL.l;
    };
    st.show = n => {
      if (n === st.cur && !st.force) return; st.force = false; st.cur = n;
      const S = def.S[n];
      cells.forEach((_, k) => st.place(k, S.cells(k)));
      // labels
      labelsEl.innerHTML = '';
      (S.labels || []).forEach(l => {
        const d = document.createElement('div'); d.className = 'lbl ' + (l.cls || ''); if (l.html) d.innerHTML = l.html; else d.textContent = l.t; if (l.id) d.id = l.id;
        d.style.left = `calc(${l.x}% + ${(l.dx || 0) * st.U}px)`; d.style.top = `calc(${l.y}% + ${(l.dy || 0) * st.U}px)`;
        if (l.w) { d.style.width = l.w + '%'; if (l.h) d.style.height = l.h + '%'; }
        if (l.tag) { const s = document.createElement('span'); s.textContent = l.tag; d.appendChild(s); }
        labelsEl.appendChild(d);
      });
      (S.legend || []).forEach(([c, x, y]) => { const d = document.createElement('div'); d.className = 'lbl'; d.style.cssText = `left:${x}%;top:${y}%;width:10px;height:12px;background:${COL[c]};clip-path:var(--rh)`; labelsEl.appendChild(d); });
      requestAnimationFrame(() => $$('.lbl', labelsEl).forEach(d => d.classList.add('on')));
      // wires
      wires.setAttribute('viewBox', `0 0 ${st.W} ${st.H}`);
      wires.innerHTML = (S.wires || []).map(w => `<path class="${w.cls || ''}" d="M${w.d.map(([x, y]) => `${x / 100 * st.W},${y / 100 * st.H}`).join(' L')}"/>`).join('');
      $$('path', wires).forEach(p => { const len = p.getTotalLength(); p.style.setProperty('--len', len); requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('on'))); });
      // real screens / overlays
      $$('[data-shot]', stage).forEach(s => s.classList.toggle('on', +s.dataset.shot === n));
      cellsEl.classList.toggle('scrub', !!S.scrub);
      if (S.scrub) st.scrub?.(st.p || 0);
    };
    addEventListener('resize', () => { measure(); st.force = true; const n = st.cur; st.cur = -1; if (n >= 0) st.show(n); });
    stages[name] = st;
  });

  // the ED patient walks as you scroll
  const edMins = [0, 12, 38, 61, 118, 151];
  if (stages.ed) stages.ed.scrub = p => {
    const st = stages.ed; st.p = p; if (st.cur !== 0) return;
    const t = p * 4, k = Math.min(3, Math.floor(t)), f = t - k;
    const g = clamp((f - .4) / .6), e = g * g * (3 - 2 * g);
    const x = DESKS[k] + (DESKS[k + 1] - DESKS[k]) * e;
    st.place(20, { x, y: DESK_Y - 13 });
    for (let d = 0; d < 20; d++) { const desk = Math.floor(d / 4); const here = (desk === k && e < .5) || (desk === k + 1 && e >= .5); st.place(d, { c: here ? 'l' : 'd' }); }
    const m = Math.round(edMins[k] + (edMins[k + 1] - edMins[k]) * (k === 3 && f > .4 ? e : f));
    const c = $('#edclock'); if (c) c.textContent = m;
  };


  // ---------- screen tours: the view moves to the part each step describes ----------
  const screenTours = new Map();
  $$('.screen.tour').forEach(fig => {
    const views = JSON.parse(fig.dataset.views), imgs = $$('.view img', fig), view = $('.view', fig), focus = $('.focus', fig), glass = $('.glass', fig);
    let cur = -1;
    // the whole page is always visible; on a tall page the view scrolls, like the page itself would
    const apply = (k, instant) => {
      cur = k; const [im, x0, y0, x1, y1] = views[k];
      imgs.forEach((el, i) => el.hidden = i !== im);
      const img = imgs[im], ar = (img.naturalHeight || 1000) / (img.naturalWidth || 1600);
      const W = glass.clientWidth, H = glass.clientHeight, ih = W * ar;
      const cy = (y0 + y1) / 2 * ih;
      const ty = Math.min(0, Math.max(H - ih, H / 2 - cy));
      view.style.transition = instant ? 'none' : '';
      view.style.transform = `translateY(${ty}px)`;
      const fl = Math.max(3, x0 * W), ft = Math.max(3, ty + y0 * ih), fr = Math.min(W - 3, x1 * W), fb = Math.min(H - 3, ty + y1 * ih);
      focus.style.left = fl + 'px'; focus.style.top = ft + 'px'; focus.style.width = (fr - fl) + 'px'; focus.style.height = (fb - ft) + 'px';
    };
    imgs.forEach(im => im.complete || im.addEventListener('load', () => cur >= 0 && apply(cur, true)));
    addEventListener('resize', () => cur >= 0 && apply(cur, true));
    screenTours.set(fig.closest('.chapter').id, { apply, get cur() { return cur; } });
    apply(0, true);
  });
  // steps drive the stage: the lit step is the one whose text is nearest the reading line
  const tours = $$('.chapter').map(ch => ({ ch, st: stages[ch.id], steps: $$('.step', ch), cur: 0 })).filter(t => t.st);
  tours.forEach(t => { t.st.show(+t.steps[0].dataset.step); t.steps[0].classList.add('on'); });
  const pickSteps = () => {
    const vh = innerHeight, line = innerWidth <= 900 ? vh * 0.68 : vh * 0.5;
    tours.forEach(t => {
      const r = t.ch.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      let best = t.cur, bd = Infinity;
      t.steps.forEach((s, k) => {
        const body = s.firstElementChild.getBoundingClientRect(), last = s.lastElementChild.getBoundingClientRect();
        const top = body.top, bot = last.bottom;
        const d = line < top ? top - line : line > bot ? line - bot : 0;   // 0 while the line is inside the text
        if (d < bd) { bd = d; best = k; }
      });
      if (best !== t.cur || !t.steps[best].classList.contains('on')) {
        t.cur = best; t.steps.forEach((s, k) => s.classList.toggle('on', k === best));
        const step = t.steps[best]; t.st.show(+step.dataset.step);
        if (step.dataset.view != null) screenTours.get(t.ch.id)?.apply(+step.dataset.view);
      }
    });
  };
  let ticking = false;
  const queuePick = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; pickSteps(); }); } };
  lenis ? lenis.on('scroll', queuePick) : addEventListener('scroll', queuePick, { passive: true });
  addEventListener('resize', queuePick); pickSteps();
  const tall = $('#ed .step.tall');
  const onScroll = () => {
    if (!tall || !stages.ed) return;
    const r = tall.getBoundingClientRect(), vh = innerHeight;
    const p = clamp((vh * .55 - r.top - vh * .15) / (r.height - vh * .55));
    stages.ed.scrub(p);
  };
  lenis ? lenis.on('scroll', onScroll) : addEventListener('scroll', onScroll, { passive: true });

  // the Moanis lab
  const accEl = $('#acc'); let shown = 67;
  $$('.lab input[name="credit"]').forEach(inp => inp.addEventListener('change', () => {
    credit = +inp.value;
    const st = stages.moanis; st.force = true; const n = st.cur; st.cur = -1; st.show(n);
    const goal = Math.round(TASKS.reduce((a, t) => a + (t === 'ok' ? 1 : t === 'rep' ? credit : 0), 0) / TASKS.length * 100);
    if (calm) { accEl.textContent = goal + '%'; shown = goal; return; }
    const from = shown, t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 650); shown = Math.round(from + (goal - from) * (1 - Math.pow(1 - k, 3))); accEl.textContent = shown + '%'; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }));

  // questions light up as you read them, and stay lit
  const qio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('lit'); }), { rootMargin: '0px 0px -38% 0px' });
  $$('.qlist li').forEach(li => qio.observe(li));

  // ---------- screens: click to enlarge ----------
  const viewer = $('#viewer'), vimg = $('#viewer-img');
  $$('.shots').forEach(btn => btn.addEventListener('click', () => {
    const im = $('img', btn); vimg.src = im.src; vimg.alt = im.alt; viewer.showModal(); lenis?.stop();
  }));
  const closeViewer = () => { viewer.close(); lenis?.start(); };
  $('[data-close]', viewer).addEventListener('click', closeViewer);
  viewer.addEventListener('click', e => { if (e.target === viewer) closeViewer(); });
  viewer.addEventListener('close', () => lenis?.start());

  // ---------- light and dark ----------
  // ---------- the project covers play only while they are on screen ----------
  const covers = [...document.querySelectorAll('.cover')];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)), { threshold: 0.2 });
    covers.forEach(c => io.observe(c));
  } else covers.forEach(c => c.classList.add('live'));
  // the NajmTech drone takes one flight the first time it is seen, then lands; hovering the card sends it up again
  const najm = $('.cover-najm');
  if (najm) {
    let flying = false;
    const fly = () => { if (flying) return; flying = true; najm.classList.remove('fly'); void najm.offsetWidth; najm.classList.add('fly'); };
    najm.addEventListener('animationend', e => { if (e.animationName === 'nj-flight') flying = false; });
    if ('IntersectionObserver' in window) {
      const once = new IntersectionObserver(es => { if (es[0].isIntersecting) { fly(); once.disconnect(); } }, { threshold: 0.6 });
      once.observe(najm);
    }
    (najm.closest('a, li') || najm).addEventListener('pointerenter', fly);
  }

  // ---------- the side panel folds away, and comes back ----------
  const foldBtn = $('#fold');
  const syncFold = () => { const f = document.documentElement.classList.contains('fold'); foldBtn.setAttribute('aria-pressed', f); foldBtn.setAttribute('aria-label', f ? 'Show the side panel' : 'Hide the side panel'); };
  foldBtn.addEventListener('click', () => {
    const f = document.documentElement.classList.toggle('fold');
    try { localStorage.setItem('rail', f ? 'fold' : 'open'); } catch (e) {}
    syncFold(); setTimeout(() => dispatchEvent(new Event('resize')), calm ? 0 : 420);
  });
  syncFold();

  const themeBtn = $('#theme');
  const syncTheme = () => { const light = document.documentElement.dataset.theme === 'light'; themeBtn.textContent = light ? 'Dark' : 'Light'; themeBtn.setAttribute('aria-label', light ? 'Switch to the dark version' : 'Switch to the light version'); };
  themeBtn.addEventListener('click', () => {
    const light = document.documentElement.dataset.theme !== 'light';
    if (light) document.documentElement.dataset.theme = 'light'; else delete document.documentElement.dataset.theme;
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) {}
    syncTheme(); document.dispatchEvent(new Event('themechange'));
  });
  syncTheme();

  // ---------- copy email ----------
  $('#copy').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText('Latifah.alhafith@gmail.com'); e.target.textContent = 'Copied'; }
    catch { e.target.textContent = 'Select it above'; }
    setTimeout(() => e.target.textContent = 'Copy', 2000);
  });
})();
