const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const dir = path.join(root, 'images/logo');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.svg'));

test('logo files need no font and use only the brand colours', () => {
  assert.equal(files.length, 13);
  for (const file of files) {
    const svg = fs.readFileSync(path.join(dir, file), 'utf8');
    assert.doesNotMatch(svg, /<text|font|<image|href/, file);
    for (const [, color] of svg.matchAll(/fill="([^"]+)"/g)) assert.ok(['#0b5d41', '#ffc526', '#ffffff'].includes(color), `${file} uses ${color}`);
  }
});

test('the header shows the same bottle as the logo files', () => {
  const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const bottle = page.match(/class="glass" d="([^"]+)"/)[1];
  for (const file of files) assert.ok(fs.readFileSync(path.join(dir, file), 'utf8').includes(bottle), file);
});
