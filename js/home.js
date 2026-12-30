// The home page: the format finder, and the list of services that shows each one's photo.
(function () {
  const { drinks, packs, fits, defaultPack, packPhoto, showPack, shotHtml, choice, store } = globalThis.Site;
  const $ = (id) => document.getElementById(id);

  // What the visitor actually chose, which may be nothing yet. The enquiry form is only ever filled from this.
  const { drink, pack } = choice(location.search);
  const chosen = { drink, pack };
  store.set('choice', chosen);
  const first = drink || 'sparkling';
  const state = { drink: first, pack: pack || defaultPack(first) };

  const sentence = (list) => {
    const text = list.map((item, i) => (i ? item.toLowerCase() : item));
    return text.length > 1 ? `${text.slice(0, -1).join(', ')} and ${text.at(-1)}` : text[0];
  };

  function renderPacks() {
    Object.keys(packs).forEach((id, i) => {
      const { fit } = drinks[state.drink].packs[id];
      const label = document.querySelector(`#packs label[data-pack="${id}"]`);
      showPack(label.querySelector('.shot'), id, state.drink, i * 90);
      const verdict = label.querySelector('.fit');
      verdict.className = `fit ${fit}`;
      verdict.textContent = fits[fit];
    });
  }

  function renderNote() {
    const drink = drinks[state.drink];
    const { note, decidedBy } = drink.packs[state.pack];
    const { many } = packs[state.pack];
    const { volume, height } = packPhoto(state.pack, state.drink);
    const subject = `${many} for ${drink.many}`;
    $('note-title').textContent = subject[0].toUpperCase() + subject.slice(1);
    $('note-text').textContent = note;
    $('note-decided').textContent = sentence(decidedBy);
    $('note-size').textContent = `${volume}, ${height} mm tall`;
    $('note-cta').textContent = `Enquire about ${many}`;
    $('note-cta').href = `enquiry.html?drink=${state.drink}&pack=${state.pack}`;
  }

  const check = (group, id) => {
    document.querySelector(`#${group} input[value="${id}"]`).checked = true;
  };

  function setDrink(id) {
    state.drink = id;
    // A pack the visitor picked stays picked; otherwise open on one that suits the drink.
    if (!chosen.pack) state.pack = defaultPack(id);
    $('lead').textContent = drinks[id].lead;
    $('why').textContent = drinks[id].why;
    check('drinks', id);
    check('packs', state.pack);
    renderPacks();
    renderNote();
  }

  function setPack(id) {
    state.pack = id;
    check('packs', id);
    renderNote();
  }

  function choose(what, id) {
    chosen[what] = id;
    (what === 'drink' ? setDrink : setPack)(id);
    store.set('choice', chosen);
  }

  $('drinks').innerHTML = Object.entries(drinks).map(([id, { name, color }]) => `
    <label style="--c:${color}" data-drink="${id}">
      <input type="radio" name="finder-drink" value="${id}"><span>${name}</span>
    </label>`).join('');
  $('packs').innerHTML = Object.entries(packs).map(([id, { name }], i) => `
    <label class="choice" data-pack="${id}" style="--i:${i}">
      <input type="radio" name="finder-pack" value="${id}">
      <span class="art"><span class="shot">${shotHtml}</span></span>
      <span class="tag"><span class="pack-name">${name}</span> <span class="fit"></span></span>
    </label>`).join('');

  $('drinks').addEventListener('change', (e) => choose('drink', e.target.value));
  $('packs').addEventListener('change', (e) => choose('pack', e.target.value));
  // Fetch a drink's photos as soon as the pointer nears it, so the pour starts at once.
  $('drinks').addEventListener('pointerover', (e) => {
    const id = e.target.closest('label')?.dataset.drink;
    if (id) for (const pack of Object.keys(packs)) new Image().src = packPhoto(pack, id).full || packPhoto(pack, id).empty;
  });
  setDrink(state.drink);

  // Pointing at a service, or tabbing to it, opens its photo over the last one.
  const menu = $('menu');
  const photos = [...document.querySelectorAll('#menu-photos img')];
  let top = 1;
  const show = (e) => {
    const i = [...menu.children].indexOf(e.target.closest('li'));
    if (i < 0 || photos[i].classList.contains('on')) return;
    photos.forEach((p) => p.classList.toggle('on', p === photos[i]));
    photos[i].style.zIndex = ++top;
    if (globalThis.Site.moving()) {
      photos[i].animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0)' }], { duration: 650, easing: 'cubic-bezier(.2,.75,.2,1)' });
    }
  };
  menu.addEventListener('pointerover', show);
  menu.addEventListener('focusin', show);
})();
