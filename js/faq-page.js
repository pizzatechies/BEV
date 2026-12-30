// The FAQs page: lists the questions in js/faq.js, and hands typed questions to the assistant.
(function () {
  const { faq, ask } = globalThis.Site;
  const make = (tag, props = {}, ...children) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...children);
    return el;
  };

  const listed = faq.filter((f) => !f.chatOnly);
  for (const group of new Set(listed.map((f) => f.group))) {
    document.getElementById('faq').append(make('div', { className: 'faq-group' },
      make('h2', { textContent: group }),
      make('div', {}, ...listed.filter((f) => f.group === group).map((f) => make('details', {},
        make('summary', { textContent: f.q }),
        make('div', { className: 'answer' }, make('p', { textContent: f.a }), make('p', {}, make('a', { textContent: f.link[0], href: f.link[1] }))))))));
  }

  document.getElementById('ask-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('ask-input');
    if (input.value.trim()) ask(input.value);
    input.value = '';
  });
})();
