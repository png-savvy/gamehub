// The studio regulars. All use the same ink and eye shapes.
const palette = [
  '#fe825d',
  '#71e5cf',
  '#c4a2ff',
  '#ffda5c',
  '#ff96c9',
  '#9bdfff',
  '#ffb17e',
  '#b0f48a',
  '#ff8eac',
  '#ffc847',
  '#fff4da',
  '#a4adec',
];
function mascot(i) {
  const ink = '#231637',
    body = palette[i];
  const paths = [
    'M23 90Q4 63 29 42L19 13L55 25Q72 17 92 27L125 12L119 47Q143 82 115 108Q71 137 23 90Z',
    'M27 104Q1 105 17 78Q-3 55 29 49Q14 21 48 26Q60 -1 81 24Q115 8 114 43Q145 40 126 71Q150 98 113 100Q104 130 79 112Q49 136 27 104Z',
    'M20 114V62Q21 14 71 14Q122 14 123 62V115L98 102L82 118L63 102L42 118Z',
    'M15 61L36 17L71 30L103 15L128 57L112 105L74 119L31 104Z',
    'M20 86Q9 45 47 37L43 19L62 31Q78 27 90 32L110 14L105 39Q142 59 120 96Q103 120 72 114Q31 120 20 86Z',
    'M14 105L20 33L78 15L116 24L130 101L91 109L62 119Z',
    'M25 91Q-2 43 40 26L51 7L73 24L95 10L106 32Q144 59 107 107L74 117L42 111Z',
    'M17 114Q10 94 24 76Q7 15 74 16Q134 19 118 80L130 108L89 102L70 119L53 103Z',
    'M15 49Q6 7 53 28Q89 4 103 31Q145 21 126 66L104 112L73 123L37 111Z',
    'M24 36L16 12L52 30L73 5L94 27L128 14L118 41Q143 89 99 110L49 114Q4 95 24 36Z',
    'M14 34L49 33L68 9L87 34L126 30L116 64L137 90L101 95L91 121L63 108L31 119L30 94L6 78L23 58Z',
  ];
  const eye = (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffbed"/><ellipse cx="${x + 3}" cy="${y + 2}" rx="6" ry="9" fill="${ink}" stroke="none"/>`;
  const details = [
    '<path fill="#fffbed" d="M46 77Q78 90 98 72Q76 122 46 77Z"/><path d="M57 82L62 92M83 81L81 93"/>',
    '<path fill="#ff7396" d="M54 85Q69 78 87 82Q70 108 54 85Z"/><path fill="#ffda5c" d="M97 93L124 21L136 26L108 98L94 109Z"/><path d="M98 93L109 97"/>',
    '<path d="M51 85Q63 93 87 79"/><path fill="#ffcf6d" d="M71 12L101 4L113 15L90 27Z"/><path d="M90 27L80 59"/>',
    '<path d="M55 92Q70 74 90 91M72 31L68 45M72 99L74 116"/><path d="M32 40L56 47M86 47L105 36"/>',
    '<path d="M37 62Q4 42 13 24M106 63Q137 41 128 27" fill="none"/><circle cx="12" cy="22" r="7" fill="#78eed7"/><circle cx="129" cy="23" r="7" fill="#78eed7"/><ellipse cx="72" cy="94" rx="10" ry="7" fill="#231637"/>',
    '<path d="M24 34L104 14M32 25L35 39M50 21L53 35M68 17L71 31"/><path d="M50 85Q70 98 94 79"/><path fill="#ff9072" d="M91 91L126 42L139 54L100 100L84 104Z"/>',
    '<path d="M40 34L57 39M86 36L104 27M55 89Q78 80 83 94"/><path fill="#fff" d="M52 109H95L83 124H63Z"/>',
    '<path d="M36 41L97 41L124 47M40 36L53 6L87 7L103 40" fill="#9560be"/><path d="M72 80Q42 72 40 94Q65 99 72 80Q87 100 108 85Q94 69 72 80Z" fill="#231637"/>',
    '<path fill="#fffbed" d="M44 75Q71 84 101 70Q80 121 44 75Z"/><path d="M62 82L62 91M82 79L82 90"/><circle cx="69" cy="64" r="10" fill="#ef445a"/>',
    '<path d="M52 84Q76 98 99 76M43 76L42 86M34 36L111 34"/><circle cx="90" cy="55" r="22" stroke="#fff" stroke-width="3"/><path d="M111 58L125 93" stroke-width="3"/>',
    '<path d="M48 78Q70 91 96 71Q82 111 48 78Z" fill="#fb7896"/>',
  ];
  return `<svg class="mascot" viewBox="0 0 144 132" aria-hidden="true"><g stroke="${ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${paths[i]}" fill="${ink}" transform="translate(1 6)"/><path d="${paths[i]}" fill="${body}"/>${i === 4 ? eye(71, 62, 24) : eye(52, 58, 17) + eye(88, 55, 18)}${details[i]}<path stroke="#fff" opacity=".65" d="M32 73L38 75M104 72L110 70"/></g></svg>`;
}
