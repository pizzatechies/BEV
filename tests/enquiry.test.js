const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/enquiry.js');
const { enquiryText, mailtoHref } = globalThis.Site;

const full = {
  name: 'Zoë Ångström',
  company: 'Fizz & Sons',
  email: 'zoe@example.com',
  drink: 'Sparkling',
  pack: 'Can',
  stage: 'Launching a new drink',
  volume: '50,000 a year',
  message: 'Can we use 100% recycled PET?\nOr cans = better?',
};

test('writes every answered field on its own line', () => {
  const { subject, body } = enquiryText(full);
  assert.equal(subject, 'Packaging enquiry from Fizz & Sons');
  assert.equal(body, [
    'Name: Zoë Ångström',
    'Company: Fizz & Sons',
    'Email: zoe@example.com',
    'Drink: Sparkling',
    'Format: Can',
    'Project: Launching a new drink',
    'Volume: 50,000 a year',
    '',
    'Can we use 100% recycled PET?',
    'Or cans = better?',
  ].join('\n'));
});

test('leaves out what was not answered', () => {
  const { subject, body } = enquiryText({
    name: 'Sam', company: '  ', email: 's@example.com', drink: '', pack: '', stage: '', volume: '', message: 'Hello',
  });
  assert.equal(subject, 'Packaging enquiry from Sam');
  assert.equal(body, 'Name: Sam\nEmail: s@example.com\n\nHello');
});

test('email link keeps accents, symbols and line breaks intact', () => {
  const text = enquiryText(full);
  const href = mailtoHref('hello@example.com', text);
  assert.ok(href.startsWith('mailto:hello@example.com?subject='));
  assert.ok(!href.includes('+'), 'spaces must be %20, not +');
  const query = Object.fromEntries(href.split('?')[1].split('&').map((p) => p.split('=').map(decodeURIComponent)));
  assert.equal(query.subject, text.subject);
  assert.equal(query.body, text.body.replace(/\n/g, '\r\n'));
});
