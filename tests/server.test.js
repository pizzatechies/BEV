const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server/app.js');
const answerWith = require('../server/answer.js');
const limits = require('../server/limits.js');
require('../js/assistant.js');
require('../js/ai.js');

const { Site } = globalThis;
const SITE = 'https://site.example';
const said = { text: 'Yes, with a tested liner.', drink: 'wine', packs: ['can'], page: 'finder', passOn: false };

async function running(options, use) {
  const server = app({ answer: async () => said, allow: () => true, origins: [SITE], log() {}, ...options });
  await new Promise((done) => { server.listen(0, '127.0.0.1', done); });
  const url = `http://127.0.0.1:${server.address().port}`;
  const ask = (body, headers = {}) => fetch(`${url}/ask`, {
    method: 'POST', headers: { Origin: SITE, 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  try {
    await use({ url, ask });
  } finally {
    server.closeAllConnections();
    await new Promise((done) => { server.close(done); });
  }
}

// Stands in for Claude, and keeps the request it was sent.
function fakeClaude(response) {
  const sent = [];
  const create = async (request) => {
    sent.push(request);
    return { stop_reason: 'end_turn', usage: {}, content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: JSON.stringify(said) }], ...response };
  };
  return { sent, client: { beta: { messages: { create } } } };
}

test('a question from the website is answered', () => running({}, async ({ ask }) => {
  const response = await ask({ question: 'Wine in a can?', history: [{ question: 'Hello', answer: 'Hello.' }] });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), SITE);
  assert.deepEqual(await response.json(), said);
}));

test('other websites are turned away', () => running({}, async ({ ask }) => {
  const response = await ask({ question: 'Hello' }, { Origin: 'https://elsewhere.example' });
  assert.equal(response.status, 403);
  assert.equal(response.headers.get('access-control-allow-origin'), null);
}));

test('requests without a proper question never reach Claude', () => {
  const answer = () => assert.fail('asked Claude');
  return running({ answer }, async ({ ask }) => {
    const bad = ['', 'not json', 'null', {}, { question: '  ' }, { question: 7 }, { question: 'x'.repeat(301) }, { question: 'Hi', history: 'x' },
      { question: 'Hi', history: [{ question: 'Hi' }] }, { question: 'Hi', history: Array(7).fill({ question: 'a', answer: 'b' }) }];
    for (const body of bad) assert.equal((await ask(body)).status, 400, JSON.stringify(body));
    assert.equal((await ask({ question: 'Hi', extra: 'x'.repeat(30_000) })).status, 413);
  });
});

test('says when it is not ready, over the limit or has failed, without giving details away', async () => {
  await running({ answer: null }, async ({ url, ask }) => {
    assert.deepEqual(await (await fetch(`${url}/health`)).json(), { ready: false, lastFailure: null });
    assert.equal((await ask({ question: 'Hi' })).status, 503);
  });
  await running({ allow: () => false }, async ({ ask }) => assert.equal((await ask({ question: 'Hi' })).status, 429));
  const logged = [];
  await running({ answer: async () => { throw Object.assign(new Error('invalid key sk-123'), { status: 401 }); }, log: (line) => logged.push(line) }, async ({ url, ask }) => {
    const response = await ask({ question: 'Hi' });
    assert.equal(response.status, 502);
    assert.doesNotMatch(await response.text(), /sk-123/);
    assert.deepEqual(await (await fetch(`${url}/health`)).json(), { ready: true, lastFailure: 401 });
  });
  assert.match(logged[0], /invalid key/);
});

test('limits hold for one visitor, for everyone, and start again the next day', () => {
  let time = 1e12;
  const allow = limits({ perDay: 5, visitorPerDay: 4, visitorPerFiveMinutes: 2, now: () => time });
  assert.deepEqual([allow('a'), allow('a'), allow('a')], [true, true, false]);
  time += 6 * 60_000;
  assert.deepEqual([allow('a'), allow('a'), allow('b'), allow('b')], [true, true, true, false]);
  time += 24 * 60 * 60_000;
  assert.equal(allow('a'), true);
});

test('Claude is given every answer and every verdict on the site', () => {
  for (const f of Site.faq) if (!f.light) assert.ok(answerWith.SYSTEM.includes(f.a), f.q);
  for (const drink of Object.values(Site.drinks)) {
    for (const [id, { fit, note }] of Object.entries(drink.packs)) {
      assert.ok(answerWith.SYSTEM.includes(`- ${Site.packs[id].name}: ${Site.fits[fit]}. ${note}`), `${drink.name} ${id}`);
    }
  }
});

test('the conversation is sent in order, with fixed instructions', async () => {
  const { sent, client } = fakeClaude();
  const logged = [];
  assert.deepEqual(await answerWith(client, (line) => logged.push(line))('And glass?', [{ question: 'Wine in a can?', answer: 'With conditions.' }]), said);
  assert.deepEqual(sent[0].messages.map((m) => [m.role, m.content]), [['user', 'Wine in a can?'], ['assistant', 'With conditions.'], ['user', 'And glass?']]);
  assert.equal(sent[0].system[0].text, answerWith.SYSTEM);
  assert.doesNotMatch(logged.join(), /glass/i, 'questions are not logged');
});

test('a refusal is passed on politely, and a cut-off answer is not shown', async () => {
  const refused = await answerWith(fakeClaude({ stop_reason: 'refusal', content: [] }).client, () => {})('x', []);
  assert.equal(refused.passOn, true);
  for (const stop of ['max_tokens', 'schema_enforcement_failed']) {
    await assert.rejects(answerWith(fakeClaude({ stop_reason: stop }).client, () => {})('x', []), /No usable answer/);
  }
});

test('the website shows only drinks, packs and pages it knows', () => {
  const shown = Site.fromAI('Q?', said);
  assert.deepEqual(shown.packs, ['can']);
  assert.deepEqual(shown.links.map(([, href]) => href), ['index.html?drink=wine&pack=can', 'enquiry.html?drink=wine&pack=can']);
  assert.deepEqual(shown.memory, { drink: 'wine', pack: 'can' });
  const odd = Site.fromAI('Q?', { text: 'x', drink: '__proto__', packs: ['toString', 'can'], page: 'javascript:alert(1)' });
  assert.deepEqual([odd.packs, odd.links], [[], []]);
  assert.deepEqual(Site.fromAI('Your price?', { ...said, drink: 'none', packs: [], page: 'none', passOn: true }).links, [['Send this question', 'enquiry.html?message=Your%20price%3F']]);
});

test('the website falls back to its written answer', async (t) => {
  const send = fetch;
  t.mock.method(globalThis, 'fetch', (url, options = {}) => send(url, { ...options, headers: { ...options.headers, Origin: SITE } })); // as a browser does
  const written = { id: 'cost', text: 'Written answer', links: [] };
  const askAt = (url, options) => Site.connectAI(url, options)('Hi', [], {}, written, () => {});
  assert.equal(Site.connectAI(''), null);
  assert.equal(await askAt('http://127.0.0.1:9', { patience: 500 }), written, 'server unreachable');
  await running({ answer: null }, async ({ url }) => assert.equal(await askAt(url), written, 'no key'));
  await running({ answer: async () => { throw new Error('down'); } }, async ({ url }) => assert.equal(await askAt(url), written, 'Claude down'));
  await running({}, async ({ url }) => assert.equal((await askAt(url)).text, said.text, 'all well'));
});
