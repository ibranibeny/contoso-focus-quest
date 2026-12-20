// Focus Quest L400 guide: players, live CI status, small helpers.
import { DIAGRAMS, LOOP } from './diagrams.js?v=20261220b';

const SVG = 'http://www.w3.org/2000/svg';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('still');

function el(tag, attrs = {}, ...kids) {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
  for (const k of kids) if (k != null) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  return e;
}
function html(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids) if (k != null) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  return e;
}

// ---------- top bar: active section + reading progress ----------
function initToc() {
  const links = $$('.toc a');
  const targets = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const bar = $('.progress');
  if (!bar && !links.length) return;
  const onScroll = () => {
    const h = document.documentElement;
    if (bar) bar.style.width = `${(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100}%`;
    let current = targets[0];
    for (const t of targets) if (t.getBoundingClientRect().top < 120) current = t;
    for (const a of links) a.classList.toggle('active', a.getAttribute('href') === `#${current?.id}`);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ---------- copy buttons ----------
function initCopy() {
  for (const head of $$('.codehead')) {
    const pre = head.nextElementSibling;
    const btn = html('button', { class: 'copy', type: 'button', 'aria-label': `Copy ${head.dataset.file ?? 'code'}` }, 'Copy');
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(pre.innerText); btn.textContent = 'Copied'; } catch { btn.textContent = 'Select and copy'; }
      setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
    });
    head.append(btn);
  }
}

// ---------- geometry ----------
function boxOf(n) { return { cx: n.x, cy: n.y, hw: (n.w ?? 132) / 2, hh: (n.h ?? 62) / 2 }; }
function boundary(b, tx, ty) {
  const dx = tx - b.cx; const dy = ty - b.cy;
  if (!dx && !dy) return [b.cx, b.cy];
  const t = Math.min(dx ? b.hw / Math.abs(dx) : Infinity, dy ? b.hh / Math.abs(dy) : Infinity);
  return [b.cx + dx * t, b.cy + dy * t];
}
function edgePath(e, nodes) {
  if (e.d) return e.d;
  const a = nodes[e.from]; const b = nodes[e.to];
  const via = e.via ?? [];
  const first = via[0] ?? [b.x, b.y];
  const last = via.at(-1) ?? [a.x, a.y];
  const p0 = boundary(boxOf(a), first[0], first[1]);
  const p1 = boundary(boxOf(b), last[0], last[1]);
  return `M${[p0, ...via, p1].map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L')}`;
}

