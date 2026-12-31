/**
 * Draws invented people. Nobody here is real: every face comes from a short description such as
 *   { h: 'bun', hc: '#6b4a2f', g: 1, wear: 'dress' }
 * Units: the head is about 100 wide with its middle at 0,0, and the shoulders start at 78.
 */
const SKIN = ['#F3CDB0', '#EBBE9C', '#F6D6BE', '#E2AE88', '#D9A47C'];
const shade = (hex, f) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');

const FRONT = { // hair in front of the face
  side: (c, d) => `<path d="M-52 -8C-60 -60 -20 -78 14 -72C48 -70 58 -40 52 -8C48 -24 42 -34 30 -40C6 -36 -20 -38 -36 -46C-44 -34 -48 -22 -52 -8Z" fill="${c}"/><path d="M-34 -48C-10 -60 14 -62 34 -52" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`,
  short: (c) => `<path d="M-52 -10C-58 -58 -28 -76 0 -76C30 -76 58 -58 52 -10C48 -30 36 -44 20 -46C0 -42 -22 -42 -34 -44C-46 -34 -48 -22 -52 -10Z" fill="${c}"/>`,
  curly: (c) => `<g fill="${c}">${[[-44, -26, 17], [-34, -48, 19], [-12, -60, 20], [14, -60, 20], [35, -47, 19], [45, -25, 16], [0, -50, 20]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`,
  bald: (c) => `<path d="M-52 -2C-56 -18 -54 -28 -48 -34C-46 -20 -47 -10 -50 6ZM52 -2C56 -18 54 -28 48 -34C46 -20 47 -10 50 6Z" fill="${c}"/>`,
  thin: (c) => `<path d="M-52 -4C-58 -34 -46 -54 -30 -60C-38 -44 -44 -26 -50 0ZM52 -4C58 -34 46 -54 30 -60C38 -44 44 -26 50 0Z" fill="${c}"/><path d="M-30 -60C-8 -72 14 -70 30 -60C12 -64 -10 -62 -30 -60Z" fill="${c}"/>`,
  swept: (c, d) => `<path d="M-52 -8C-60 -56 -34 -82 8 -80C42 -80 60 -52 52 -8C48 -32 38 -46 24 -52C8 -56 -18 -54 -34 -42C-46 -32 -48 -20 -52 -8Z" fill="${c}"/><path d="M-30 -50C-8 -66 18 -68 38 -56M-22 -62C0 -74 22 -74 36 -66" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>`,
  part: (c, d) => `<path d="M-54 6C-62 -48 -36 -76 0 -76C36 -76 62 -48 54 6C50 -20 36 -46 2 -58C-34 -46 -50 -20 -54 6Z" fill="${c}"/><path d="M0 -75V-59" stroke="${d}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
  fringe: (c) => `<path d="M-54 4C-62 -50 -34 -78 0 -78C34 -78 62 -50 54 4C52 -10 50 -20 46 -26C20 -20 -20 -20 -46 -26C-50 -20 -52 -10 -54 4Z" fill="${c}"/>`,
  kid: (c) => `<path d="M-50 -14C-54 -56 -26 -72 0 -72C28 -72 54 -56 50 -14C46 -32 34 -42 18 -40C10 -48 -4 -36 -14 -42C-32 -42 -46 -30 -50 -14Z" fill="${c}"/>`,
};
const BACK = { // hair behind it
  bun: (c) => `<circle cx="0" cy="-80" r="24" fill="${c}"/>`, lowbun: (c) => `<ellipse cx="0" cy="52" rx="34" ry="22" fill="${c}"/>`,
  long: (c, d) => `<path d="M-58 -20C-64 40 -72 80 -62 112H62C72 80 64 40 58 -20Z" fill="${d}"/>`, bob: (c, d) => `<path d="M-60 -22C-70 20 -68 50 -54 60H54C68 50 70 20 60 -22Z" fill="${d}"/>`,
  waves: (c, d) => `<path d="M-58 -28C-76 -8 -62 14 -72 30C-78 50 -60 60 -52 66H52C60 60 78 50 72 30C62 14 76 -8 58 -28Z" fill="${d}"/>`, tail: (c, d) => `<path d="M34 -40C86 -40 84 30 70 66C60 40 58 10 34 -8Z" fill="${d}"/>`,
  braids: (c, d) => `<g fill="${d}">${[-1, 1].map((s) => [30, 50, 70, 88].map((y, i) => `<ellipse cx="${s * (56 - i)}" cy="${y}" rx="${13 - i}" ry="13"/>`).join('')).join('')}</g>`,
};
const HAIR = { bun: ['part', 'bun'], lowbun: ['part', 'lowbun'], long: ['part', 'long'], bob: ['fringe', 'bob'], waves: ['swept', 'waves'], tail: ['side', 'tail'], braids: ['part', 'braids'], longfringe: ['fringe', 'long'], crop: ['swept', null] };
const BEARD = {
  tash: (c) => `<path d="M0 22C-10 16 -26 20 -30 32C-20 32 -8 34 0 28C8 34 20 32 30 32C26 20 10 16 0 22Z" fill="${c}"/>`,
  tache: (c) => `<path d="M0 23C-6 19 -18 20 -20 28C-12 30 -6 30 0 27C6 30 12 30 20 28C18 20 6 19 0 23Z" fill="${c}"/>`,
  beard: (c) => `<path d="M-51 0C-52 52 -26 76 0 76C26 76 52 52 51 0C44 16 34 20 22 20C10 14 -10 14 -22 20C-34 20 -44 16 -51 0Z" fill="${c}"/><path d="M-12 36Q0 42 12 36" stroke="#9A4B40" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  full: (c, d) => `<path d="M-52 -2C-60 60 -34 104 0 108C34 104 60 60 52 -2C44 14 34 18 22 18C10 12 -10 12 -22 18C-34 18 -44 14 -52 -2Z" fill="${c}"/><path d="M-20 56C-16 74 -10 86 -4 94M18 56C16 74 10 86 6 92" stroke="${d}" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/><path d="M-12 36Q0 41 12 36" stroke="#8D453B" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  stubble: (c) => `<path d="M-49 8C-48 50 -26 70 0 70C26 70 48 50 49 8C42 20 32 22 22 24C10 20 -10 20 -22 24C-32 22 -42 20 -49 8Z" fill="${c}" opacity=".24"/>`,
};
const body = (c) => `<path d="M-108 210C-112 130 -92 104 -44 90C-30 86 -24 80 -22 70H22C24 80 30 86 44 90C92 104 112 130 108 210Z" fill="${c}"/>`;
const WEAR = { // c main colour, e second colour
  suit: (c, e) => `${body(c)}<path d="M-30 86L0 150L30 86L22 76H-22Z" fill="#F7F2E8"/><path d="M-9 96H9L6 108L12 160L0 176L-12 160L-6 108Z" fill="${e}"/><path d="M-32 84L-58 108L-22 176L0 150ZM32 84L58 108L22 176L0 150Z" fill="${shade(c, 0.8)}"/>`,
  waistcoat: (c, e) => `${body('#EFE8DA')}<path d="M-62 98L-26 90L0 160L26 90L62 98L70 210H-70Z" fill="${c}"/><path d="M-22 76L0 100L22 76L30 88L10 118L0 104L-10 118L-30 88Z" fill="#fff"/><path d="M-10 102L0 98L10 102L6 116H-6Z" fill="${e}"/><g fill="${e}"><circle cx="0" cy="170" r="4"/><circle cx="0" cy="190" r="4"/></g>`,
  shirt: (c, e) => `${body(c)}<path d="M-24 78L0 108L24 78L36 92L10 124L0 110L-10 124L-36 92Z" fill="${shade(c, 1.12)}"/><path d="M0 110V210" stroke="${shade(c, 0.8)}" stroke-width="3"/><g fill="${e}"><circle cx="0" cy="136" r="4"/><circle cx="0" cy="164" r="4"/></g>`,
  work: (c, e) => `${body(c)}<path d="M-24 78L0 106L24 78L36 92L10 122L0 108L-10 122L-36 92Z" fill="${shade(c, 0.84)}"/><path d="M-64 100L-44 92L-40 210H-68ZM64 100L44 92L40 210H68Z" fill="${e}"/>`,
  jumper: (c, e) => `${body(c)}<path d="M-30 86C-18 104 18 104 30 86L24 76C14 92 -14 92 -24 76Z" fill="${e}"/>`,
  tee: (c) => `${body(c)}<path d="M-34 88C-18 112 18 112 34 88L23 78C14 96 -14 96 -23 78Z" fill="${shade(c, 0.86)}"/>`,
  dress: (c, e) => `${body(c)}<path d="M-34 88C-26 76 26 76 34 88C22 100 -22 100 -34 88Z" fill="${e}"/><circle cx="0" cy="102" r="8" fill="${e}" stroke="${shade(c, 0.7)}" stroke-width="3"/><path d="M-30 116C-28 150 -28 180 -34 210M30 116C28 150 28 180 34 210" stroke="${shade(c, 0.8)}" stroke-width="3" fill="none"/>`,
  blouse: (c, e) => `${body(c)}<path d="M-24 78L0 118L24 78L46 94L22 128L0 122L-22 128L-46 94Z" fill="${e}"/>`,
  shawl: (c, e) => `${body(shade(c, 0.8))}<path d="M-100 150C-86 110 -56 92 -30 84L0 170L30 84C56 92 86 110 100 150L20 210H-20Z" fill="${c}"/><path d="M-92 146L-14 202M92 146L14 202" stroke="${e}" stroke-width="5" stroke-dasharray="4 9" stroke-linecap="round"/>`,
  uniform: (c, e) => `${body(c)}<path d="M-28 78H28L32 96H-32Z" fill="${shade(c, 0.76)}"/><path d="M0 96V210" stroke="${shade(c, 0.7)}" stroke-width="4"/><g fill="${e}">${[112, 136, 160, 184].map((y) => `<circle cx="-9" cy="${y}" r="5"/>`).join('')}</g><path d="M-88 118L-58 106M88 118L58 106" stroke="${e}" stroke-width="8" stroke-linecap="round"/>`,
};
const HAT = {
  cap: (c) => `<path d="M-56 -30C-58 -76 -20 -88 6 -86C40 -84 60 -66 56 -30Z" fill="${c}"/><path d="M-58 -28C-30 -40 30 -40 60 -28C66 -22 62 -16 54 -18C26 -28 -28 -28 -54 -18Z" fill="${shade(c, 0.76)}"/>`,
  hat: (c) => `<path d="M-40 -42C-42 -92 -24 -96 0 -88C24 -96 42 -92 40 -42Z" fill="${c}"/><path d="M-41 -56H41V-42H-41Z" fill="${shade(c, 0.55)}"/><ellipse cx="0" cy="-40" rx="80" ry="13" fill="${c}"/>`,
  peak: (c) => `<path d="M-54 -40C-66 -76 -40 -84 0 -84C40 -84 66 -76 54 -40Z" fill="${c}"/><path d="M-52 -46H52V-30H-52Z" fill="${shade(c, 0.7)}"/><path d="M-46 -30C-24 -40 24 -40 46 -30C30 -18 -30 -18 -46 -30Z" fill="#1E2126"/><circle cx="0" cy="-58" r="8" fill="#E4B84A"/>`,
  scarf: (c) => `<path d="M-60 14C-74 -58 -36 -86 0 -86C36 -86 74 -58 60 14C56 42 40 66 24 80H-24C-40 66 -56 42 -60 14Z" fill="${c}"/>`,
  straw: (c) => `<path d="M-38 -42C-38 -84 -20 -88 0 -88C20 -88 38 -84 38 -42Z" fill="${c}"/><path d="M-39 -56H39V-44H-39Z" fill="#8A3B2C"/><ellipse cx="0" cy="-40" rx="86" ry="15" fill="${c}"/><ellipse cx="0" cy="-40" rx="86" ry="15" fill="none" stroke="${shade(c, 0.8)}" stroke-width="3"/>`,
};

/** One person, head middle at 0,0. */
export function person(o) {
  const s = SKIN[o.s ?? 0], sd = shade(s, 0.86), c = o.hc || '#5B4030', d = shade(c, 0.78), [f, b] = HAIR[o.h] || [o.h || 'side', null], old = o.age > 55, brow = o.age > 65 ? shade(c, 0.9) : d, scarf = o.hat === 'scarf';
  const eye = o.shut ? '<path d="M-26 -2Q-19 4 -12 -2M12 -2Q19 4 26 -2" stroke="#3A2A22" stroke-width="4" fill="none" stroke-linecap="round"/>' : '<circle cx="-19" cy="-1" r="4.6" fill="#33261F"/><circle cx="19" cy="-1" r="4.6" fill="#33261F"/>';
  const mouth = o.b === 'beard' || o.b === 'full' ? '' : o.b === 'tash' ? '<path d="M-10 38Q0 43 10 38" stroke="#A8574A" stroke-width="4" fill="none" stroke-linecap="round"/>' : o.grin ? '<path d="M-18 28Q0 52 18 28Z" fill="#fff" stroke="#A8574A" stroke-width="3.5" stroke-linejoin="round"/>' : o.grave ? '<path d="M-11 34H11" stroke="#A8574A" stroke-width="4" fill="none" stroke-linecap="round"/>' : '<path d="M-15 31Q0 43 15 31" stroke="#A8574A" stroke-width="4.4" fill="none" stroke-linecap="round"/>';
  return `<g>${scarf ? '' : b ? BACK[b](c, d) : ''}${scarf ? HAT.scarf(o.htc) : ''}${WEAR[o.wear || 'shirt'](o.c || '#5E7F95', o.e || '#E8D9B8')}<path d="M-22 40H22V78C14 94 -14 94 -22 78Z" fill="${sd}"/>
<ellipse cx="-51" cy="4" rx="9" ry="13" fill="${sd}"/><ellipse cx="51" cy="4" rx="9" ry="13" fill="${sd}"/><path d="M-50 -14C-50 -54 -28 -66 0 -66C28 -66 50 -54 50 -14C50 34 28 66 0 66C-28 66 -50 34 -50 -14Z" fill="${s}"/>
<ellipse cx="-29" cy="20" rx="10" ry="7" fill="#E58B78" opacity=".32"/><ellipse cx="29" cy="20" rx="10" ry="7" fill="#E58B78" opacity=".32"/>${eye}<path d="M-28 -15Q-19 -21 -10 -16M10 -16Q19 -21 28 -15" stroke="${brow}" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M1 4C6 12 6 16 -3 17" stroke="${shade(s, 0.74)}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
${old ? `<path d="M-33 9Q-26 14 -18 12M33 9Q26 14 18 12M-24 24Q-28 30 -27 36M24 24Q28 30 27 36" stroke="${shade(s, 0.78)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` : ''}${mouth}${o.b ? BEARD[o.b](o.bc || c, d) : ''}
${scarf ? `<path d="M-52 -6C-54 -54 -28 -68 0 -68C28 -68 54 -54 52 -6C44 -36 26 -48 0 -48C-26 -48 -44 -36 -52 -6Z" fill="${o.htc}"/><path d="M-40 -30C-24 -42 24 -42 40 -30" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-14 70L0 78L14 70L22 96L0 84L-22 96Z" fill="${shade(o.htc, 0.82)}"/>` : FRONT[f](c, d)}${o.hat && !scarf ? HAT[o.hat](o.htc || '#4A4238') : ''}
${o.g ? `<g fill="#fff" fill-opacity=".16" stroke="${o.gc || '#2E2A27'}" stroke-width="4"><circle cx="-20" cy="0" r="15"/><circle cx="20" cy="0" r="15"/><path d="M-5 -2Q0 -6 5 -2M-35 -2L-49 -6M35 -2L49 -6" fill="none"/></g>` : ''}</g>`;
}

/** Old photographs: everything goes through one brown tint. */
export const SEPIA = '<filter id="sepia" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".40 .46 .18 0 .03  .33 .41 .15 0 .015  .24 .31 .13 0 0  0 0 0 1 0"/></filter>';
export const GRAIN = '<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .14  0 0 0 0 .08  0 0 0 .34 -.06"/></filter>';

/** A square portrait. */
export function portrait(o, size = 240) {
  const old = o.old;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-120 -120 240 240" width="${size}" height="${size}"><defs>${SEPIA}${GRAIN}<radialGradient id="v" r=".72"><stop offset=".6" stop-color="#2a1a0c" stop-opacity="0"/><stop offset="1" stop-color="#2a1a0c" stop-opacity=".38"/></radialGradient></defs>
<g${old ? ' filter="url(#sepia)"' : ''}><rect x="-120" y="-120" width="240" height="240" fill="${o.bg || '#CBD9D6'}"/><circle cx="0" cy="0" r="104" fill="#fff" opacity=".22"/><g transform="translate(0 ${o.kid ? 18 : 6}) scale(${o.kid ? 0.86 : 0.93})">${person(o)}</g></g>${old ? '<rect x="-120" y="-120" width="240" height="240" fill="url(#v)"/><rect x="-120" y="-120" width="240" height="240" filter="url(#grain)" opacity=".5"/>' : ''}</svg>`;
}
