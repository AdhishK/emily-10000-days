'use strict';

let vantaEffect = null;
const trustedIconMarkup = new Set(Array.isArray(window.MILESTONES) ? window.MILESTONES.map((m) => m.icon) : []);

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

function initVanta() {
  if (!window.VANTA || !window.VANTA.NET) return;
  vantaEffect = window.VANTA.NET({
    el: '#heroVanta',
    mouseControls: true,
    touchControls: true,
    gyroControls: false,
    color: 0xaab8e9,
    backgroundColor: 0x06080d,
    points: 10,
    maxDistance: 22,
    spacing: 20,
    showDots: true,
  });
}

function splitHero() {
  const target = document.querySelector('.split-target');
  if (!target) return;
  const text = target.dataset.split || target.textContent || '';
  target.textContent = '';

  const frag = document.createDocumentFragment();
  Array.from(text).forEach((char) => {
    const span = document.createElement('span');
    span.className = 'split-char';
    span.textContent = char;
    frag.appendChild(span);
  });
  target.appendChild(frag);
}

function initGSAP() {
  if (!window.gsap) return;
  const gsap = window.gsap;

  if (window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
  }

  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.hero-kicker', { y: 12, opacity: 0, duration: 0.45 })
    .from('.split-char', { y: 42, opacity: 0, duration: 0.8, stagger: 0.02 }, '-=0.2')
    .from('.hero-subtitle', { y: 16, opacity: 0, duration: 0.5 }, '-=0.45')
    .from('.initiate-btn', { y: 10, opacity: 0, duration: 0.35 }, '-=0.3')
    .from('.hero-right', { x: 24, opacity: 0, duration: 0.5 }, '-=0.4');

  gsap.utils.toArray('.reveal').forEach((section) => {
    gsap.to(section, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: window.ScrollTrigger ? {
        trigger: section,
        start: 'top 86%',
        toggleActions: 'play none none reverse',
      } : undefined,
    });
  });

  gsap.from('.dock-item', {
    y: 18,
    opacity: 0,
    duration: 0.45,
    stagger: 0.06,
    delay: 0.35,
  });

  const loadNode = document.getElementById('systemLoad');
  if (loadNode) {
    const load = { value: 0 };
    gsap.to(load, {
      value: 101,
      duration: 1.2,
      ease: 'power2.out',
      onUpdate: () => {
        loadNode.textContent = Math.round(load.value).toString();
      },
    });
  }
}

function runScramble(element) {
  const target = element.dataset.text;
  if (!target) return;
  const chars = '!<>-_\\/[]{}—=+*^?#________';
  const total = target.length;
  let frame = 0;

  const tick = () => {
    let output = '';
    for (let i = 0; i < total; i += 1) {
      if (i < frame) {
        output += target[i];
      } else {
        output += chars[Math.floor(Math.random() * chars.length)];
      }
    }
    element.textContent = output;
    frame += 1;
    if (frame <= total) {
      requestAnimationFrame(tick);
    }
  };
  tick();
}

function initScrambleText() {
  const node = document.querySelector('.scramble');
  if (!node) return;
  runScramble(node);
  node.addEventListener('mouseenter', () => runScramble(node));
}

