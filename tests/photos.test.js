const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../js/data.js');
require('../js/photos.js');
const { drinks, packs, packPhoto } = globalThis.Site;
const root = path.join(__dirname, '..');

for (const drink of Object.keys(drinks)) {
  test(`${drink}: every photo the finder asks for exists`, () => {
    for (const pack of Object.keys(packs)) {
      const { empty, full } = packPhoto(pack, drink);
      assert.ok(fs.existsSync(path.join(root, empty)), empty);
      if (full) assert.ok(fs.existsSync(path.join(root, full)), full);
    }
  });

  test(`${drink}: packs fill as far as they fit`, () => {
    for (const pack of Object.keys(packs)) {
      const { full, cut, height } = packPhoto(pack, drink);
      const { fit } = drinks[drink].packs[pack];
      if (fit === 'rarely') assert.equal(full, null);
      if (fit === 'good') assert.equal(cut, 0);
      if (fit === 'conditions') assert.ok(cut > 100 * (1 - (height * 0.6) / 320) && cut < 100, `${pack} cut ${cut}`);
    }
  });
}

test('the glass bottle changes with the drink', () => {
  assert.equal(packPhoto('glass', 'wine').volume, '750 ml');
  assert.equal(packPhoto('glass', 'beer').volume, '330 ml');
});
