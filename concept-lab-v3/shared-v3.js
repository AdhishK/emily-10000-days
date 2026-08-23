const cfg = window.V3_CFG || {};
const M = window.DEMO_MILESTONES || [];
const universe = document.getElementById('universe');
const world = document.getElementById('world');
const pathSvg = document.getElementById('pathSvg');
const pathLine = document.getElementById('pathLine');
const dock = document.getElementById('milestoneDock');
const tip = document.getElementById('tip');

let targetDay = cfg.initialDay || 10000;
let currentDay = targetDay;
let zoom = cfg.zoom || 1.05;
let targetZoom = zoom;
let phase = 0;
const points = new Map();
const nodeEls = new Map();

const WORLD_W = 2400;
const WORLD_H = 1600;

function layoutPoint(day) {
  const t = (day - 1) / 9999;
  const mode = cfg.layout || 'river';
  if (mode === 'spiral') {
    const a = t * Math.PI * 16 + phase * 0.2;
    const r = 120 + t * 610;
    return [WORLD_W * 0.5 + Math.cos(a) * r, WORLD_H * 0.5 + Math.sin(a) * r * 0.7];
  }
  if (mode === 'helix') {
    return [140 + t * 2120, WORLD_H * 0.5 + Math.sin(t * 42 + phase) * 260 * (0.25 + 0.75 * t)];
  }
  if (mode === 'orbit') {
    const tr = 2 + Math.floor(t * 7);
    const a = t * Math.PI * 20 + phase * (tr % 2 ? 0.35 : -0.3);
    const r = 130 + tr * 80;
    return [WORLD_W * 0.5 + Math.cos(a) * r * 1.1, WORLD_H * 0.5 + Math.sin(a) * r * 0.78];
  }
  if (mode === 'zigzag') {
    const col = Math.floor(t * 18);
    const local = (t * 18) - col;
    const x = 120 + col * 120 + (col % 2 ? (1 - local) : local) * 110;
    const y = 190 + col * 70 + Math.sin(t * 28 + phase) * 40;
    return [x, y % (WORLD_H - 120) + 60];
  }
  if (mode === 'lattice') {
    const col = Math.floor(t * 36);
    const row = Math.floor((Math.sin(t * 60 + phase) * 0.5 + 0.5) * 20);
    return [100 + col * 60, 120 + row * 68];
  }
  if (mode === 'river') {
    return [100 + t * 2200, WORLD_H * 0.5 + Math.sin(t * 18 + phase) * 220 + Math.sin(t * 48 + phase * 0.6) * 70];
  }
  return [100 + t * 2200, WORLD_H * 0.5];
}

function rebuildGeometry() {
  phase += 0.01;
  for (const m of M) {
    points.set(m.day, layoutPoint(m.day));
  }
  let d = '';
  let first = true;
  for (let day = 1; day <= 10000; day += 22) {
    const [x, y] = layoutPoint(day);
    d += `${first ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)} `;
    first = false;
  }
  pathLine.setAttribute('d', d);
}

function colorFor(day) {
  if (day === 1) return '#f0b8d0';
  if (day === 10000) return '#ffd164';
  return '#9fc8ff';
}

function buildNodes() {
  for (const m of M) {
    const node = document.createElement('button');
    node.className = `node${m.day === 1 || m.day === 10000 ? ' m' : ''}`;
    node.innerHTML = '<span class="pulse"></span>';
    node.style.background = colorFor(m.day);
    node.addEventListener('click', () => setFocus(m.day, true));
    node.addEventListener('mouseenter', (e) => showTip(m, e.clientX, e.clientY));
    node.addEventListener('mousemove', (e) => moveTip(e.clientX, e.clientY));
    node.addEventListener('mouseleave', hideTip);
    world.appendChild(node);
    nodeEls.set(m.day, node);
  }
}

function positionNodes() {
  for (const m of M) {
    const p = points.get(m.day);
    if (!p) continue;
    const node = nodeEls.get(m.day);
    if (!node) continue;
    node.style.left = `${p[0]}px`;
    node.style.top = `${p[1]}px`;
    node.classList.toggle('active', m.day === Math.round(currentDay));
  }
}

function showTip(m, x, y) {
  if (!tip) return;
  tip.innerHTML = `<span class="i">${m.icon}</span><b>${m.label}</b><div class="sm">Day ${m.day.toLocaleString()} · ${m.date}</div>`;
  tip.classList.add('show');
  moveTip(x, y);
}
function moveTip(x, y) {
  if (!tip) return;
  tip.style.left = `${x + 12}px`;
  tip.style.top = `${y - 14}px`;
}
function hideTip() { if (tip) tip.classList.remove('show'); }

function buildDock() {
  if (!dock) return;
  dock.innerHTML = M.map((m) => `<button data-day="${m.day}"><span class="i">${m.icon}</span><span class="tx"><b>${m.label}</b>Day ${m.day.toLocaleString()}</span></button>`).join('');
  for (const b of dock.querySelectorAll('button')) {
    b.addEventListener('click', () => setFocus(Number(b.dataset.day), true));
  }
}

function syncDock(day) {
  if (!dock) return;
  for (const b of dock.querySelectorAll('button')) {
    b.classList.toggle('on', Number(b.dataset.day) === day);
  }
}

function setFocus(day, fromClick = false) {
  targetDay = day;
  syncDock(day);
  if (fromClick) {
    const targetSection = document.querySelector(`[data-focus-day="${day}"]`);
    if (targetSection) targetSection.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
  }
}

function nearestMilestone(day) {
  let best = M[0];
  for (const m of M) {
    if (Math.abs(m.day - day) < Math.abs(best.day - day)) best = m;
  }
  return best.day;
}

function updateByViewport() {
  const focusables = [...document.querySelectorAll('[data-focus-day]')];
  if (!focusables.length) return;
  const cx = innerWidth * 0.5;
  const cy = innerHeight * 0.5;
  let best = null;
  let bestDist = Infinity;
  for (const el of focusables) {
    const r = el.getBoundingClientRect();
    const ex = r.left + r.width * 0.5;
    const ey = r.top + r.height * 0.5;
    const d = Math.hypot(ex - cx, ey - cy);
    if (d < bestDist) {
      bestDist = d;
      best = el;
    }
  }
  if (!best) return;
  const day = Number(best.dataset.focusDay || '10000');
  targetDay = nearestMilestone(day);
  if (best.dataset.zoom) targetZoom = Number(best.dataset.zoom);
}

function applyTransform() {
  const p = points.get(Math.round(currentDay));
  if (!p) return;
  const x = innerWidth * 0.5 - p[0] * zoom;
  const y = innerHeight * 0.52 - p[1] * zoom;
  world.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
}

function animate() {
  rebuildGeometry();
  updateByViewport();
  currentDay += (targetDay - currentDay) * 0.08;
  zoom += (targetZoom - zoom) * 0.08;
  positionNodes();
  applyTransform();
  requestAnimationFrame(animate);
}

function setupHorizontal() {
  const hs = document.querySelector('.h-shell');
  if (!hs) return;
  hs.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      hs.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, { passive: false });
}

function boot() {
  buildNodes();
  buildDock();
  setupHorizontal();
  syncDock(targetDay);
  animate();
}

window.addEventListener('DOMContentLoaded', boot);
