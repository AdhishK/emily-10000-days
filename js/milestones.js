/**
 * milestones.js
 *
 * Single source of truth for all milestone days.
 * To add a new milestone, just push a new object to this array.
 *
 * Fields:
 *   day   {number}  - The day number (1-indexed, where Day 1 = April 10, 1999)
 *   label {string}  - Short display name shown in the tooltip
 *   date  {string}  - Human-readable calendar date shown in the tooltip
 *   icon  {string}  - Emoji shown in the tooltip
 */
const MILESTONES = [
  {
    day:   1,
    label: 'Day One',
    date:  'April 10, 1999',
    icon:  '🎂',
  },
  {
    day:   6576,
    label: '18th Birthday',
    date:  'April 10, 2017',
    icon:  '🎉',
  },
  {
    day:   9639,
    label: 'We First Met',
    date:  'August 29, 2025',
    icon:  '💫',
  },
  {
    day:   9675,
    label: 'Our First Date',
    date:  'October 4, 2025',
    icon:  '🌸',
  },
  {
    day:   9688,
    label: 'First Kiss',
    date:  'October 17, 2025',
    icon:  '💋',
  },
  {
    day:   10000,
    label: 'Day 10,000',
    date:  'August 25, 2026',
    icon:  '✨',
  },
];
