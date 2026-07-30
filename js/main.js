'use strict';

/* ════════════════════════════════════════════════════════════
   main.js — 10,000 Day Grid Engine
   ════════════════════════════════════════════════════════════

   Architecture:
     Phase 1 "reveal"  – dots sweep in row-by-row on page load
     Phase 2 "pulse"   – milestone dots glow with a sine-wave halo
                         static dots are blitted from an offscreen
                         canvas each frame (one fast drawImage call)

   Coordinate system:
     All drawing uses LOGICAL coordinates (0..LOGICAL_SIZE).
     canvas.width / height are set to LOGICAL_SIZE × devicePixelRatio
     for crisp retina rendering.  Event coordinates are converted to
     logical space via getBoundingClientRect().
   ════════════════════════════════════════════════════════════ */


/* ─── CONSTANTS ──────────────────────────────────────────── */

const GRID = Object.freeze({
  cols:  100,
  rows:  100,
  total: 10_000,
});

const DOT = Object.freeze({
  r:         3,     // default radius (logical px)
  rMilestone: 3.8,  // milestone radius
  rSpecial:   5.5,  // day 10,000 radius
  spacing:    8,    // center-to-center gap
  pad:       14,    // canvas edge padding
});

// Logical canvas size (independent of device pixel ratio)
const LOGICAL_SIZE = (GRID.cols - 1) * DOT.spacing + DOT.pad * 2; // 806px

// How many dot-rows to reveal per animation frame (one row = 100 dots)
// 100 rows ÷ 60 fps ≈ 1.67s total reveal time
const ROWS_PER_FRAME = 1;

// Palette — colours + pre-split RGB for radial gradient construction
const PAL = Object.freeze({
  default:   { fill: 'rgba(147,197,228,0.72)', rgb: null        },
  milestone: { fill: '#7ba7d0',                rgb: '123,167,208' },
  birthday:  { fill: '#f0b8d0',                rgb: '240,184,208' },
  special:   { fill: '#f5c842',                rgb: '245,200,66'  },
});


/* ─── MILESTONE LOOKUP ───────────────────────────────────── */

// Build a Map<dayNumber, milestone> from the config in milestones.js
const milestoneMap = new Map(MILESTONES.map(m => [m.day, m]));


/* ─── CANVAS SETUP ───────────────────────────────────────── */

const canvas = document.getElementById('dotGrid');
const ctx    = canvas.getContext('2d');
const DPR    = window.devicePixelRatio || 1;

(function initCanvas() {
  canvas.width  = LOGICAL_SIZE * DPR;
  canvas.height = LOGICAL_SIZE * DPR;
  ctx.scale(DPR, DPR);
  // Display size is controlled by CSS (width: 100%; max-width: 820px)
})();


/* ─── OFFSCREEN CANVAS (static dots) ────────────────────── */

// Created once after the reveal animation finishes.
// Holds all non-milestone dots so the pulse loop only needs to
// call drawImage once + draw ~6 milestone dots per frame.
let offscreen = null;

function buildOffscreen() {
  offscreen        = document.createElement('canvas');
  offscreen.width  = canvas.width;
  offscreen.height = canvas.height;
  const offCtx     = offscreen.getContext('2d');
  offCtx.scale(DPR, DPR);

  for (let d = 1; d <= GRID.total; d++) {
    if (!milestoneMap.has(d)) {
      drawRegularDot(offCtx, d);
    }
  }
}


/* ─── GEOMETRY HELPERS ───────────────────────────────────── */

function dotCenter(day) {
  const i = day - 1;
  return {
    x: DOT.pad + (i % GRID.cols) * DOT.spacing,
    y: DOT.pad + Math.floor(i / GRID.cols) * DOT.spacing,
  };
}

