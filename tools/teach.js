// Works out the AI model's numbers for every question in js/faq.js and js/asks.js, and saves them in
// model/known.json and model/known.bin. Run `npm run teach` after changing either file.
const fs = require('node:fs');
const path = require('node:path');
for (const f of ['data', 'faq', 'asks', 'meaning']) require(`../js/${f}.js`);

const folder = path.join(__dirname, '..', 'model');
const read = (name) => fs.readFileSync(path.join(folder, name));
const model = read('model.bin');
const embed = createModel(model.buffer.slice(model.byteOffset, model.byteOffset + model.length), read('vocab.txt').toString());

const questions = [
  ...Site.faq.map((f) => [f.id, f.q]),
  ...Object.entries(Site.asks).flatMap(([topic, asks]) => asks.map((q) => [topic, q])),
];

// Questions already worked out are kept, so a small change takes a second.
const done = new Map();
if (!process.argv.includes('--all') && fs.existsSync(path.join(folder, 'known.json'))) {
  const known = JSON.parse(read('known.json'));
  const numbers = read('known.bin');
  const width = numbers.length / known.length;
  known.forEach(([, q], i) => done.set(q, numbers.subarray(i * width, (i + 1) * width)));
}
let added = 0;
const rows = questions.map(([, q]) => {
  if (done.has(q)) return done.get(q);
  added++;
  const numbers = embed(q);
  const most = Math.max(...numbers.map(Math.abs));
  return Buffer.from(Int8Array.from(numbers, (n) => Math.round((n / most) * 127)).buffer);
});
fs.writeFileSync(path.join(folder, 'known.json'), `[\n${questions.map((q) => JSON.stringify(q)).join(',\n')}\n]\n`);
fs.writeFileSync(path.join(folder, 'known.bin'), Buffer.concat(rows));
console.log(`${questions.length} questions known, ${added} of them new.`);
