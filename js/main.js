'use strict';

const TOTAL_DAYS = 10_000;

const VIEW = Object.freeze({
  width: 1400,
  height: 760,
  padX: 90,
  padY: 90,
});

const RIBBON = Object.freeze({
  thickness: 34,
  coreThickness: 8,
  ampA: 140,
  ampB: 58,
});
const RIBBON_WAVE = Object.freeze({
  // Tuned harmonics produce a layered, organic ribbon motion instead of a single sine wave.
  primaryCycles: 2.3,
  secondaryCycles: 6.1,
  secondaryPhaseOffset: 0.45,
});
const MILESTONE_HIT_RADIUS_PX = 26;
const MILESTONE_HIT_RADIUS_VIEWPORT_RATIO = 0.03;

const canvas = document.getElementById('dotGrid');
const ctx = canvas.getContext('2d');
const DPR = window.devicePixelRatio || 1;

canvas.width = VIEW.width * DPR;
canvas.height = VIEW.height * DPR;
ctx.scale(DPR, DPR);

let offscreen = null;
let selectedMilestoneDay = 0;
let tooltipDayShown = 0;
let shimmerPhase = 0;

const milestoneMap = new Map(MILESTONES.map((m) => [m.day, m]));
const milestoneDays = Array.from(milestoneMap.keys()).sort((a, b) => a - b);
const milestonePoints = new Map();

const tooltipEl = document.getElementById('tooltip');
const tipIcon = document.getElementById('tooltipIcon');
const tipLabel = document.getElementById('tooltipLabel');
const tipDay = document.getElementById('tooltipDay');
const tipDate = document.getElementById('tooltipDate');
const canvasHintEl = document.getElementById('canvasHint');
const trustedIconMarkup = new Set(MILESTONES.map((m) => m.icon));

if (!canvas || !ctx) {
  throw new Error('Chrono ribbon canvas is missing required rendering context.');
}

function dayToT(day) {
  return (day - 1) / (TOTAL_DAYS - 1);
}

function ribbonPointAt(t) {
  const x = VIEW.padX + t * (VIEW.width - VIEW.padX * 2);
  const waveA = Math.sin(t * Math.PI * 2 * RIBBON_WAVE.primaryCycles) * RIBBON.ampA;
  const waveB = Math.sin(t * Math.PI * 2 * RIBBON_WAVE.secondaryCycles + RIBBON_WAVE.secondaryPhaseOffset) * RIBBON.ampB;
  const y = VIEW.height * 0.5 + waveA + waveB;
  return { x, y };
}

function ribbonNormalAt(t) {
  const d = 0.0004;
  const p1 = ribbonPointAt(Math.max(0, t - d));
  const p2 = ribbonPointAt(Math.min(1, t + d));
  const tx = p2.x - p1.x;
  const ty = p2.y - p1.y;
  const len = Math.hypot(tx, ty) || 1;
  return { x: -ty / len, y: tx / len };
}

function buildRibbonPath(context, steps = 1400) {
  context.beginPath();
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = ribbonPointAt(t);
    if (i === 0) context.moveTo(p.x, p.y);
    else context.lineTo(p.x, p.y);
  }
}

function drawRibbonBase(context) {
  buildRibbonPath(context);
  context.lineWidth = RIBBON.thickness;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.strokeStyle = 'rgba(129,147,208,0.36)';
  context.stroke();

  buildRibbonPath(context);
  context.lineWidth = RIBBON.coreThickness;
  context.strokeStyle = 'rgba(170,198,255,0.72)';
  context.stroke();
}

function drawDayStriations(context) {
  for (let day = 1; day <= TOTAL_DAYS; day += 18) {
    const t = dayToT(day);
    const p = ribbonPointAt(t);
    const n = ribbonNormalAt(t);
    const len = 2.1 + (Math.sin(t * Math.PI * 2 * 14) + 1) * 0.9;

    context.beginPath();
    context.moveTo(p.x - n.x * len, p.y - n.y * len);
    context.lineTo(p.x + n.x * len, p.y + n.y * len);
    context.strokeStyle = 'rgba(220,230,255,0.11)';
    context.lineWidth = 1;
    context.stroke();
  }
}

function nodePalette(day) {
  if (day === 1) return { fill: '#f0b8d0', rgb: '240,184,208' };
  if (day === TOTAL_DAYS) return { fill: '#ffd164', rgb: '255,209,100' };
  return { fill: '#9fb8ee', rgb: '159,184,238' };
}