// Return the day number (1-indexed) at logical point (lx, ly),
// or 0 if no dot is close enough.
function dayAtPoint(lx, ly) {
  const col = Math.round((lx - DOT.pad) / DOT.spacing);
  const row = Math.round((ly - DOT.pad) / DOT.spacing);
  if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return 0;

  const cx   = DOT.pad + col * DOT.spacing;
  const cy   = DOT.pad + row * DOT.spacing;
  const dist = Math.hypot(lx - cx, ly - cy);
  // Generous hit area (covers the full cell, not just the dot circle)
  if (dist > DOT.spacing * 0.65) return 0;
  return row * GRID.cols + col + 1;
}

// Convert a mouse/touch event to logical canvas coordinates
function toLogical(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = LOGICAL_SIZE / rect.width;
  const scaleY = LOGICAL_SIZE / rect.height;
  const src    = e.touches ? e.touches[0] : e;
  return {
    x: (src.clientX - rect.left) * scaleX,
    y: (src.clientY - rect.top)  * scaleY,
  };
}


/* ─── DRAWING ────────────────────────────────────────────── */

function drawRegularDot(context, day) {
  const { x, y } = dotCenter(day);
  context.beginPath();
  context.arc(x, y, DOT.r, 0, Math.PI * 2);
  context.fillStyle = PAL.default.fill;
  context.fill();
}

function drawMilestoneDot(context, day, glowAmt) {
  const { x, y } = dotCenter(day);

  const pal = day === 1     ? PAL.birthday :
              day === 10000 ? PAL.special   :
                              PAL.milestone;
  const r   = day === 10000 ? DOT.rSpecial : DOT.rMilestone;

  // Glow halo (only during pulse phase)
  if (glowAmt > 0 && pal.rgb) {
    const glowR = r + 3 + glowAmt * 7;
    const grad  = context.createRadialGradient(x, y, r * 0.3, x, y, glowR);
    const a1    = (0.6  * glowAmt).toFixed(2);
    const a2    = (0.25 * glowAmt).toFixed(2);
    grad.addColorStop(0,   `rgba(${pal.rgb},${a1})`);
    grad.addColorStop(0.5, `rgba(${pal.rgb},${a2})`);
    grad.addColorStop(1,   `rgba(${pal.rgb},0)`);
    context.beginPath();
    context.arc(x, y, glowR, 0, Math.PI * 2);
    context.fillStyle = grad;
    context.fill();
  }

  // Core dot
  context.beginPath();
  context.arc(x, y, r, 0, Math.PI * 2);
  context.fillStyle = pal.fill;
  context.fill();
}


/* ─── ANIMATION STATE ────────────────────────────────────── */

let phase        = 'reveal';   // 'reveal' | 'pulse'
let revealedRows = 0;           // rows revealed so far (0–100)
let glowPhase    = 0;           // radians, increments each pulse frame

function tick() {
  if (phase === 'reveal') {
    tickReveal();
  } else {
    tickPulse();
  }
  requestAnimationFrame(tick);
}

function tickReveal() {
  revealedRows = Math.min(revealedRows + ROWS_PER_FRAME, GRID.rows);
  const dotsToShow = revealedRows * GRID.cols;

  ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

  for (let d = 1; d <= dotsToShow; d++) {
    if (milestoneMap.has(d)) {
      drawMilestoneDot(ctx, d, 0); // no glow during reveal
    } else {
      drawRegularDot(ctx, d);
    }
  }

  if (revealedRows >= GRID.rows) {
    // Reveal done — build offscreen cache and switch to pulse
    buildOffscreen();
    phase = 'pulse';
  }
}

function tickPulse() {
  glowPhase += 0.04;
  const glow = (Math.sin(glowPhase) + 1) / 2; // smooth 0 → 1 → 0

  // Blit static dots from offscreen (single hardware-accelerated call)
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);      // reset to physical-pixel coords
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(offscreen, 0, 0);           // blit entire offscreen in one go
  ctx.restore();                            // back to DPR-scaled logical coords

  // Draw animated milestone dots on top
  for (const day of milestoneMap.keys()) {
    drawMilestoneDot(ctx, day, glow);
  }
}


/* ─── TOOLTIP ────────────────────────────────────────────── */

