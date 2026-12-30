const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '../css/site.css'), 'utf8');
const color = (name) => css.match(new RegExp(`--${name}:(#[0-9a-f]{6})`))[1];
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

for (const [text, ground] of [['ink', 'golden'], ['white', 'jungle'], ['white', 'deep'], ['golden', 'deep'], ['golden', 'jungle'], ['jungle', 'white']]) {
  test(`${text} text is readable on ${ground}`, () => {
    const ratio = contrast(color(text), color(ground));
    assert.ok(ratio >= 4.5, `contrast is ${ratio.toFixed(2)}`);
  });
}