function nodePoint(day) {
  const t = dayToT(day);
  return ribbonPointAt(t);
}

function drawMilestoneNode(context, day, glow) {
  const p = nodePoint(day);
  milestonePoints.set(day, p);
  const palette = nodePalette(day);
  const radius = day === TOTAL_DAYS ? 7.2 : 5.2;

  const glowRadius = radius + 6 + glow * 6;
  const grad = context.createRadialGradient(p.x, p.y, 1, p.x, p.y, glowRadius);
  grad.addColorStop(0, `rgba(${palette.rgb},${(0.56 * glow + 0.22).toFixed(3)})`);
  grad.addColorStop(1, `rgba(${palette.rgb},0)`);
  context.beginPath();
  context.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
  context.fillStyle = grad;
  context.fill();

  context.beginPath();
  context.arc(p.x, p.y, radius, 0, Math.PI * 2);
  context.fillStyle = palette.fill;
  context.fill();

  if (selectedMilestoneDay === day) {
    context.beginPath();
    context.arc(p.x, p.y, radius + 4.8, 0, Math.PI * 2);
    context.strokeStyle = 'rgba(255,255,255,0.88)';
    context.lineWidth = 1.35;
    context.stroke();
  }
}

function drawShimmer(context, phase) {
  const t = (Math.sin(phase * 0.65) + 1) * 0.5;
  const p = ribbonPointAt(t);

  const grad = context.createRadialGradient(p.x, p.y, 2, p.x, p.y, 80);
  grad.addColorStop(0, 'rgba(255,255,255,0.8)');
  grad.addColorStop(0.45, 'rgba(153,213,255,0.24)');
  grad.addColorStop(1, 'rgba(153,213,255,0)');

  context.beginPath();
  context.arc(p.x, p.y, 80, 0, Math.PI * 2);
  context.fillStyle = grad;
  context.fill();
}

function buildOffscreen() {
  offscreen = document.createElement('canvas');
  offscreen.width = canvas.width;
  offscreen.height = canvas.height;

  const offCtx = offscreen.getContext('2d');
  if (!offCtx) {
    throw new Error('Failed to acquire offscreen 2D context for chrono ribbon.');
  }
  offCtx.scale(DPR, DPR);

  drawRibbonBase(offCtx);
  drawDayStriations(offCtx);
}

function setTrustedSvgIcon(container, iconMarkup) {
  container.replaceChildren();
  if (!trustedIconMarkup.has(iconMarkup)) {
    return;
  }

  const parsed = new DOMParser().parseFromString(iconMarkup, 'image/svg+xml');
  const svg = parsed.documentElement;
  if (svg && svg.tagName.toLowerCase() === 'svg') {
    container.appendChild(document.importNode(svg, true));
  }
}

function showTooltip(milestone, clientX, clientY) {
  setTrustedSvgIcon(tipIcon, milestone.icon);
  tipLabel.textContent = milestone.label;
  tipDay.textContent = `Day ${milestone.day.toLocaleString()}`;
  tipDate.textContent = milestone.date;

  tooltipEl.style.left = '-9999px';
  tooltipEl.classList.add('visible');
  tooltipEl.setAttribute('aria-hidden', 'false');
  positionTooltip(clientX, clientY);
  tooltipDayShown = milestone.day;

  if (canvasHintEl) canvasHintEl.style.opacity = '0';
}

function hideTooltip() {
  tooltipEl.classList.remove('visible');
  tooltipEl.setAttribute('aria-hidden', 'true');
  tooltipDayShown = 0;
}

function positionTooltip(clientX, clientY) {
  const tw = tooltipEl.offsetWidth;
  const th = tooltipEl.offsetHeight;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const gap = 14;

  let x = clientX + gap;
  let y = clientY - Math.round(th / 2);

  if (x + tw > vw - 8) x = clientX - tw - gap;
  if (x < 8) x = 8;
  if (y < 8) y = 8;
  if (y + th > vh - 8) y = vh - th - 8;

  tooltipEl.style.left = `${x}px`;
  tooltipEl.style.top = `${y}px`;
}

function clientPointFromRibbonPoint(point) {
  const rect = canvas.getBoundingClientRect();
  return {
    clientX: rect.left + (point.x / VIEW.width) * rect.width,
    clientY: rect.top + (point.y / VIEW.height) * rect.height,
  };
}

