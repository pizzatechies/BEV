const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
for (const f of ['data', 'faq', 'asks', 'assistant', 'meaning']) require(`../js/${f}.js`);
const { faq, asks, reply } = globalThis.Site;

const read = (name) => fs.readFileSync(path.join(__dirname, '..', 'model', name));
const model = read('model.bin');
const known = JSON.parse(read('known.json'));
const numbers = read('known.bin');
const embed = createModel(model.buffer.slice(model.byteOffset, model.byteOffset + model.length), read('vocab.txt').toString());
const search = createSearch(embed, known, new Int8Array(numbers.buffer, numbers.byteOffset, numbers.length));

test('the model knows every question in js/faq.js and js/asks.js (if this fails, run "npm run teach")', () => {
  const wanted = [...faq.map((f) => [f.id, f.q]), ...Object.entries(asks).flatMap(([id, list]) => list.map((q) => [id, q]))];
  assert.deepEqual(known, wanted);
  assert.equal(numbers.length, known.length * 384);
});

test('every example belongs to an answer', () => {
  const ids = new Set(['-', ...faq.map((f) => f.id)]);
  for (const id of Object.keys(asks)) assert.ok(ids.has(id), id);
});

test('the model still gives the numbers that were saved', () => {
  for (const i of [0, 100, 400]) {
    const saved = numbers.subarray(i * 384, (i + 1) * 384);
    const signed = new Int8Array(saved.buffer, saved.byteOffset, 384);
    const now = embed(known[i][1]);
    const alike = now.reduce((sum, n, j) => sum + n * signed[j], 0) / Math.hypot(...signed);
    assert.ok(alike > 0.999, `${known[i][1]}: ${alike}`);
  }
});

// None of these is in js/asks.js. Words alone get most of them wrong.
const NEW = {
  cost: ['whats your day rate', 'could you give me a rough price'],
  minimum: ['smallest run possible for printed cans', 'whats the least amount of cartons i can get made'],
  copacker: ['do you know a plant that can fill for us', 'we are just a kitchen with no equipment'],
  shelf: ['my smoothie goes sour quickly', 'need my drink to survive six months'],
  green: ['whats kinder to the planet', 'our buyers keep asking about recycling'],
  trial: ['do you come along on the day of filling'],
  problem: ['the lids keep popping off', 'bottles are breaking during transport'],
  new: ['its only an idea right now', 'my business is brand new'],
  choose: ['so many options im confused'],
  where: ['do you serve customers in rwanda'],
  contact: ['whats your email'],
  returnable: ['is it worth taking bottles back and washing them'],
  hotfill: ['we bottle at 85 degrees what pack works'],
  fit: ['can i sell gin in a carton', 'would a pouch work for juice', 'Can I put wine in a can?'],
  drink: ['I make yoghurt'],
  pack: ['tell me about cartons'],
  unknown: ['who won the match yesterday', 'how do i train my dog', 'what is the capital of france', 'asdfgh'],
};
for (const [id, list] of Object.entries(NEW)) {
  test(`understands new ways of asking about: ${id}`, () => {
    for (const q of list) assert.equal(reply(q, {}, search(q)).id, id, `"${q}"`);
  });
}

test('follow-up questions keep the subject with the model too', () => {
  const first = reply('Can I put wine in a can?', {}, search('Can I put wine in a can?'));
  const next = reply('what about glass?', first.memory, search('what about glass?'));
  assert.deepEqual([next.id, next.memory.drink, next.packs], ['fit', 'wine', ['glass']]);
});

test('odd questions do no harm', () => {
  for (const q of ['', '???', '😀', 'ñandú café', 'x'.repeat(300), 'cans '.repeat(60)]) assert.ok(Object.values(search(q)).every(Number.isFinite), q);
});
