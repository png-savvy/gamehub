// What the staff appraisal looks like, on the big screen and on a phone.
export const LAMPS = ['#e8a33c', '#4fa8d8', '#d8544a', '#5fb870', '#a986e0', '#d9c84a', '#e58fb0', '#4fc0b8', '#d9804a', '#93b050', '#7f8fe8', '#b8ab98'];
export const WHO = {
  t: { was: 'Recommended position', moment: 'In your own words', like: 'Reference from', room: 'The staff as a whole' },
  pic: (who) => `img/staff/${who}.jpg`,
  color: (seat) => LAMPS[Math.max(0, seat) % LAMPS.length],
};
