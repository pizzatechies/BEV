const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/data.js');
const { drinks, packs, fits, defaultPack } = globalThis.Site;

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

test('covers the seven drinks and five packs in the design', () => {
  assert.deepEqual(Object.keys(drinks), ['sparkling', 'juice', 'dairy', 'beer', 'wine', 'spirits', 'coffee']);
  assert.deepEqual(Object.keys(packs), ['can', 'glass', 'pet', 'carton', 'pouch']);
});

test('uses the three agreed verdicts', () => {
  assert.deepEqual(Object.values(fits), ['Good fit', 'With conditions', 'Rarely fits']);
});

for (const [id, drink] of Object.entries(drinks)) {
  test(`${id}: every pack has a verdict, a note and what decides it`, () => {
    assert.deepEqual(Object.keys(drink.packs), Object.keys(packs));
    for (const [packId, entry] of Object.entries(drink.packs)) {
      assert.ok(entry.fit in fits, `${packId} verdict`);
      assert.ok(entry.note.length > 40, `${packId} note`);
      assert.ok(entry.decidedBy.length >= 1, `${packId} deciding factors`);
    }
  });

  test(`${id}: text is readable on the drink colour`, () => {
    const ratio = contrast(drink.color, drink.text);
    assert.ok(ratio >= 4.5, `contrast is ${ratio.toFixed(2)}`);
  });

  test(`${id}: opens on a pack that suits it`, () => {
    assert.equal(drink.packs[defaultPack(id)].fit, 'good');
  });
}
