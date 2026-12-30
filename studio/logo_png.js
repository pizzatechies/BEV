// Turns the logo SVG files into PNG, for programs that cannot place an SVG.
// Usage: node studio/logo_png.js   (needs Playwright; run studio/logo.py first)
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const dir = path.join(__dirname, '../images/logo');
const FILES = [
  ['logo', 2400], ['logo-on-dark', 2400], ['logo-one-colour', 2400], ['logo-white', 2400],
  ['stacked', 2000], ['stacked-on-dark', 2000], ['icon', 512], ['icon', 180, 'touch-icon'],
];

(async () => {
  const browser = await chromium.launch();
  await Promise.all(FILES.map(async ([name, width, as = name]) => {
    let svg = fs.readFileSync(path.join(dir, `${name}.svg`), 'utf8');
    const [, , w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    if (as === 'touch-icon') svg = svg.replace(/ rx="\d+"/, ''); // phones round the corners themselves
    const height = Math.round((width * h) / w);
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(`<style>body{margin:0}svg{display:block;width:${width}px;height:${height}px}</style>${svg}`);
    await page.screenshot({ path: path.join(dir, `${as}.png`), omitBackground: true });
  }));
  await browser.close();
})();
