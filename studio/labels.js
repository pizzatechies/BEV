// Draws the label artwork printed on the rendered packs.
// Usage: node studio/labels.js <output folder>   (needs Playwright)
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const out = path.resolve(process.argv[2] || 'labels');
const JUNGLE = '#0b5d41', DEEP = '#063527', GOLD = '#ffc526', LEAF = '#17855c', BRIGHT = '#3fae74';

const DRINKS = {
  sparkling: { word: 'Sparkling', color: '#ff7a93' },
  juice: { word: 'Juice', color: '#ff8a1c' },
  dairy: { word: 'Oat drink', color: '#f3dcb2' },
  beer: { word: 'Beer', color: '#f0a412' },
  wine: { word: 'Wine', color: '#8a1740' },
  spirits: { word: 'Cocktail', color: '#d9772a' },
  coffee: { word: 'Cold brew', color: '#5e3219' },
};
// Printable areas in millimetres. `front` is the width seen from the front.
const AREAS = {
  can: { w: 207, h: 100, front: 51 }, longneck: { w: 191, h: 74, front: 47 }, wide: { w: 188, h: 66, front: 47 },
  wine: { w: 150, h: 92, front: 58 }, spirit: { w: 200, h: 96, front: 64 }, pet: { w: 200, h: 62, front: 50 },
  carton: { w: 70, h: 226, front: 62, sun: 0.47 }, side: { w: 70, h: 226, front: 62, side: true }, pouch: { w: 95, h: 160, front: 74 },
};

// A palm frond: a curved spine with tapering leaflets either side.
function frond(x, y, len, angle, color, opacity = 1) {
  let d = '';
  const n = 13;
  for (let i = 1; i <= n; i++) {
    const t = i / n, px = len * t, py = -len * 0.16 * Math.sin(t * Math.PI * 0.6);
    const l = len * 0.42 * Math.sin(Math.PI * (0.18 + 0.78 * t)) + len * 0.05;
    for (const s of [-1, 1]) {
      const ex = px + l * 0.72, ey = py + s * l * 0.72, w = len * 0.028;
      d += `M${px} ${py}Q${px + l * 0.25 - s * w} ${py + s * l * 0.5} ${ex} ${ey}Q${px + l * 0.5 + w} ${py + s * l * 0.32} ${px + w * 1.3} ${py}Z`;
    }
  }
  return `<g transform="translate(${x} ${y}) rotate(${angle})" opacity="${opacity}"><path d="M0 0Q${len * 0.5} ${-len * 0.2} ${len * 1.02} ${-len * 0.15}" stroke="${color}" stroke-width="${len * 0.022}" fill="none"/><path d="${d}" fill="${color}"/></g>`;
}

function art(area, drink) {
  const { w, h, front, side, sun = 0.36 } = AREAS[area];
  const { word, color } = DRINKS[drink];
  const cx = w / 2, pale = drink === 'wine' && area === 'wine';
  const unit = Math.min(front, h * 0.9);
  const wave = h * 0.7;
  const size = Math.min((front * 0.86) / (word.length * 0.36), h * 0.34);
  const leaves = [];
  for (let k = -3; k <= 3; k++) {
    const ox = cx + k * front;
    if (ox < -front || ox > w + front) continue;
    leaves.push(
      frond(ox - front * 0.52, -h * 0.02, unit * 0.72, 48, LEAF), frond(ox + front * 0.52, -h * 0.02, unit * 0.72, 132, LEAF),
      frond(ox - front * 0.58, h * 0.3, unit * 0.5, 14, pale ? BRIGHT : '#0f7550'), frond(ox + front * 0.58, h * 0.3, unit * 0.5, 166, pale ? BRIGHT : '#0f7550'),
      frond(ox - front * 0.5, wave + h * 0.1, unit * 0.56, -52, BRIGHT), frond(ox + front * 0.5, wave + h * 0.1, unit * 0.56, -128, BRIGHT),
      frond(ox - front * 0.56, wave + h * 0.06, unit * 0.36, -24, GOLD), frond(ox + front * 0.56, wave + h * 0.06, unit * 0.36, -156, GOLD),
    );
  }
  let d = `M0 ${wave}`;
  for (let x = 0; x < w; x += front / 2) d += `q${front / 8} ${-h * 0.045} ${front / 4} 0t${front / 4} 0`;
  d += `V${h + 1}H0Z`;
  const text = side ? '' : `
    <circle cx="${cx}" cy="${h * sun}" r="${Math.min(front * 0.36, h * 0.27)}" fill="${GOLD}"/>
    <text x="${cx}" y="${h * sun + size * 0.33}" text-anchor="middle" font-size="${size}" fill="${DEEP}" stroke="${GOLD}" stroke-width="${size * 0.16}" paint-order="stroke" stroke-linejoin="round">${word}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 12}" height="${h * 12}" style="display:block">
    <rect width="${w}" height="${h}" fill="${pale ? '#f7f4ea' : JUNGLE}"/>
    ${leaves.join('')}
    <path d="${d}" fill="${color}"/><path d="${d}" fill="none" stroke="${GOLD}" stroke-width=".9"/>
    ${text}
    <rect y="${h - 2.2}" width="${w}" height="2.2" fill="${GOLD}"/><rect width="${w}" height="1.4" fill="${GOLD}"/>
  </svg>`;
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const font = fs.readFileSync(path.join(__dirname, '../fonts/sofia-sans-extra-condensed-latin-wght-normal.woff2')).toString('base64');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const area of Object.keys(AREAS)) for (const drink of Object.keys(DRINKS)) {
    await page.setContent(`<style>@font-face{font-family:L;src:url(data:font/woff2;base64,${font});font-weight:1 1000}body{margin:0}text{font-family:L;font-weight:850}</style>${art(area, drink)}`);
    await page.evaluate(() => document.fonts.load('850 20px L'));
    await page.locator('svg').screenshot({ path: path.join(out, `${area}-${drink}.png`) });
  }
  await browser.close();
})();
