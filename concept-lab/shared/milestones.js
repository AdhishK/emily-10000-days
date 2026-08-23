const CONCEPT_ICONS = Object.freeze({
  origin: `<svg viewBox="0 0 24 24" fill="none" stroke="#ffd978" stroke-width="1.8"><circle cx="12" cy="12" r="7"></circle><path d="M12 4V20M4 12H20"></path></svg>`,
  ascent: `<svg viewBox="0 0 24 24" fill="none" stroke="#8de4d6" stroke-width="1.8"><path d="M5 17L12 7L19 17"></path><path d="M9 17H15"></path></svg>`,
  spark: `<svg viewBox="0 0 24 24" fill="none" stroke="#9fb8ee" stroke-width="1.8"><path d="M12 4L14.4 9.6L20 12L14.4 14.4L12 20L9.6 14.4L4 12L9.6 9.6L12 4Z"></path></svg>`,
  bloom: `<svg viewBox="0 0 24 24" fill="none" stroke="#f4b0d7" stroke-width="1.8"><path d="M12 5c2.3 1.7 4 4 4 6.3c0 2.5-1.8 4.8-4 6.2c-2.2-1.4-4-3.7-4-6.2C8 9 9.7 6.7 12 5Z"></path></svg>`,
  kiss: `<svg viewBox="0 0 24 24" fill="none" stroke="#ffd4ef" stroke-width="1.8"><path d="M6 9a3 3 0 0 1 6 0c0 3-3 4.7-3 4.7S6 12 6 9Zm6 0a3 3 0 0 1 6 0c0 3-3 4.7-3 4.7S12 12 12 9Z"></path></svg>`,
  pinnacle: `<svg viewBox="0 0 24 24" fill="none" stroke="#ffe39d" stroke-width="1.8"><path d="M12 3L14.5 9.5L21 12L14.5 14.5L12 21L9.5 14.5L3 12L9.5 9.5L12 3Z"></path></svg>`,
});

const CONCEPT_MILESTONES = [
  { day: 1, label: 'Origin Signal', date: 'April 10, 1999', icon: CONCEPT_ICONS.origin },
  { day: 6576, label: 'Eighteen Ascent', date: 'April 10, 2017', icon: CONCEPT_ICONS.ascent },
  { day: 9639, label: 'First Contact', date: 'August 29, 2025', icon: CONCEPT_ICONS.spark },
  { day: 9675, label: 'Bloom Protocol', date: 'October 4, 2025', icon: CONCEPT_ICONS.bloom },
  { day: 9688, label: 'Resonance Lock', date: 'October 17, 2025', icon: CONCEPT_ICONS.kiss },
  { day: 10000, label: 'Pinnacle Day', date: 'August 25, 2026', icon: CONCEPT_ICONS.pinnacle },
];

window.CONCEPT_MILESTONES = CONCEPT_MILESTONES;