const tooltipEl    = document.getElementById('tooltip');
const tipIcon      = document.getElementById('tooltipIcon');
const tipLabel     = document.getElementById('tooltipLabel');
const tipDay       = document.getElementById('tooltipDay');
const tipDate      = document.getElementById('tooltipDate');
const canvasHintEl = document.getElementById('canvasHint');

let tooltipDayShown = 0; // day number currently shown (0 = hidden)

function showTooltip(milestone, clientX, clientY) {
  tipIcon.textContent  = milestone.icon;
  tipLabel.textContent = milestone.label;
  tipDay.textContent   = `Day ${milestone.day.toLocaleString()}`;
  tipDate.textContent  = milestone.date;

  // Position before showing so offsetWidth/Height are accurate
  tooltipEl.style.left = '-9999px';
  tooltipEl.classList.add('visible');
  tooltipEl.setAttribute('aria-hidden', 'false');

  positionTooltip(clientX, clientY);
  tooltipDayShown = milestone.day;

  // Fade out the hint text once any tooltip is opened
  if (canvasHintEl) canvasHintEl.style.opacity = '0';
}

function hideTooltip() {
  tooltipEl.classList.remove('visible');
  tooltipEl.setAttribute('aria-hidden', 'true');
  tooltipDayShown = 0;
}

function positionTooltip(clientX, clientY) {
  const tw  = tooltipEl.offsetWidth;
  const th  = tooltipEl.offsetHeight;
  const vw  = window.innerWidth;
  const vh  = window.innerHeight;
  const GAP = 14;

  let x = clientX + GAP;
  let y = clientY - Math.round(th / 2);

  // Keep inside viewport
  if (x + tw > vw - 8)  x = clientX - tw - GAP;
  if (x < 8)             x = 8;
  if (y < 8)             y = 8;
  if (y + th > vh - 8)   y = vh - th - 8;

  tooltipEl.style.left = x + 'px';
  tooltipEl.style.top  = y + 'px';
}


/* ─── EVENT LISTENERS ────────────────────────────────────── */

// Desktop: hover to show tooltip, leave canvas to hide
canvas.addEventListener('mousemove', (e) => {
  const { x, y } = toLogical(e);
  const day       = dayAtPoint(x, y);
  const milestone = day ? milestoneMap.get(day) : null;

  if (milestone) {
    canvas.style.cursor = 'pointer';
    if (day !== tooltipDayShown) {
      showTooltip(milestone, e.clientX, e.clientY);
    } else {
      // Update position as cursor moves over the same dot
      positionTooltip(e.clientX, e.clientY);
    }
  } else {
    canvas.style.cursor = 'default';
    if (tooltipDayShown !== 0) hideTooltip();
  }
});

canvas.addEventListener('mouseleave', hideTooltip);

// Mobile / desktop click: toggle tooltip
canvas.addEventListener('click', (e) => {
  const { x, y } = toLogical(e);
  const day       = dayAtPoint(x, y);
  const milestone = day ? milestoneMap.get(day) : null;

  if (milestone) {
    if (day === tooltipDayShown) {
      hideTooltip(); // tap same dot again → dismiss
    } else {
      showTooltip(milestone, e.clientX, e.clientY);
    }
  } else {
    hideTooltip();
  }
});

// Touch: also handle touchstart for immediate position update on mobile
canvas.addEventListener('touchstart', (e) => {
  const { x, y } = toLogical(e);
  const day       = dayAtPoint(x, y);
  if (day && milestoneMap.has(day)) {
    e.preventDefault(); // prevent ghost click delay
  }
}, { passive: false });

// Dismiss tooltip when clicking outside the canvas
document.addEventListener('click', (e) => {
  if (e.target !== canvas && tooltipDayShown !== 0) {
    hideTooltip();
  }
});

// Reposition tooltip on scroll (it's fixed so it stays in screen coords)
window.addEventListener('scroll', () => {
  if (tooltipDayShown !== 0) hideTooltip();
}, { passive: true });


/* ─── KICK OFF ───────────────────────────────────────────── */

requestAnimationFrame(tick);
