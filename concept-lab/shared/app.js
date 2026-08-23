'use strict';

const TOTAL_DAYS = 10_000;
const option = window.OPTION_CONFIG || {};
const milestones = window.CONCEPT_MILESTONES || [];
const milestoneByDay = new Map(milestones.map((m) => [m.day, m]));

const canvas = document.getElementById('vizCanvas');
const ctx = canvas.getContext('2d');
const tooltip = document.getElementById('tooltip');
const tipIcon = document.getElementById('tipIcon');
const tipLabel = document.getElementById('tipLabel');
const tipDay = document.getElementById('tipDay');
const tipDate = document.getElementById('tipDate');

const heroTitle = document.getElementById('heroTitle');
const heroKicker = document.getElementById('heroKicker');
const heroSubtitle = document.getElementById('heroSubtitle');
const dayDial = document.getElementById('dayDial');
const dayReadout = document.getElementById('dayReadout');
const eraReadout = document.getElementById('eraReadout');
const randomBtn = document.getElementById('randomJump');
const chipsWrap = document.getElementById('chipWrap');
const milestoneGrid = document.getElementById('milestoneGrid');

const dpr = window.devicePixelRatio || 1;
const view = { w: 1200, h: 560, pad: 36 };
canvas.width = view.w * dpr;
canvas.height = view.h * dpr;
ctx.scale(dpr, dpr);

let frame = 0;
let selectedDay = 10000;
let shownTooltipDay = 0;
const milestonePoints = new Map();

const theme = option.theme || {};
for (const [name, value] of Object.entries(theme)) {
  document.body.style.setProperty(name, value);
}

heroTitle.textContent = option.title || '10,000 Days';
heroTitle.dataset.split = option.title || '10,000 Days';
heroKicker.textContent = option.kicker || 'Concept Direction';
heroKicker.dataset.text = option.kicker || 'Concept Direction';
heroSubtitle.textContent = option.subtitle || 'Experimental representation';

function splitText(node) {
  const text = node.dataset.split || node.textContent || '';
  node.textContent = '';
  const frag = document.createDocumentFragment();
  for (const ch of text) {
    const span = document.createElement('span');
    span.className = 'split-char';
    span.textContent = ch;
    frag.appendChild(span);
  }
  node.appendChild(frag);
}

function scrambleText(node) {
  const target = node.dataset.text || '';
  const chars = '!<>-_\\/[]{}=+*#________';
  let i = 0;
  const step = () => {
    let output = '';
    for (let j = 0; j < target.length; j += 1) {
      output += j < i ? target[j] : chars[Math.floor(Math.random() * chars.length)];
    }
    node.textContent = output;
    i += 1;
    if (i <= target.length) requestAnimationFrame(step);
  };
  step();
}

