// The assistant's window, on every page. js/assistant.js works out the answers.
(function (root) {
  const { Site } = root;
  const { reply, store, showPack, shotHtml, packs, drinks, fits } = Site;
  const START = ['Can I put wine in a can?', 'How much does it cost?', 'I don’t have a filling line'];
  const OTHERS = ['Which pack is the most sustainable?', 'How long does a project take?', 'What do you need from me to start?'];
  const askAI = Site.connectAI();
  const ABOUT = askAI
    ? 'Answers by AI (Claude), which can be wrong. Don’t share private details.'
    : 'Automated answers from our FAQs and format notes';
  const WELCOME = { text: 'Hello. Ask me which pack suits your drink, how a project runs, or what it takes to start.', chips: START };

  const make = (tag, props = {}, ...children) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...children);
    return el;
  };

  // The logo's own wheels, which turn while the assistant looks something up.
  const logo = document.querySelector('.top .brand svg');
  const mark = `<svg class="chat-mark" viewBox="0 0 124 112" aria-hidden="true">${logo.querySelector('g').outerHTML}${logo.querySelector('.glass').outerHTML}</svg>`;

  const box = make('div', { className: 'chat' });
  box.innerHTML = `
    <div class="chat-panel" id="chat-panel" role="dialog" aria-labelledby="chat-title" aria-describedby="chat-about" hidden>
      <div class="chat-head">${mark}
        <div><h2 id="chat-title">Packaging assistant</h2><p id="chat-about">${ABOUT}</p></div>
        <button class="chat-close" type="button" aria-label="Close the assistant"></button>
      </div>
      <div class="chat-log" role="log" aria-label="Conversation" tabindex="0"></div>
      <form class="chat-form">
        <input aria-label="Your question" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="Type your question">
        <button class="button">Ask</button>
      </form>
    </div>
    <button class="chat-open" type="button" aria-expanded="false" aria-controls="chat-panel">Ask a question</button>`;
  document.body.append(box);
  const [panel, log, form, input, opener] = ['.chat-panel', '.chat-log', '.chat-form', '.chat-form input', '.chat-open'].map((s) => box.querySelector(s));

  const earlier = store.get('chat');
  box.classList.toggle('new', !earlier); // the button makes its entrance once, not on every page
  const state = earlier || { open: false, entries: [], memory: {} };
  const save = () => store.set('chat', { ...state, entries: state.entries.slice(-30) });

  function bubble({ asked, text, links = [], packs: shown = [], drink, chips = [] }) {
    if (asked) return make('p', { className: 'said', textContent: asked });
    const el = make('div', { className: 'answer' });
    if (shown.length) {
      const row = make('div', { className: 'chat-shots' });
      for (const id of shown) {
        const shot = make('span', { className: 'shot', innerHTML: shotHtml });
        const { fit } = drinks[drink].packs[id];
        row.append(make('div', {}, shot, make('span', { className: `fit ${fit}`, textContent: fits[fit] }), make('span', { className: 'visually-hidden', textContent: ` ${packs[id].name}` })));
        showPack(shot, id, drink);
      }
      el.append(row);
    }
    for (const line of text.split('\n')) el.append(make('p', { textContent: line }));
    if (links.length) el.append(make('p', { className: 'chat-links' }, ...links.map(([label, href]) => make('a', { textContent: label, href }))));
    if (chips.length) {
      el.append(make('div', { className: 'chips' }, ...chips.map((q) => {
        const chip = make('button', { type: 'button', textContent: q });
        chip.addEventListener('click', () => ask(q));
        return chip;
      })));
    }
    return el;
  }

  function add(entry) {
    const el = bubble(entry);
    log.append(el);
    // Bring the question and the start of its answer into view, not the end of a long answer.
    const first = el.previousElementSibling?.matches('.said') ? el.previousElementSibling : el;
    log.scrollTop = first.offsetTop - log.offsetTop - 12;
    return el;
  }

  function setOpen(open, focus = true) {
    state.open = open;
    save();
    panel.hidden = !open;
    opener.setAttribute('aria-expanded', open);
    opener.textContent = open ? 'Close' : 'Ask a question';
    if (open) log.scrollTop = log.scrollHeight;
    if (open && focus && Site.moving()) {
      panel.animate([{ clipPath: 'inset(100% 0 0 0 round 14px)' }, { clipPath: 'inset(0 round 14px)' }], { duration: 450, easing: 'cubic-bezier(.2,.75,.2,1)' });
    }
    if (focus) (open ? input : opener).focus({ preventScroll: true });
  }

  let busy = Promise.resolve();
  function ask(question) {
    const asked = question.trim().slice(0, 300);
    if (!asked) return;
    if (panel.hidden) setOpen(true);
    state.entries.push({ asked });
    add({ asked });
    save();
    // Questions sent quickly are answered in order.
    busy = busy.then(async () => {
      const written = reply(asked, state.memory);
      const thinking = make('div', { className: 'thinking', innerHTML: mark });
      if (askAI || Site.moving()) {
        log.append(thinking);
        log.scrollTop = log.scrollHeight;
      }
      const answered = askAI
        ? await askAI(asked, state.entries, state.memory, written, () => {
          thinking.append(make('p', { textContent: 'The assistant is starting up. This can take a minute.' }));
        })
        : await new Promise((done) => { setTimeout(done, Site.moving() ? 650 : 0, written); });
      thinking.remove();
      const { memory, suggest, text, links, packs: shown } = answered;
      state.memory = memory;
      const entry = { text, links, packs: shown, drink: memory.drink, chips: suggest ? OTHERS : [] };
      state.entries.push(entry);
      add(entry);
      save();
    });
  }
  Site.ask = ask;

  save();
  add(WELCOME);
  state.entries.forEach(add);
  // The conversation follows the visitor from page to page. On a phone the window would hide the page they went to.
  if (state.open) setOpen(matchMedia('(min-width:900px)').matches, false);

  opener.addEventListener('click', () => setOpen(panel.hidden));
  box.querySelector('.chat-close').addEventListener('click', () => setOpen(false));
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) setOpen(false);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ask(input.value);
    input.value = '';
  });
})(globalThis);