// ---------- generic flow player ----------
function flowPlayer(root, d) {
  const nodes = Object.fromEntries(d.nodes.map((n) => [n.id, n]));
  const svg = el('svg', { viewBox: `0 0 ${d.w} ${d.h}`, role: 'img', 'aria-labelledby': `${d.id}-title` },
    el('title', { id: `${d.id}-title` }, d.title));
  const defs = el('defs');
  for (const [k, c] of [['n', '#b7c0d6'], ['on', '#0078d4'], ['agent', '#7a3fd1'], ['human', '#c2570c'], ['signal', '#0a7d55'], ['bad', '#b42318']]) {
    defs.append(el('marker', { id: `${d.id}-a-${k}`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
      el('path', { d: 'M0,0 L10,5 L0,10 z', fill: c })));
  }
  svg.append(defs);
  for (const z of d.zones ?? []) {
    svg.append(el('g', { class: `zone ${z.cls ?? ''}` },
      el('rect', { x: z.x, y: z.y, width: z.w, height: z.h, rx: 14 })));
  }
  const edgeEls = {};
  for (const e of d.edges) {
    const path = el('path', { d: edgePath(e, nodes), 'marker-end': `url(#${d.id}-a-n)` });
    const g = el('g', { class: `edge k-${e.k ?? 'on'}`, 'data-id': e.id }, path);
    if (e.label) {
      const [lx, ly] = e.lp ?? [0, 0];
      g.append(el('text', { x: lx, y: ly, 'text-anchor': 'middle' }, e.label));
    }
    edgeEls[e.id] = g;
    svg.append(g);
  }
  // Lane names go above the arrows, with a halo in the lane colour, so a crossing arrow never hides them.
  for (const z of d.zones ?? []) svg.append(el('g', { class: `zone-label ${z.cls ?? ''}` }, el('text', { x: z.x + 12, y: z.y + 20 }, z.label)));
  const nodeEls = {};
  for (const n of d.nodes) {
    const w = n.w ?? 132; const h = n.h ?? 62;
    const g = el('g', { class: `node kind-${n.kind ?? 'svc'}`, 'data-id': n.id, transform: `translate(${n.x - w / 2},${n.y - h / 2})` });
    g.append(el('rect', { class: 'box', width: w, height: h, rx: n.kind === 'signal' ? 18 : 12 }));
    let tx = 12;
    if (n.icon) { g.append(el('image', { href: n.icon, x: 10, y: (h - 30) / 2, width: 30, height: 30 })); tx = 48; }
    else if (n.glyph) { g.append(glyph(n.glyph, 10, (h - 28) / 2)); tx = 46; }
    const lines = String(n.label).split('\n');
    const sub = n.sub ? String(n.sub).split('\n') : [];
    const total = lines.length * 15 + sub.length * 13;
    let y = h / 2 - total / 2 + 12;
    for (const line of lines) { g.append(el('text', { class: 'l', x: tx, y }, line)); y += 15; }
    for (const line of sub) { g.append(el('text', { class: 's', x: tx, y: y - 1 }, line)); y += 13; }
    nodeEls[n.id] = g;
    svg.append(g);
  }
  // place edge labels at the path midpoint once paths exist in the DOM
  const stage = html('div', { class: 'stage' }, svg);
  const side = html('div', { class: 'side', 'aria-live': 'polite' });
  const dots = html('div', { class: 'dots', role: 'group', 'aria-label': 'Steps' });
  const body = html('div', { class: 'player-body' }, stage, side);
  const legend = html('div', { class: 'player-legend' }, ...(d.legend ?? []).map(([cls, txt]) => html('span', { class: `pill ${cls}` }, txt)));
  const head = html('div', { class: 'player-head' }, html('h4', {}, d.title), legend);
  root.classList.add('player');
  if (d.wide) root.classList.add('wide');
  root.append(head, body, dots);

  // Fit every label to its box with this reader's fonts: shrink by up to 15 %, then condense what is left.
  for (const n of d.nodes) {
    const w = n.w ?? 132;
    for (const t of nodeEls[n.id].querySelectorAll('text')) {
      const room = w - 8 - Number(t.getAttribute('x'));
      const len = t.getComputedTextLength();
      if (!(len > room)) continue;
      const size = parseFloat(getComputedStyle(t).fontSize);
      t.style.fontSize = `${(size * Math.max(0.85, room / len)).toFixed(2)}px`;
      if (t.getComputedTextLength() > room) { t.setAttribute('textLength', String(room)); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
    }
  }

  for (const e of d.edges) {
    if (!e.label || e.lp) continue;
    const p = edgeEls[e.id].querySelector('path');
    const L = p.getTotalLength();
    const m = p.getPointAtLength(L / 2);
    const t = edgeEls[e.id].querySelector('text');
    t.setAttribute('x', m.x.toFixed(1));
    t.setAttribute('y', (m.y - 6).toFixed(1));
  }

  let i = -1; let timer = null; let raf = null; let looping = false; const packets = [];
  // data-autoplay: loops while on screen; the first click on any control hands the player to the reader for good.
  const own = () => { looping = false; if (root.dataset.autoplay !== undefined) { root.dataset.autoplay = 'off'; side.setAttribute('aria-live', 'polite'); } };
  const stepBtns = d.steps.map((s, k) => html('button', { class: 'dot', type: 'button', 'aria-label': `Step ${k + 1}: ${s.t}`, onclick: () => { own(); stop(); show(k); } }, String(k + 1)));
  dots.append(...stepBtns);
  const playBtn = html('button', { class: 'btn small', type: 'button', onclick: () => { const was = timer; own(); if (was) stop(); else play(); } }, '▶ Play');
  const controls = html('div', { class: 'controls' },
    html('button', { class: 'btn small', type: 'button', 'aria-label': 'Previous step', onclick: () => { own(); stop(); show(Math.max(0, i - 1)); } }, '◀'),
    playBtn,
    html('button', { class: 'btn small', type: 'button', 'aria-label': 'Next step', onclick: () => { own(); stop(); show(Math.min(d.steps.length - 1, i + 1)); } }, '▶▶'),
    html('button', { class: 'btn small', type: 'button', onclick: () => { own(); stop(); reset(); } }, 'Show all'));

  function clearPackets() { for (const p of packets.splice(0)) p.el.remove(); cancelAnimationFrame(raf); }
  function animatePackets() {
    if (reduce() || !packets.length) return;
    const t0 = performance.now();
    const tick = (t) => {
      for (const p of packets) {
        const L = p.path.getTotalLength();
        const f = (((t - t0) / p.dur) + p.offset) % 1;
        const pt = p.path.getPointAtLength(f * L);
        p.el.setAttribute('cx', pt.x); p.el.setAttribute('cy', pt.y);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  function reset() {
    i = -1;
    root.classList.remove('has-step');
    for (const g of Object.values(nodeEls)) g.classList.remove('on');
    for (const g of Object.values(edgeEls)) { g.classList.remove('on'); g.querySelector('path').setAttribute('marker-end', `url(#${d.id}-a-n)`); }
    for (const b of stepBtns) b.removeAttribute('aria-current');
    clearPackets();
    side.replaceChildren(...[
      html('p', { class: 'step-no' }, `${d.steps.length} steps`),
      html('h5', {}, d.intro?.t ?? 'Press Play or pick a step'),
      html('div', { class: 'x', html: d.intro?.x ?? '' }),
      controls].filter(Boolean));
  }
  function show(k) {
    i = k;
    const s = d.steps[k];
    root.classList.add('has-step');
    const onN = new Set(s.n ?? []); const onE = new Set(s.e ?? []);
    for (const [id, g] of Object.entries(nodeEls)) g.classList.toggle('on', onN.has(id));
    clearPackets();
    for (const [id, g] of Object.entries(edgeEls)) {
      const on = onE.has(id);
      g.classList.toggle('on', on);
      const e = d.edges.find((x) => x.id === id);
      const path = g.querySelector('path');
      path.setAttribute('marker-end', `url(#${d.id}-a-${on ? (['agent', 'human', 'signal', 'bad'].includes(e.k) ? e.k : 'on') : 'n'})`);
      if (on) {
        const c = el('circle', { class: `packet k-${e.k ?? 'on'}`, r: 5.5 });
        svg.append(c);
        packets.push({ el: c, path, dur: 1800 + Math.random() * 400, offset: 0 });
      }
    }
    // Narrow screens scroll the stage sideways: keep the active part of the diagram in view.
    if (onN.size && stage.scrollWidth > stage.clientWidth + 4) {
      const xs = d.nodes.filter((n) => onN.has(n.id)).map((n) => n.x);
      const scale = svg.getBoundingClientRect().width / d.w;
      const left = ((Math.min(...xs) + Math.max(...xs)) / 2) * scale - stage.clientWidth / 2;
      stage.scrollTo({ left: Math.max(0, left), behavior: reduce() ? 'auto' : 'smooth' });
    }
    animatePackets();
    stepBtns.forEach((b, j) => (j === k ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    const dl = s.dl ? html('dl', {}, ...s.dl.flatMap(([a, b]) => [html('dt', {}, a), html('dd', { html: b })])) : null;
    side.replaceChildren(...[
      html('p', { class: 'step-no' }, `Step ${k + 1} of ${d.steps.length}`, s.g ? ' · ' : '', s.g ? html('span', { class: `pill ${s.g}` }, { ok: 'Verified in CI', doc: 'Documented', poc: 'PoC', design: 'Guide design', blueprint: 'Blueprint', human: 'Human gate', person: 'You', no: 'Failure path', agent: 'Agent', platform: 'Platform', signal: 'Signal' }[s.g] ?? s.g) : null),
      html('h5', {}, s.t), html('div', { class: 'x', html: s.x }), dl, controls].filter(Boolean));
  }
  function play(loop = false) {
    looping = loop;
    playBtn.textContent = '❚❚ Pause';
    if (i >= d.steps.length - 1) i = -1;
    show(i + 1);
    timer = setInterval(() => {
      if (looping && reduce()) { stop(); return; }
      if (i >= d.steps.length - 1) { if (looping) reset(); else stop(); return; }
      show(i + 1);
    }, d.speed ?? 5200);
  }
  function stop() { clearInterval(timer); timer = null; playBtn.textContent = '▶ Play'; }
  reset();
  if (root.dataset.autoplay !== undefined) {
    // Reserve the tallest step's height so the page below does not move while it plays.
    let tallest = side.scrollHeight;
    for (let k = 0; k < d.steps.length; k += 1) { show(k); tallest = Math.max(tallest, side.scrollHeight); }
    reset();
    stage.scrollLeft = 0;
    side.style.minHeight = `${tallest}px`;
    side.setAttribute('aria-live', 'off');
    let visible = false;
    const sync = () => {
      if (root.dataset.autoplay === 'off') return;
      if (visible && !reduce()) { if (!timer) play(true); } else if (timer) stop();
    };
    new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; sync(); }, { threshold: 0.3 }).observe(root);
    addEventListener('fq-motion', sync);
  }
  return { show, play, stop };
}

// Small GitHub-style glyphs (simple shapes, labelled in the diagram)
function glyph(name, x, y) {
  const g = el('g', { transform: `translate(${x},${y})` });
  const c = '#24292f';
  const add = (...k) => k.forEach((n) => g.append(n));
  const circle = (cx, cy, r, extra = {}) => el('circle', { cx, cy, r, fill: 'none', stroke: c, 'stroke-width': 2.2, ...extra });
  switch (name) {
    case 'issue': add(circle(14, 14, 11), el('circle', { cx: 14, cy: 14, r: 3, fill: c })); break;
    case 'pr': add(circle(7, 6, 3.5), circle(7, 22, 3.5), circle(21, 22, 3.5), el('path', { d: 'M7 9.5V18.5 M21 18.5V12 Q21 7 16 7 H11', fill: 'none', stroke: c, 'stroke-width': 2.2 })); break;
    case 'actions': add(circle(14, 14, 11), el('path', { d: 'M11 9 L19 14 L11 19 Z', fill: c })); break;
    case 'agent': add(el('rect', { x: 3, y: 7, width: 22, height: 16, rx: 7, fill: 'none', stroke: '#7a3fd1', 'stroke-width': 2.2 }), el('circle', { cx: 10, cy: 15, r: 2.2, fill: '#7a3fd1' }), el('circle', { cx: 18, cy: 15, r: 2.2, fill: '#7a3fd1' }), el('path', { d: 'M14 7V3', stroke: '#7a3fd1', 'stroke-width': 2.2 })); break;
    case 'human': add(el('circle', { cx: 14, cy: 9, r: 5, fill: 'none', stroke: '#c2570c', 'stroke-width': 2.2 }), el('path', { d: 'M4 26 Q4 16 14 16 Q24 16 24 26', fill: 'none', stroke: '#c2570c', 'stroke-width': 2.2 })); break;
    case 'child': add(el('circle', { cx: 14, cy: 10, r: 6, fill: '#ffd9b8', stroke: '#c4600a', 'stroke-width': 2 }), el('path', { d: 'M6 26 Q6 18 14 18 Q22 18 22 26', fill: '#ffe3b0', stroke: '#c4600a', 'stroke-width': 2 })); break;
    case 'device': add(el('rect', { x: 6, y: 2, width: 16, height: 25, rx: 3.5, fill: 'none', stroke: c, 'stroke-width': 2.2 }), el('circle', { cx: 14, cy: 23, r: 1.4, fill: c })); break;
    case 'repo': add(el('path', { d: 'M6 4 H22 V24 H9 Q6 24 6 21 Z M6 20 Q6 18 9 18 H22', fill: 'none', stroke: c, 'stroke-width': 2.2 })); break;
    case 'pages': add(el('path', { d: 'M7 3 H17 L22 8 V25 H7 Z M17 3 V8 H22', fill: 'none', stroke: c, 'stroke-width': 2.2 }), el('path', { d: 'M11 14 H18 M11 18 H18', stroke: c, 'stroke-width': 2 })); break;
    case 'shield': add(el('path', { d: 'M14 3 L23 7 V14 Q23 22 14 26 Q5 22 5 14 V7 Z', fill: 'none', stroke: c, 'stroke-width': 2.2 }), el('path', { d: 'M10 14 L13 17 L18 11', fill: 'none', stroke: '#0a7d55', 'stroke-width': 2.4 })); break;
    case 'review': add(el('path', { d: 'M4 6 H24 V19 H13 L8 24 V19 H4 Z', fill: 'none', stroke: c, 'stroke-width': 2.2 }), el('path', { d: 'M9 12 H19', stroke: c, 'stroke-width': 2 })); break;
    case 'spec': add(el('path', { d: 'M7 3 H21 V25 H7 Z', fill: 'none', stroke: '#0067b8', 'stroke-width': 2.2 }), el('path', { d: 'M10 9 H18 M10 13 H18 M10 17 H15', stroke: '#0067b8', 'stroke-width': 2 })); break;
    case 'gherkin': add(el('ellipse', { cx: 14, cy: 15, rx: 8, ry: 11, fill: '#b9efc9', stroke: '#0a7d55', 'stroke-width': 2 }), el('path', { d: 'M10 10 L10 20 M14 8 L14 22 M18 10 L18 20', stroke: '#0a7d55', 'stroke-width': 1.6 })); break;
    case 'signal': add(el('path', { d: 'M3 14 H8 L11 6 L16 22 L19 14 H25', fill: 'none', stroke: '#0a7d55', 'stroke-width': 2.4 })); break;
    case 'gate': add(el('rect', { x: 5, y: 12, width: 18, height: 13, rx: 3, fill: 'none', stroke: '#c2570c', 'stroke-width': 2.2 }), el('path', { d: 'M9 12 V8 Q9 3 14 3 Q19 3 19 8 V12', fill: 'none', stroke: '#c2570c', 'stroke-width': 2.2 })); break;
    case 'storage': add(el('ellipse', { cx: 14, cy: 7, rx: 9, ry: 4, fill: 'none', stroke: c, 'stroke-width': 2.2 }), el('path', { d: 'M5 7 V21 Q5 25 14 25 Q23 25 23 21 V7 M5 14 Q5 18 14 18 Q23 18 23 14', fill: 'none', stroke: c, 'stroke-width': 2.2 })); break;
    default: add(circle(14, 14, 11));
  }
  return g;
}

// ---------- SDLC loop ----------
function loopPlayer(root) {
  if (!root) return;
  const R = 190; const cx = 260; const cy = 250;
  const svg = el('svg', { viewBox: '-50 0 620 500', role: 'group', 'aria-label': 'The agentic SDLC loop. Choose a stage.' });
  const defs = el('defs', {}, el('linearGradient', { id: 'ringGrad', x1: 0, y1: 0, x2: 1, y2: 1 },
    el('stop', { offset: 0, 'stop-color': '#0078d4' }), el('stop', { offset: 1, 'stop-color': '#7a3fd1' })));
  svg.append(defs, el('circle', { class: 'ring', cx, cy, r: R }), el('circle', { class: 'ring-flow', cx, cy, r: R, transform: `rotate(-90 ${cx} ${cy})` }));
  svg.append(el('g', { class: 'center' },
    el('text', { x: cx, y: cy - 8, 'text-anchor': 'middle' }, 'Agents do the work'),
    el('text', { x: cx, y: cy + 14, 'text-anchor': 'middle', class: 's' }, 'Signals move it · Humans decide')));
  const groups = LOOP.map((s, k) => {
    const a = (-90 + (360 / LOOP.length) * k) * (Math.PI / 180);
    const x = cx + R * Math.cos(a); const y = cy + R * Math.sin(a);
    const lx = cx + (R + 0) * Math.cos(a); const ly = cy + (R + 0) * Math.sin(a);
    const g = el('g', { class: 'st', tabindex: 0, role: 'button', 'aria-label': `Stage ${k + 1}: ${s.name}` },
      el('circle', { class: 'bg', cx: x, cy: y, r: 30 }),
      el('text', { class: 'n', x, y: y + 5, 'text-anchor': 'middle' }, String(k + 1)));
    const below = Math.sin(a) > 0.2; const right = Math.cos(a) > 0.3; const left = Math.cos(a) < -0.3;
    const tx = right ? lx + 38 : left ? lx - 38 : lx;
    const ty = below ? ly + 48 : Math.sin(a) < -0.8 ? ly - 40 : ly + 4;
    g.append(el('text', { class: 'lbl', x: tx, y: ty, 'text-anchor': right ? 'start' : left ? 'end' : 'middle' }, s.short));
    g.addEventListener('click', () => { stopTour(); select(k); });
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stopTour(); select(k); } });
    svg.append(g);
    return g;
  });
  const card = $('#loopCard');
  let tour = null;
  function select(k) {
    groups.forEach((g, j) => g.classList.toggle('on', j === k));
    const s = LOOP[k];
    card.innerHTML = `<p class="kicker">Stage ${k + 1} of ${LOOP.length}</p><h3>${s.name}</h3>${s.rows.map(([a, b]) => `<div class="row"><b>${a}</b><div>${b}</div></div>`).join('')}`;
  }
  function stopTour() { clearInterval(tour); tour = null; $('#loopTour').textContent = '▶ Play the loop'; }
  $('#loopTour').addEventListener('click', () => {
    if (tour) { stopTour(); return; }
    let k = groups.findIndex((g) => g.classList.contains('on'));
    select(k = (k + 1) % LOOP.length);
    $('#loopTour').textContent = '❚❚ Pause';
    tour = setInterval(() => { select(k = (k + 1) % LOOP.length); if (k === LOOP.length - 1) stopTour(); }, 6000);
  });
  root.append(svg);
  select(0);
}

// ---------- example mapping ----------
function initExampleMap() {
  const board = $('#emap');
  if (!board) return;
  const cards = $$('.ecard', board).filter((c) => !c.classList.contains('story'));
  $('#emapPlay')?.addEventListener('click', () => {
    board.classList.add('hidden-cards');
    cards.forEach((c) => c.classList.add('pending'));
    cards.forEach((c, k) => setTimeout(() => c.classList.remove('pending'), reduce() ? 0 : 450 * (k + 1)));
  });
}

// ---------- evidence filter ----------
function initFilters() {
  for (const box of $$('[data-filter-for]')) {
    const table = $(`#${box.dataset.filterFor}`);
    for (const b of $$('button', box)) {
      b.addEventListener('click', () => {
        for (const x of $$('button', box)) x.setAttribute('aria-pressed', String(x === b));
        const v = b.dataset.v;
        for (const tr of $$('tbody tr', table)) tr.hidden = v !== 'all' && !tr.dataset.tags.split(' ').includes(v);
      });
    }
  }
}

// ---------- screenshots lightbox ----------
function initLightbox() {
  const dlg = $('#lightbox');
  if (!dlg) return;
  const img = $('img', dlg);
  for (const im of $$('.shot img')) {
    im.addEventListener('click', () => { img.src = im.src; img.alt = im.alt; dlg.showModal(); });
    im.setAttribute('tabindex', '0');
    im.addEventListener('keydown', (e) => { if (e.key === 'Enter') im.click(); });
  }
  $('button', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}

// ---------- live phone ----------
function initPhone() {
  const frame = $('#liveApp');
  if (!frame) return;
  const base = frame.dataset.src;
  // The demo keeps its sample data under its own key (see app/js/main.js), so a
  // visitor's real Focus Quest data on this device is never touched.
  const load = (lang) => { frame.src = `${base}?demo=1&reset=1&lang=${lang}&t=${Date.now()}#/home`; };
  $('#phoneReset')?.addEventListener('click', () => {
    load($('#phoneLang').dataset.lang);
  });
  $('#phoneLang')?.addEventListener('click', (e) => {
    const b = e.currentTarget;
    b.dataset.lang = b.dataset.lang === 'en' ? 'id' : 'en';
    b.textContent = b.dataset.lang === 'en' ? 'Switch demo to Bahasa Indonesia' : 'Switch demo to English';
    load(b.dataset.lang);
  });
  // Load lazily when the phone scrolls into view.
  const io = new IntersectionObserver((entries) => {
    if (entries.some((x) => x.isIntersecting)) { io.disconnect(); if (!frame.src) load('en'); }
  }, { rootMargin: '300px' });
  io.observe(frame);
}

// ---------- live CI evidence ----------
async function fetchText(url) { const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error(r.status); return r.text(); }
function countJunit(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const cases = [...doc.getElementsByTagName('testcase')];
  const failed = cases.filter((c) => c.getElementsByTagName('failure').length || c.getElementsByTagName('error').length).length;
  const skipped = cases.filter((c) => c.getElementsByTagName('skipped').length).length;
  return { total: cases.length, failed, skipped, passed: cases.length - failed - skipped };
}
async function initLive() {
  if (!document.querySelector('#liveBdd, #liveUnit, #liveTrace, #liveCommit, #traceTable')) return;
  const set = (id, v) => { const n = document.getElementById(id); if (n) n.textContent = v; };
  try {
    const v = JSON.parse(await fetchText('version.json'));
    const sha = String(v.commit ?? '').slice(0, 7);
    const when = v.builtAt ? new Date(v.builtAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '';
    const a = document.getElementById('liveCommit');
    const repo = /^[\w.-]+\/[\w.-]+$/.test(v.repo ?? '') ? v.repo : 'ibranibeny/contoso-focus-quest';
    if (a && sha && sha !== 'local') { a.textContent = sha; a.href = `https://github.com/${repo}/commit/${v.commit}`; }
    if (v.run) { const r = document.getElementById('liveRun'); if (r) { r.href = `https://github.com/${repo}/actions/runs/${v.run}`; r.hidden = false; } }
    set('liveWhen', when);
  } catch { set('liveWhen', 'not deployed by CI yet'); }
  try { const b = countJunit(await fetchText('reports/bdd-junit.xml')); set('liveBdd', `${b.passed}/${b.total}`); document.getElementById('liveBdd')?.closest('.stat')?.classList.add('live'); } catch { /* keep snapshot */ }
  try { const u = countJunit(await fetchText('reports/unit-junit.xml')); set('liveUnit', `${u.passed}/${u.total}`); document.getElementById('liveUnit')?.closest('.stat')?.classList.add('live'); } catch { /* keep snapshot */ }
  try {
    const t = JSON.parse(await fetchText('reports/traceability.json'));
    const notBuilt = (r) => r.phase2 || r.planned;
    const p1 = t.requirements.filter((r) => !notBuilt(r));
    const covered = p1.filter((r) => r.scenarios.length > 0).length;
    set('liveTrace', `${covered}/${p1.length}`);
    document.getElementById('liveTrace')?.closest('.stat')?.classList.add('live');
    const body = document.querySelector('#traceTable tbody');
    if (body) {
      body.replaceChildren(...t.requirements.map((r) => {
        const tr = document.createElement('tr');
        const status = notBuilt(r) ? (r.wip.length ? (r.planned ? 'Planned' : 'Specified (@wip)') : 'Gap') : (r.scenarios.length ? 'Covered' : 'Gap');
        tr.innerHTML = `<td><code>${r.id}</code></td><td>${r.text.replace(/</g, '&lt;')}</td><td class="num">${r.scenarios.length}</td><td class="num">${r.wip.length}</td><td class="num">${r.unit}</td><td>${status === 'Covered' ? '<span class="pill ok">Covered</span>' : status === 'Gap' ? '<span class="pill no">Gap</span>' : `<span class="pill poc">${status === 'Planned' ? 'Planned' : 'Specified'}</span>`}</td>`;
        return tr;
      }));
      set('traceSource', `Loaded from the CI report of this deployment (${new Date(t.generatedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}).`);
    }
  } catch { /* keep the snapshot table */ }
}

// ---------- motion toggle ----------
function initStill() {
  const b = $('#stillToggle');
  if (!b) return;
  const apply = (on) => { document.body.classList.toggle('still', on); b.setAttribute('aria-pressed', String(on)); };
  apply(localStorage.getItem('fq-guide-still') === '1');
  b.addEventListener('click', () => { const on = !document.body.classList.contains('still'); apply(on); localStorage.setItem('fq-guide-still', on ? '1' : '0'); dispatchEvent(new Event('fq-motion')); });
}

initToc();
initCopy();
initStill();
loopPlayer($('#loop'));
for (const box of $$('[data-diagram]')) if (DIAGRAMS[box.dataset.diagram]) flowPlayer(box, DIAGRAMS[box.dataset.diagram]);
initExampleMap();
initFilters();
initLightbox();
initPhone();
initLive();