function dateFromDay(day) {
  const base = new Date('1999-04-10T00:00:00');
  base.setDate(base.getDate() + day - 1);
  return base.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function eraFromDay(day) {
  if (day <= 2000) return 'Genesis Era';
  if (day <= 4000) return 'Formation Era';
  if (day <= 6500) return 'Momentum Era';
  if (day <= 8500) return 'Bloom Era';
  return 'Pinnacle Era';
}

function nearestMilestone(day) {
  if (!Array.isArray(window.MILESTONES) || window.MILESTONES.length === 0) return null;
  let nearest = window.MILESTONES[0];
  let min = Math.abs(nearest.day - day);
  for (const m of window.MILESTONES) {
    const diff = Math.abs(m.day - day);
    if (diff < min) {
      nearest = m;
      min = diff;
    }
  }
  return nearest;
}

function setReadout(day) {
  const dayReadout = document.getElementById('dayReadout');
  const dateReadout = document.getElementById('dateReadout');
  const eraReadout = document.getElementById('eraReadout');
  if (!dayReadout || !dateReadout || !eraReadout) return;
  dayReadout.textContent = `Day ${day.toLocaleString()}`;
  dateReadout.textContent = dateFromDay(day);
  eraReadout.textContent = eraFromDay(day);
}

function focusDay(day) {
  setReadout(day);
  const direct = window.DayRibbonAPI?.focusMilestoneDay(day);
  if (direct) return;
  const nearest = nearestMilestone(day);
  if (nearest) {
    window.DayRibbonAPI?.focusMilestoneDay(nearest.day);
  }
}

function initDayConsole() {
  const slider = document.getElementById('dayDial');
  const randomJump = document.getElementById('randomJump');
  const chips = document.querySelectorAll('.era-chip');
  if (!slider || !randomJump) return;

  const applyChip = (day) => {
    chips.forEach((chip) => {
      chip.classList.toggle('is-active', Number(chip.dataset.day) === day);
    });
  };

  setReadout(Number(slider.value));
  applyChip(10000);

  slider.addEventListener('input', () => {
    const day = Number(slider.value);
    setReadout(day);
  });

  slider.addEventListener('change', () => {
    const day = Number(slider.value);
    focusDay(day);
    applyChip(day);
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const day = Number(chip.dataset.day || '1');
      slider.value = String(day);
      focusDay(day);
      applyChip(day);
    });
  });

  randomJump.addEventListener('click', () => {
    const random = Math.floor(Math.random() * 10000) + 1;
    slider.value = String(random);
    focusDay(random);
    applyChip(-1);
  });
}

function initDock() {
  const dock = document.getElementById('journeyDock');
  if (!dock) return;
  const items = Array.from(dock.querySelectorAll('.dock-item'));

  items.forEach((item) => {
    item.addEventListener('click', () => {
      const targetId = item.dataset.target;
      if (!targetId) return;
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ block: 'start' });
    });
  });

  dock.addEventListener('pointermove', (event) => {
    items.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const dist = Math.abs(event.clientX - center);
      const scale = Math.max(1, 1.48 - dist / 190);
      item.style.setProperty('--scale', scale.toFixed(3));
    });
  });

  dock.addEventListener('pointerleave', () => {
    items.forEach((item) => item.style.setProperty('--scale', '1'));
  });
}

function renderArtifactCards() {
  const container = document.getElementById('milestoneCards');
  if (!container || !Array.isArray(window.MILESTONES)) return;

  container.innerHTML = '';
  window.MILESTONES.forEach((m) => {
    const article = document.createElement('article');
    article.className = 'artifact-card';
    article.tabIndex = 0;

    const iconDiv = document.createElement('div');
    iconDiv.className = 'artifact-icon';
    iconDiv.setAttribute('aria-hidden', 'true');
    setTrustedSvgIcon(iconDiv, m.icon);

    const title = document.createElement('h3');
    title.className = 'artifact-title';
    title.textContent = m.label;

    const day = document.createElement('p');
    day.className = 'artifact-day';
    day.textContent = `Day ${m.day.toLocaleString()}`;

    const date = document.createElement('p');
    date.className = 'artifact-date';
    date.textContent = m.date;

    article.appendChild(iconDiv);
    article.appendChild(title);
    article.appendChild(day);
    article.appendChild(date);
    container.appendChild(article);
  });
}

function initCardSpotlight() {
  const cards = document.querySelectorAll('.artifact-card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const mx = (x / rect.width) * 100;
      const my = (y / rect.height) * 100;
      const tiltY = ((x / rect.width) - 0.5) * 9;
      const tiltX = (0.5 - (y / rect.height)) * 9;
      card.style.setProperty('--mx', `${mx}%`);
      card.style.setProperty('--my', `${my}%`);
      card.style.setProperty('--tilt-x', `${tiltX}deg`);
      card.style.setProperty('--tilt-y', `${tiltY}deg`);
    });

    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  splitHero();
  renderArtifactCards();
  initVanta();
  initGSAP();
  initScrambleText();
  initDayConsole();
  initDock();
  initCardSpotlight();
});

window.addEventListener('beforeunload', () => {
  if (!vantaEffect) return;
  vantaEffect.destroy();
  vantaEffect = null;
});