function dayToDate(day) {
  const d = new Date('1999-04-10T00:00:00');
  d.setDate(d.getDate() + day - 1);
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function eraName(day) {
  if (day <= 2000) return 'Genesis';
  if (day <= 4000) return 'Formation';
  if (day <= 6500) return 'Momentum';
  if (day <= 8500) return 'Bloom';
  return 'Pinnacle';
}

function updateReadout(day) {
  dayReadout.textContent = `Day ${day.toLocaleString()} — ${dayToDate(day)}`;
  eraReadout.textContent = `${eraName(day)} Era`;
}

function hash(i) {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function tOfDay(day) {
  return (day - 1) / (TOTAL_DAYS - 1);
}

function pointForDay(day, time) {
  const t = tOfDay(day);
  const cx = view.w / 2;
  const cy = view.h / 2;
  const x0 = view.pad;
  const span = view.w - view.pad * 2;

  switch (option.viz) {
    case 'ribbon':
      return { x: x0 + span * t, y: cy + Math.sin(t * 14 + time) * 110 + Math.sin(t * 38 + 0.3) * 34 };
    case 'helix':
      return { x: x0 + span * t, y: cy + Math.sin(t * 34 + time) * 120 * (0.5 + 0.5 * Math.sin(t * 5)) };
    case 'galaxy': {
      const a = t * Math.PI * 22 + time * 0.2;
      const r = 30 + t * 240;
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.72 };
    }
    case 'strata':
      return { x: x0 + span * t, y: view.h - view.pad - (hash(day) * 0.82 + t * 0.18) * (view.h - view.pad * 2) };
    case 'radial': {
      const a = t * Math.PI * 14 + time * 0.1;
      const r = 68 + Math.sin(t * 20) * 20 + t * 182;
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
    }
    case 'weave':
      return { x: x0 + span * t, y: cy + Math.sin(t * 34 + time) * 90 + Math.cos(t * 18 - time * 0.7) * 60 };
    case 'isobars':
      return { x: x0 + span * t, y: cy + Math.sin(t * 10 + time * 0.8) * 55 + Math.sin(t * 42) * 18 };
    case 'pixel':
      return {
        x: x0 + span * t,
        y: view.pad + Math.floor((hash(day) * (view.h - view.pad * 2)) / 9) * 9,
      };
    case 'orbit': {
      const track = 3 + Math.floor(t * 6);
      const a = t * Math.PI * 10 + time * 0.4 * (track % 2 ? 1 : -1);
      const r = 50 + track * 35 + Math.sin(t * 33) * 8;
      return { x: cx + Math.cos(a) * r * 1.16, y: cy + Math.sin(a) * r * 0.85 };
    }
    case 'hyperflow':
      return { x: x0 + span * t, y: cy + Math.sin(t * 54 + time * 1.2) * 120 * (0.2 + hash(day) * 0.8) };
    default:
      return { x: x0 + span * t, y: cy };
  }
}

function drawBackdrop() {
  ctx.fillStyle = 'rgba(255,255,255,0.02)';
  ctx.fillRect(0, 0, view.w, view.h);
}

function drawPath(time) {
  const step = option.viz === 'pixel' ? 12 : 20;
  ctx.beginPath();
  for (let day = 1; day <= TOTAL_DAYS; day += step) {
    const p = pointForDay(day, time);
    if (day === 1) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.strokeStyle = 'rgba(167,196,255,0.46)';
  ctx.lineWidth = option.viz === 'pixel' ? 1.2 : 2.2;
  ctx.stroke();
}

function drawSecondaryPath(time) {
  if (!option.secondary) return;
  ctx.beginPath();
  for (let day = 1; day <= TOTAL_DAYS; day += 24) {
    const p = pointForDay(day, time + option.secondary.offset);
    if (day === 1) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.strokeStyle = option.secondary.stroke;
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

function drawMilestones(time) {
  milestonePoints.clear();
  const glow = (Math.sin(time * 2.2) + 1) * 0.5;
  for (const m of milestones) {
    const p = pointForDay(m.day, time);
    milestonePoints.set(m.day, p);
    const special = m.day === 1 || m.day === 10000;
    const radius = special ? 6.8 : 5.1;
    const rgb = m.day === 10000 ? '255,209,100' : m.day === 1 ? '240,184,208' : '157,193,255';

    const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, radius + 8 + glow * 6);
    grad.addColorStop(0, `rgba(${rgb},${(0.56 * glow + 0.22).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius + 8 + glow * 6, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = special ? (m.day === 1 ? '#f0b8d0' : '#ffd164') : '#9fb8ee';
    ctx.fill();

    if (selectedDay === m.day) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius + 4.2, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
}

function render() {
  frame += 1;
  const time = frame / 60;
  ctx.clearRect(0, 0, view.w, view.h);
  drawBackdrop();
  drawPath(time);
  drawSecondaryPath(time);
  drawMilestones(time);
  requestAnimationFrame(render);
}

function nearestMilestone(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const lx = ((clientX - rect.left) / rect.width) * view.w;
  const ly = ((clientY - rect.top) / rect.height) * view.h;
  let best = null;
  let bestDist = Infinity;
  for (const [day, p] of milestonePoints.entries()) {
    const d = Math.hypot(lx - p.x, ly - p.y);
    if (d < bestDist) {
      best = day;
      bestDist = d;
    }
  }
  if (!best || bestDist > 26) return null;
  return milestoneByDay.get(best) || null;
}

function showTooltip(m, clientX, clientY) {
  tipIcon.innerHTML = m.icon;
  tipLabel.textContent = m.label;
  tipDay.textContent = `Day ${m.day.toLocaleString()}`;
  tipDate.textContent = m.date;
  tooltip.style.left = '-9999px';
  tooltip.classList.add('visible');
  tooltip.setAttribute('aria-hidden', 'false');
  placeTooltip(clientX, clientY);
  shownTooltipDay = m.day;
}

function hideTooltip() {
  tooltip.classList.remove('visible');
  tooltip.setAttribute('aria-hidden', 'true');
  shownTooltipDay = 0;
}

function placeTooltip(clientX, clientY) {
  const w = tooltip.offsetWidth;
  const h = tooltip.offsetHeight;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const gap = 12;
  let x = clientX + gap;
  let y = clientY - h / 2;
  if (x + w > vw - 8) x = clientX - w - gap;
  if (x < 8) x = 8;
  if (y < 8) y = 8;
  if (y + h > vh - 8) y = vh - h - 8;
  tooltip.style.left = `${x}px`;
  tooltip.style.top = `${y}px`;
}

function focusDay(day) {
  selectedDay = day;
  updateReadout(day);
  const p = milestonePoints.get(day);
  const m = milestoneByDay.get(day);
  if (!p || !m) return false;
  const rect = canvas.getBoundingClientRect();
  const clientX = rect.left + (p.x / view.w) * rect.width;
  const clientY = rect.top + (p.y / view.h) * rect.height;
  showTooltip(m, clientX, clientY);
  return true;
}

function nearestMilestoneDay(day) {
  let best = milestones[0];
  for (const m of milestones) {
    if (Math.abs(m.day - day) < Math.abs(best.day - day)) best = m;
  }
  return best.day;
}

function setActiveChip(day) {
  for (const btn of chipsWrap.querySelectorAll('.chip')) {
    btn.classList.toggle('is-active', Number(btn.dataset.day) === day);
  }
}

function initControls() {
  dayDial.value = String(10000);
  updateReadout(10000);
  setActiveChip(10000);

  dayDial.addEventListener('input', () => {
    updateReadout(Number(dayDial.value));
  });
  dayDial.addEventListener('change', () => {
    const day = Number(dayDial.value);
    if (!focusDay(day)) focusDay(nearestMilestoneDay(day));
    setActiveChip(day);
  });

  randomBtn.addEventListener('click', () => {
    const day = Math.floor(Math.random() * 10000) + 1;
    dayDial.value = String(day);
    if (!focusDay(day)) focusDay(nearestMilestoneDay(day));
    setActiveChip(-1);
  });
}

function buildChips() {
  const eras = [
    { name: 'Genesis', day: 1 },
    { name: 'Formation', day: 2500 },
    { name: 'Momentum', day: 5000 },
    { name: 'Bloom', day: 7500 },
    { name: 'Pinnacle', day: 10000 },
  ];
  chipsWrap.innerHTML = eras.map((e) => `<button type="button" class="chip" data-day="${e.day}">${e.name}</button>`).join('');
  chipsWrap.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const day = Number(btn.dataset.day);
      dayDial.value = String(day);
      focusDay(day);
      setActiveChip(day);
    });
  });
}

function buildMilestoneCards() {
  milestoneGrid.innerHTML = milestones.map((m) => `
    <article class="card" tabindex="0" data-day="${m.day}">
      <div class="icon" aria-hidden="true">${m.icon}</div>
      <h4>${m.label}</h4>
      <p class="day">Day ${m.day.toLocaleString()}</p>
      <p class="date">${m.date}</p>
    </article>
  `).join('');

  milestoneGrid.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
      card.style.setProperty('--rx', `${(0.5 - y) * 8}deg`);
      card.style.setProperty('--ry', `${(x - 0.5) * 8}deg`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
    card.addEventListener('click', () => {
      const day = Number(card.dataset.day);
      dayDial.value = String(day);
      focusDay(day);
      setActiveChip(day);
    });
  });
}

function initDock() {
  const dock = document.getElementById('dock');
  const buttons = Array.from(dock.querySelectorAll('button'));
  buttons.forEach((b) => b.addEventListener('click', () => {
    const t = document.getElementById(b.dataset.target);
    if (t) t.scrollIntoView({ block: 'start' });
  }));
  dock.addEventListener('pointermove', (e) => {
    buttons.forEach((b) => {
      const r = b.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      b.style.setProperty('--scale', String(Math.max(1, 1.45 - d / 170)));
    });
  });
  dock.addEventListener('pointerleave', () => buttons.forEach((b) => b.style.setProperty('--scale', '1')));
}

function mountPointerEvents() {
  canvas.addEventListener('mousemove', (e) => {
    const m = nearestMilestone(e.clientX, e.clientY);
    if (!m) {
      canvas.style.cursor = 'default';
      if (shownTooltipDay) hideTooltip();
      return;
    }
    canvas.style.cursor = 'pointer';
    if (shownTooltipDay !== m.day) showTooltip(m, e.clientX, e.clientY);
    else placeTooltip(e.clientX, e.clientY);
    selectedDay = m.day;
    dayDial.value = String(m.day);
    updateReadout(m.day);
  });
  canvas.addEventListener('mouseleave', hideTooltip);
  canvas.addEventListener('click', (e) => {
    const m = nearestMilestone(e.clientX, e.clientY);
    if (!m) return;
    focusDay(m.day);
    dayDial.value = String(m.day);
  });
}

function bootAnimations() {
  splitText(heroTitle);
  scrambleText(heroKicker);
  if (!window.gsap) return;
  const gsap = window.gsap;
  if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.kicker', { y: 10, opacity: 0, duration: 0.35 })
    .from('.split-char', { y: 30, opacity: 0, duration: 0.7, stagger: 0.02 }, '-=0.1')
    .from('.subtitle', { y: 14, opacity: 0, duration: 0.4 }, '-=0.45')
    .from('.metric', { y: 12, opacity: 0, duration: 0.25, stagger: 0.06 }, '-=0.35');
}

document.addEventListener('DOMContentLoaded', () => {
  buildChips();
  buildMilestoneCards();
  initControls();
  initDock();
  mountPointerEvents();
  bootAnimations();
  focusDay(10000);
  requestAnimationFrame(render);
});
