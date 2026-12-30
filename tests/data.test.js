const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/data.js');
const { drinks, packs, fits, defaultPack } = globalThis.Site;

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

  test(`${id}: opens on a pack that suits it`, () => {
    assert.equal(drink.packs[defaultPack(id)].fit, 'good');
  });
}
