const ICON = {
  birthday: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffd978" stroke-width="1.8"><path d="M6 18h12M7.5 10.5h9l-1 7.5h-7z"/><path d="M12 10.5V6"/><path d="M10.8 6c0-1 .7-1.6 1.2-2 .5.4 1.2 1 1.2 2"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="#f0b8d0" stroke-width="1.8"><path d="M12 19s-6-3.6-8-7.5C2.2 8.1 4.6 5 8.1 5c1.7 0 3 1 3.9 2.4C12.9 6 14.2 5 15.9 5 19.4 5 21.8 8.1 20 11.5 18 15.4 12 19 12 19z"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="#9fc8ff" stroke-width="1.8"><path d="M12 3.4l2.4 5.8 6.2.5-4.7 4 1.5 6-5.4-3.2-5.4 3.2 1.5-6-4.7-4 6.2-.5z"/></svg>',
};

window.DEMO_MILESTONES = [
  { day: 1, label: 'Birthday', date: 'April 10, 1999', icon: ICON.birthday },
  { day: 365, label: '1st Birthday', date: 'April 9, 2000', icon: ICON.birthday },
  { day: 1826, label: '5th Birthday', date: 'April 9, 2004', icon: ICON.birthday },
  { day: 3652, label: '10th Birthday', date: 'April 8, 2009', icon: ICON.birthday },
  { day: 4748, label: '13th Birthday', date: 'April 9, 2012', icon: ICON.birthday },
  { day: 5844, label: '16th Birthday', date: 'April 9, 2015', icon: ICON.birthday },
  { day: 6576, label: '18th Birthday', date: 'April 10, 2017', icon: ICON.birthday },
  { day: 7306, label: '20th Birthday', date: 'April 10, 2019', icon: ICON.birthday },
  { day: 7671, label: '21st Birthday', date: 'April 9, 2020', icon: ICON.birthday },
  { day: 9132, label: '25th Birthday', date: 'April 9, 2024', icon: ICON.birthday },
  { day: 9500, label: '26th Birthday', date: 'April 12, 2025', icon: ICON.birthday },
  { day: 9639, label: 'We First Met', date: 'August 29, 2025', icon: ICON.star },
  { day: 9675, label: 'Our First Date', date: 'October 4, 2025', icon: ICON.heart },
  { day: 9688, label: 'First Kiss', date: 'October 17, 2025', icon: ICON.heart },
  { day: 9865, label: '6 Months Together', date: 'April 12, 2026', icon: ICON.heart },
  { day: 9992, label: 'One Week to Day 10,000', date: 'August 17, 2026', icon: ICON.star },
  { day: 10000, label: 'Day 10,000', date: 'August 25, 2026', icon: ICON.star },
];
