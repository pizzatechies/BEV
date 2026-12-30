const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['data', 'faq', 'asks', 'assistant']) require(`../js/${f}.js`);
const { reply, faq, drinks, packs } = globalThis.Site;

// What a visitor types, and the FAQ that should answer it.
const QUESTIONS = {
  cost: ['How much does it cost?', 'what are your prices', 'how much do you charge for a project', 'can I get a quotation', 'price of cans for beer', 'are your services free', 'is there a discount'],
  cheapest: ['which pack is cheapest', 'what is the cheapest packaging for juice'],
  saving: ['can you make my bottle cheaper', 'we want to reduce the cost of our current pack'],
  minimum: ['what is the minimum order', 'MOQ for printed cans?', 'can I order a small batch'],
  time: ['how long does it take', 'How soon can we launch?', 'what is the lead time for cans'],
  copacker: ['I dont have a filling line', 'do you know any co-packers', 'who can fill my cans', 'can you find a supplier'],
  trial: ['what is a line trial', 'do you do testing'],
  green: ['which pack is most sustainable', 'is PET recyclable?', 'which is better for the planet, glass or cans', 'are cartons recylable', 'I want eco friendly packaging'],
  labels: ['do you check labels', 'what are the labelling regulations in Kenya'],
  services: ['what do you do', 'What services do you offer?'],
  stages: ['how does it work', 'what are the steps', 'explain your process'],
  commit: ['do I have to do the whole project', 'I only need help with one part of it'],
  start: ['how do I get started', 'what information do you need'],
  new: ['I am launching a new drink', 'do you work with small brands', 'im a startup'],
  other: ['what about bottled water', 'can you help with iced tea'],
  shelf: ['how do I get a longer shelf life', 'when will my drink expire'],
  sell: ['do you sell bottles', 'where can I buy glass bottles', 'do you print cans'],
  artwork: ['can you design my label'],
  problem: ['my cans are leaking', 'why are my pouches swelling'],
  clients: ['who do you work with', 'do you have case studies'],
  aseptic: ['what is aseptic'],
  'pet-plastic': ['what is PET'],
  choose: ['which packaging should I use', 'what is the best pack'],
  contact: ['can I talk to someone', 'what is your phone number', 'whatsapp?', 'I have a complaint', 'what happens after I send an enquiry'],
  where: ['where are you based', 'do you work in Uganda'],
  jobs: ['are you hiring', 'are there vacancies at your company'],
  hotfill: ['can we fill the juice while it is hot'],
  pasteurise: ['do i have to pasteurise it'],
  closures: ['should we use a cork or a screw cap'],
  'glass-colour': ['does brown glass protect better than clear'],
  returnable: ['are refillable bottles a good idea'],
  robot: ['are you a real person', 'is this AI'],
  hello: ['hi', 'Hello there'],
  thanks: ['thanks!', 'ok thank you'],
  'wine-sparkling': ['can I put sparkling wine in a can', 'best bottle for prosecco'],
};
for (const [id, list] of Object.entries(QUESTIONS)) {
  test(`answers questions about: ${id}`, () => {
    for (const q of list) assert.equal(reply(q).id, id, `"${q}"`);
  });
}

// Questions that name a drink or a pack are answered from the format finder.
const FITS = {
  'Can I put wine in a can?': ['wine', ['can']],
  'can wine go in cans': ['wine', ['can']],
  'is a carton ok for milk': ['dairy', ['carton']],
  'does beer work in plastic bottles': ['beer', ['pet']],
  'cans or glass for beer?': ['beer', ['can', 'glass']],
  'Can or glass for lager': ['beer', ['can', 'glass']],
  'gin in a pouch': ['spirits', ['pouch']],
  'tetra pak for orange juice': ['juice', ['carton']],
  'soda in tins': ['sparkling', ['can']],
  'what bottle should I use for cold brew': ['coffee', ['glass', 'pet']],
  'ginger beer in cans': ['sparkling', ['can']],
  'oat milk in a glass bottle': ['dairy', ['glass']],
  'yoghurt in sachets': ['dairy', ['pouch']],
  'how long will my juice last in a carton': ['juice', ['carton']],
  'bag in box for wine': ['wine', ['pouch']],
};
for (const [q, [drink, wanted]] of Object.entries(FITS)) {
  test(`rates the pack: ${q}`, () => {
    const r = reply(q);
    assert.equal(r.id, 'fit');
    assert.deepEqual([r.memory.drink, r.packs], [drink, wanted]);
    for (const p of wanted) assert.ok(r.text.includes(drinks[drink].packs[p].note), p);
  });
}

test('a drink on its own lists every pack by verdict', () => {
  const r = reply('I make beer');
  assert.equal(r.id, 'drink');
  assert.match(r.text, /Good fit: cans and glass bottles\./);
  assert.match(r.text, /Rarely fits: cartons and pouches\./);
});

test('a pack on its own lists the drinks it suits', () => {
  const r = reply('tell me about pouches');
  assert.equal(r.id, 'pack');
  assert.match(r.text, /With conditions: juice/);
});

test('comparing packs without a drink asks which drink it is', () => {
  const r = reply('whats the difference between glass and pet');
  assert.match(r.text, /Glass bottles: good fit for[^]*PET bottles: good fit for[^]*Which drink is it for\?/);
  assert.match(reply('compare cans and pouches').text, /Pouches: good fit for none/);
});

test('numbers of weeks in a complaint are not a question about project time', () => {
  assert.equal(reply('my juice goes brown after 2 weeks').id, 'drink');
});

test('follow-up questions keep the subject', () => {
  let r = reply('can I put wine in a can?');
  r = reply('what about glass?', r.memory);
  assert.deepEqual([r.memory.drink, r.packs], ['wine', ['glass']]);
  r = reply('and beer?', r.memory);
  assert.deepEqual([r.memory.drink, r.packs], ['beer', ['glass']]);
});

test('"can" as a verb is not a pack', () => {
  for (const q of ['Can you help me?', 'what can you do', 'can we meet', 'How can I pay']) assert.notEqual(reply(q).id, 'pack', q);
});

test('says so when it has no answer, and offers to pass the question on', () => {
  for (const q of ['who won the football', 'what is the weather today', 'asdfgh', '???', 'can you visit our factory', 'who is the founder', 'how much sugar is in it', 'tell me a joke']) {
    const r = reply(q);
    assert.equal(r.id, 'unknown', q);
    assert.ok(r.links[0][1].startsWith('enquiry.html?message='), q);
  }
  const { links } = reply('Do you like shoes & hats?');
  assert.equal(new URLSearchParams(links[0][1].split('?')[1]).get('message'), 'Do you like shoes & hats?');
});

test('every answer has a question, some words to match and a unique id', () => {
  assert.equal(new Set(faq.map((f) => f.id)).size, faq.length);
  for (const f of faq) assert.ok(f.q && f.a.length > 20 && (f.words || f.phrases.length), f.id);
});

test('asking a listed question word for word gives its own answer', () => {
  for (const f of faq) assert.equal(reply(f.q).id, f.id, f.q);
});

test('every drink and pack can be asked about by name', () => {
  for (const [d, drink] of Object.entries(drinks)) for (const [p, pack] of Object.entries(packs)) {
    const r = reply(`${pack.many} for ${drink.many}`);
    assert.deepEqual([r.memory.drink, r.packs], [d, [p]], `${pack.many} for ${drink.many}`);
  }
});