function nearestMilestoneFromClient(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const lx = ((clientX - rect.left) / rect.width) * VIEW.width;
  const ly = ((clientY - rect.top) / rect.height) * VIEW.height;

  let best = null;
  let bestDist = Infinity;
  // O(n) lookup is intentional for the small curated milestone list.
  for (const [day, point] of milestonePoints.entries()) {
    const dist = Math.hypot(point.x - lx, point.y - ly);
    if (dist < bestDist) {
      bestDist = dist;
      best = day;
    }
  }

  const detectionRadius = Math.min(MILESTONE_HIT_RADIUS_PX, rect.width * MILESTONE_HIT_RADIUS_VIEWPORT_RATIO);
  if (!best || bestDist > detectionRadius) return null;
  return milestoneMap.get(best) || null;
}

function focusMilestoneDay(day) {
  const milestone = milestoneMap.get(day);
  const point = milestonePoints.get(day);
  if (!milestone || !point) return false;
  selectedMilestoneDay = day;
  const { clientX, clientY } = clientPointFromRibbonPoint(point);
  showTooltip(milestone, clientX, clientY);
  return true;
}

function tick() {
  shimmerPhase += 0.018;
  const glow = (Math.sin(shimmerPhase * 2.2) + 1) * 0.5;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(offscreen, 0, 0);
  ctx.restore();

  drawShimmer(ctx, shimmerPhase);

  for (const day of milestoneMap.keys()) {
    drawMilestoneNode(ctx, day, glow);
  }

  requestAnimationFrame(tick);
}

function focusMilestoneByIndex(index) {
  const clamped = Math.max(0, Math.min(milestoneDays.length - 1, index));
  const day = milestoneDays[clamped];
  if (!day) return clamped;
  focusMilestoneDay(day);
  return clamped;
}

function initRibbon() {
  buildOffscreen();
  for (const day of milestoneMap.keys()) {
    milestonePoints.set(day, nodePoint(day));
  }

  let keyboardMilestoneIndex = focusMilestoneByIndex(milestoneDays.length - 1);

  canvas.addEventListener('mousemove', (e) => {
    const milestone = nearestMilestoneFromClient(e.clientX, e.clientY);
    if (milestone) {
      canvas.style.cursor = 'pointer';
      if (tooltipDayShown !== milestone.day) {
        selectedMilestoneDay = milestone.day;
        showTooltip(milestone, e.clientX, e.clientY);
      } else {
        positionTooltip(e.clientX, e.clientY);
      }
    } else {
      canvas.style.cursor = 'default';
      if (tooltipDayShown !== 0) hideTooltip();
    }
  });

  canvas.addEventListener('mouseleave', hideTooltip);

  canvas.addEventListener('click', (e) => {
    const milestone = nearestMilestoneFromClient(e.clientX, e.clientY);
    if (milestone) {
      if (tooltipDayShown === milestone.day) {
        hideTooltip();
      } else {
        selectedMilestoneDay = milestone.day;
        showTooltip(milestone, e.clientX, e.clientY);
      }
    } else {
      hideTooltip();
    }
  });

  canvas.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    if (!t) return;
    const milestone = nearestMilestoneFromClient(t.clientX, t.clientY);
    if (milestone) {
      e.preventDefault();
      selectedMilestoneDay = milestone.day;
      showTooltip(milestone, t.clientX, t.clientY);
    }
  }, { passive: false });

  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      keyboardMilestoneIndex = focusMilestoneByIndex(keyboardMilestoneIndex + 1);
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      keyboardMilestoneIndex = focusMilestoneByIndex(keyboardMilestoneIndex - 1);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      keyboardMilestoneIndex = focusMilestoneByIndex(keyboardMilestoneIndex);
      return;
    }
    if (e.key === 'Escape') {
      hideTooltip();
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target !== canvas && tooltipDayShown !== 0) {
      hideTooltip();
    }
  });

  window.addEventListener('scroll', () => {
    if (tooltipDayShown !== 0) hideTooltip();
  }, { passive: true });

  requestAnimationFrame(tick);
}

window.DayChronoAPI = {
  focusMilestoneDay,
  hideTooltip,
};

window.DayRibbonAPI = window.DayChronoAPI;

initRibbon();
