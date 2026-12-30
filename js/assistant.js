// The assistant's thinking: finds the drink, the packs and the FAQ in a question, and answers from
// the format finder and js/faq.js. It runs in the visitor's browser and sends nothing anywhere.
(function (root) {
  const Site = (root.Site = root.Site || {});

  // Other names visitors use. Phrases come first, because "ginger beer" is not a beer.
  const DRINK_WORDS = [
    ['sparkling', ['ginger beer', 'root beer', 'soft drink', 'soft drinks', 'energy drink', 'energy drinks', 'sparkling water', 'sparkling drink', 'sparkling drinks']],
    ['coffee', ['cold brew', 'ready to drink coffee']],
    ['dairy', ['plant based', 'oat milk', 'dairy or plant based drinks']],
    ['spirits', ['spirit', 'spirits', 'gin', 'vodka', 'whisky', 'whiskey', 'rum', 'brandy', 'tequila', 'liquor', 'liqueur', 'cocktail', 'cocktails', 'waragi']],
    ['coffee', ['coffee', 'coffees', 'latte', 'espresso', 'cappuccino']],
    ['wine', ['wine', 'wines']],
    ['beer', ['beer', 'beers', 'lager', 'lagers', 'ale', 'ales', 'stout', 'cider', 'ipa', 'brewery', 'breweries']],
    ['juice', ['juice', 'juices', 'smoothie', 'smoothies', 'nectar']],
    ['dairy', ['dairy', 'milk', 'milkshake', 'milkshakes', 'yoghurt', 'yogurt', 'oat', 'soy', 'soya', 'almond', 'kefir']],
    ['sparkling', ['sparkling', 'soda', 'sodas', 'fizzy', 'carbonated', 'cola', 'tonic', 'seltzer', 'kombucha', 'lemonade']],
  ];
  const PACK_WORDS = {
    can: ['cans', 'canned', 'tin', 'tins', 'aluminium', 'aluminum'],
    glass: ['glass'],
    pet: ['pet', 'plastic'],
    carton: ['carton', 'cartons', 'tetra', 'tetrapak'],
    pouch: ['pouch', 'pouches', 'sachet', 'sachets', 'bag', 'bags', 'doypack', 'bag in box'],
  };
  const COMMON = new Set('a an and are about at be but by can could did do does for from get go had has have how i if im in into is it its me my no of off on or our out please put should so some tell that the their them then there these they this to too up us use using want was we what when where which who why will with work would you your explain help need like make any'.split(' '));

  const ENOUGH = 2; // one word that belongs to an answer

  const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const has = (text, phrase) => ` ${text} `.includes(` ${phrase} `);
  const stem = (word) => {
    if (word.length < 5) return word.replace(/([^s])s$/, '$1');
    return word.replace(/ies$/, 'y').replace(/([^s])s$/, '$1').replace(/(ation|able|ing|ed)$/, '').replace(/e$/, '');
  };
  const list = (items) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : items[0]);
  const capital = (text) => text[0].toUpperCase() + text.slice(1);

  // One slip of the keyboard: a letter wrong, missing, extra or swapped.
  function oneSlip(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    const [x, y] = [a.slice(i), b.slice(i)];
    return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }

  const entries = Site.faq.map((f) => ({ ...f, stems: new Set(plain(f.words).split(' ').filter(Boolean).map(stem)), own: new Set(plain(f.q).split(' ').filter((w) => !COMMON.has(w)).map(stem)) }));
  const known = new Set([
    ...COMMON, 'bottle', 'bottles', 'bottled', 'packaging', 'packs', 'drinks', ...entries.flatMap((f) => [...plain(f.words).split(' '), ...f.phrases.join(' ').split(' '), ...plain(f.q).split(' ')]),
    ...DRINK_WORDS.flatMap(([, words]) => words.join(' ').split(' ')), ...Object.values(PACK_WORDS).flat().join(' ').split(' '),
  ]);
  const knownStems = new Set([...known].map(stem));
  const spelt = (word) => {
    if (word.length < 5 || known.has(word) || knownStems.has(stem(word))) return word;
    return [...known].find((k) => k.length > 4 && oneSlip(word, k)) || word;
  };

  // "Can" is a pack in "wine in a can" and a verb in "can I".
  function namesTheCan(words) {
    const nouns = new Set('a the in into or vs versus and aluminium aluminum metal per than of for to with printed slim sleek'.split(' '));
    const links = new Set('or vs versus for and'.split(' '));
    return words.some((w, i) => w === 'can' && (i ? nouns.has(words[i - 1]) : links.has(words[1])));
  }

  function findDrink(text) {
    return DRINK_WORDS.find(([, words]) => words.some((w) => has(text, w)))?.[0];
  }
  function findPacks(text) {
    const packs = Object.keys(PACK_WORDS).filter((id) => PACK_WORDS[id].some((w) => has(text, w)) || (id === 'can' && namesTheCan(text.split(' '))));
    if (/\bbottles?\b/.test(text) && !packs.includes('glass') && !packs.includes('pet')) packs.push('glass', 'pet');
    return Object.keys(PACK_WORDS).filter((id) => packs.includes(id));
  }

  function findFaq(text) {
    const words = text.split(' ').map(stem);
    let best = { score: 0 };
    for (const f of entries) {
      const hits = new Set(words.filter((w) => f.stems.has(w))).size;
      const phrases = f.phrases.filter((p) => has(text, p)).length;
      const own = words.filter((w) => f.own.has(w)).length;
      let score = hits * 2 + phrases * 3 + own * 0.5;
      // Greetings and "which pack?" give way to anything more particular.
      if (f.unless?.some((w) => has(text, w))) score = 0;
      if (f.light) score = Math.min(score, ENOUGH - 0.1);
      if (text === plain(f.q)) score += 100;
      if (score > best.score) best = { ...f, score };
    }
    return best;
  }

  const finderLink = (drink, pack) => ['See it in the format finder', `index.html?drink=${drink}${pack ? `&pack=${pack}` : ''}`];
  const enquire = (drink, pack) => ['Enquire about this', `enquiry.html?drink=${drink}${pack ? `&pack=${pack}` : ''}`];

  function rate(drink, packs) {
    const { packs: notes, many } = Site.drinks[drink];
    const parts = packs.map((p) => `${capital(Site.packs[p].many)} for ${many}: ${Site.fits[notes[p].fit].toLowerCase()}. ${notes[p].note}`);
    const one = packs.length === 1 ? packs[0] : undefined;
    return { id: 'fit', text: parts.join('\n'), packs, links: [finderLink(drink, one), enquire(drink, one)], memory: { drink, pack: packs[0] } };
  }

  const byVerdict = (pairs) => Object.keys(Site.fits)
    .map((fit) => [fit, pairs.filter(([, f]) => f === fit).map(([name]) => name)])
    .filter(([, names]) => names.length)
    .map(([fit, names]) => `${Site.fits[fit]}: ${list(names)}.`).join('\n');

  function aboutDrink(id) {
    const drink = Site.drinks[id];
    const verdicts = byVerdict(Object.entries(drink.packs).map(([p, { fit }]) => [Site.packs[p].many, fit]));
    return { id: 'drink', text: `For ${drink.many}, ${drink.lead[0].toLowerCase()}${drink.lead.slice(1)}. ${drink.why}\n${verdicts}`, links: [finderLink(id), enquire(id)], memory: { drink: id } };
  }

  function aboutPacks(ids) {
    const drinksBy = (id) => Object.values(Site.drinks).map((d) => [d.many, d.packs[id].fit]);
    const text = ids.length === 1
      ? `${capital(Site.packs[ids[0]].many)}\n${byVerdict(drinksBy(ids[0]))}`
      : ids.map((id) => `${capital(Site.packs[id].many)}: good fit for ${list(drinksBy(id).filter(([, f]) => f === 'good').map(([name]) => name)) || 'none of the seven drinks without conditions'}.`).join('\n');
    return { id: 'pack', text: `${text}\nWhich drink is it for?`, links: [], memory: { pack: ids[0] } };
  }

  const passOn = (question) => ['Send this question', `enquiry.html?message=${encodeURIComponent(question.trim().slice(0, 300))}`];

  const PAGES = {
    finder: ['Open the format finder', 'index.html'],
    services: ['See our services', 'services.html'],
    'how-we-work': ['See how we work', 'how-we-work.html'],
    faq: ['Read the FAQs', 'faq.html'],
    about: ['About us', 'about.html'],
    enquiry: ['Send an enquiry', 'enquiry.html'],
  };

  // Turns the AI's answer into the same shape as a written one. It names drinks, packs and pages, and
  // anything the site doesn't know is dropped, so it can't put a link or picture of its own on the page.
  Site.fromAI = (question, said, memory = {}) => {
    const drink = Object.hasOwn(Site.drinks, said.drink) ? said.drink : undefined;
    const packs = (Array.isArray(said.packs) ? said.packs : []).filter((p) => Object.hasOwn(Site.packs, p)).slice(0, 2);
    const links = [];
    if (drink && packs.length) links.push(...rate(drink, packs).links);
    else if (Object.hasOwn(PAGES, said.page)) links.push(PAGES[said.page]);
    if (said.passOn) links.splice(1, 1, passOn(question));
    return {
      id: 'ai',
      text: String(said.text).replace(/\n{2,}/g, '\n').trim(),
      links,
      packs: drink ? packs : [],
      memory: { ...memory, ...(drink && { drink }), ...(packs[0] && { pack: packs[0] }) },
    };
  };

  // `memory` is what the last answer was about, so "what about glass?" makes sense.
  Site.reply = (question, memory = {}) => {
    const text = plain(question).split(' ').map(spelt).join(' ');
    const drink = findDrink(text);
    const packs = findPacks(text);
    const faq = findFaq(text);
    const answer = () => ({ id: faq.id, text: faq.a, links: faq.link ? [faq.link] : [], memory: { ...memory, ...(drink && { drink }) } });

    if (faq.score >= 100) return answer();
    if (faq.score >= ENOUGH && faq.over) return answer();
    if (drink && packs.length) return rate(drink, packs);
    // A short question with one half missing carries on from the last one.
    const follows = text.split(' ').length <= 5 && faq.score < ENOUGH;
    if (follows && packs.length && memory.drink) return rate(memory.drink, packs);
    if (follows && drink && memory.pack) return rate(drink, [memory.pack]);
    if (faq.score >= ENOUGH) return answer();
    if (drink) return aboutDrink(drink);
    if (packs.length) return aboutPacks(packs);
    if (faq.light && faq.score >= 1) return answer();
    return {
      id: 'unknown',
      text: 'I don’t have a written answer to that. You can send your question to the team, or try one of these.',
      links: [passOn(question)],
      suggest: true,
      memory,
    };
  };
})(globalThis);
