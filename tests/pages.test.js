const test = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
const names = readdirSync(root).filter((f) => f.endsWith('.html'));
// Comments hold instructions and spare text for whoever edits the page, not content.
const pages = Object.fromEntries(names.map((n) => [n, readFileSync(join(root, n), 'utf8').replace(/<!--[^]*?-->/g, '')]));
require('../js/data.js');
require('../js/faq.js');
const { Site } = globalThis;

const all = (html, pattern) => [...html.matchAll(pattern)].map((m) => m[1]);
const only = (html, tag) => {
  const found = all(html, new RegExp(`(<${tag}[ >][^]*?</${tag}>)`, 'g'));
  assert.equal(found.length, 1, `one <${tag}>`);
  return found[0];
};

function checkLink(href, from) {
  const [path, anchor] = href.split('#');
  const file = path.split('?')[0] || from;
  assert.ok(existsSync(join(root, file)), `${from}: ${href} is missing`);
  if (anchor) assert.match(pages[file], new RegExp(`id="${anchor}"`), `${from}: nothing at ${href}`);
}

test('the site has the six pages in its menu', () => {
  assert.deepEqual(names.sort(), ['about.html', 'enquiry.html', 'faq.html', 'how-we-work.html', 'index.html', 'services.html']);
});

test('every page has the same header and footer', () => {
  for (const tag of ['header', 'footer']) {
    const versions = new Set(names.map((n) => only(pages[n], tag).replace(/ aria-current="page"/g, '')));
    assert.equal(versions.size, 1, tag);
  }
});

test('the header marks the page the visitor is on', () => {
  for (const n of names) {
    assert.deepEqual(all(only(pages[n], 'header'), /href="([^"]+)" aria-current="page"/g), [n]);
  }
});

test('every page has its own title, description and one main heading', () => {
  for (const pattern of [/<title>(.+?)<\/title>/g, /<meta name="description" content="(.+?)">/g]) {
    const texts = names.flatMap((n) => all(pages[n], pattern));
    assert.equal(new Set(texts).size, names.length);
  }
  for (const n of names) assert.equal(all(pages[n], /(<h1[ >])/g).length, 1, n);
});

test('every link, picture and script on the site exists', () => {
  for (const n of names) {
    const links = all(pages[n], /(?:href|src|poster)="([^"]+)"/g).filter((h) => !/^(https?|mailto|data):/.test(h));
    assert.ok(links.length > 10, n);
    for (const href of links) checkLink(href, n);
  }
  for (const f of Site.faq) if (f.link) checkLink(f.link[1], 'faq.html');
});

test('ids are not repeated on a page', () => {
  for (const n of names) {
    const ids = all(pages[n], / id="([^"]+)"/g);
    assert.equal(new Set(ids).size, ids.length, n);
  }
});

test('no unfinished text is visible', () => {
  for (const n of names) assert.doesNotMatch(pages[n], /class="todo"|lorem ipsum|\bTODO\b|\bTBC\b/i, n);
});
