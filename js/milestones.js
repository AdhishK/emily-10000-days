const ICONS = Object.freeze({
  origin: `
    <svg viewBox="0 0 24 24" fill="none" stroke="#f8d88f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="7.2"></circle>
      <path d="M12 3.8V20.2M3.8 12H20.2"></path>
    </svg>
  `,
  ascent: `
    <svg viewBox="0 0 24 24" fill="none" stroke="#8be8e0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M5 17L12 7L19 17"></path>
      <path d="M8.5 17H15.5"></path>
    </svg>
  `,
  spark: `
    <svg viewBox="0 0 24 24" fill="none" stroke="#9cc2ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3.5L14.4 9.6L20.5 12L14.4 14.4L12 20.5L9.6 14.4L3.5 12L9.6 9.6L12 3.5Z"></path>
    </svg>
  `,
  bloom: `
    <svg viewBox="0 0 24 24" fill="none" stroke="#f4b0d7" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 4.5C14.4 6.2 16 8.6 16 11C16 13.7 14.1 16 12 17.5C9.9 16 8 13.7 8 11C8 8.6 9.6 6.2 12 4.5Z"></path>
      <path d="M6.2 14.6C8.1 14.5 10.1 15.2 11.7 16.7"></path>
      <path d="M17.8 14.6C15.9 14.5 13.9 15.2 12.3 16.7"></path>
    </svg>
  `,
  resonance: `
    <svg viewBox="0 0 24 24" fill="none" stroke="#ffd978" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3.5"></circle>
      <circle cx="12" cy="12" r="7.5" opacity="0.75"></circle>
      <circle cx="12" cy="12" r="10.2" opacity="0.55"></circle>
    </svg>
  `,
  pinnacle: `
    <svg viewBox="0 0 24 24" fill="none" stroke="#ffe39d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 2.8L14.3 9.7L21.2 12L14.3 14.3L12 21.2L9.7 14.3L2.8 12L9.7 9.7L12 2.8Z"></path>
      <path d="M18.6 5.4L19.4 7"></path>
      <path d="M4.6 17L5.4 18.6"></path>
    </svg>
  `,
});

const MILESTONES = [
  {
    day: 1,
    label: 'Origin Signal',
    date: 'April 10, 1999',
    icon: ICONS.origin,
  },
  {
    day: 6576,
    label: 'Eighteen Ascension',
    date: 'April 10, 2017',
    icon: ICONS.ascent,
  },
  {
    day: 9639,
    label: 'First Contact',
    date: 'August 29, 2025',
    icon: ICONS.spark,
  },
  {
    day: 9675,
    label: 'Bloom Protocol',
    date: 'October 4, 2025',
    icon: ICONS.bloom,
  },
  {
    day: 9688,
    label: 'Resonance Lock',
    date: 'October 17, 2025',
    icon: ICONS.resonance,
  },
  {
    day: 10000,
    label: 'Pinnacle Day',
    date: 'August 25, 2026',
    icon: ICONS.pinnacle,
  },
];

window.MILESTONES = MILESTONES;
