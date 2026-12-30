// Connects the finder and the enquiry form to one shared choice of drink and pack.
(function () {
  const { drinks, packs, fits, defaultPack, packPhoto, enquiryText, mailtoHref, moving } = globalThis.Site;
  const $ = (id) => document.getElementById(id);

  const state = { drink: 'sparkling', pack: defaultPack('sparkling') };
  // What the visitor actually chose. The form is only ever filled from this.
  const chosen = { drink: false, pack: false };

  const sentence = (list) => {
    const text = list.map((item, i) => (i ? item.toLowerCase() : item));
    return text.length > 1 ? `${text.slice(0, -1).join(', ')} and ${text.at(-1)}` : text[0];
  };

  // --- Pack photos: an empty pack, with the full one rising over it
  const shotHtml = '<img class="empty" alt="" width="420" height="960"><img class="full" alt="" width="420" height="960">';

  function showPack(shot, pack, delay = 0) {
    const { empty, full, cut } = packPhoto(pack, state.drink);
    const [emptyImg, fullImg] = shot.querySelectorAll('img');
    emptyImg.src = empty;
    fullImg.getAnimations().forEach((a) => a.cancel());
    fullImg.style.clipPath = 'inset(100% 0 0 0)';
    if (!full) return;
    fullImg.src = full;
    const wanted = fullImg.src;
    fullImg.decode().catch(() => {}).then(() => {
      if (fullImg.src !== wanted) return; // another drink was picked meanwhile
      fullImg.style.clipPath = `inset(${cut}% 0 0 0)`;
      if (moving()) {
        fullImg.animate([{ clipPath: 'inset(98% 0 0 0)' }, { clipPath: `inset(${cut}% 0 0 0)` }],
          { duration: 1300, delay, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'backwards' });
      }
    });
  }

  function renderPacks() {
    Object.keys(packs).forEach((id, i) => {
      const { fit } = drinks[state.drink].packs[id];
      const label = document.querySelector(`#packs label[data-pack="${id}"]`);
      showPack(label.querySelector('.shot'), id, i * 90);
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
    showPack($('enquiry-pack'), state.pack);
  }

  function fillForm() {
    if (chosen.drink) $('f-drink').value = state.drink;
    if (chosen.pack) $('f-pack').value = state.pack;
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
    chosen[what] = true;
    (what === 'drink' ? setDrink : setPack)(id);
    fillForm();
  }

  // --- Finder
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
  $('enquiry-pack').innerHTML = shotHtml;

  $('drinks').addEventListener('change', (e) => choose('drink', e.target.value));
  $('packs').addEventListener('change', (e) => choose('pack', e.target.value));
  $('note-cta').addEventListener('click', () => {
    chosen.drink = chosen.pack = true;
    fillForm();
  });
  // Fetch a drink's photos as soon as the pointer nears it, so the pour starts at once.
  $('drinks').addEventListener('pointerover', (e) => {
    const id = e.target.closest('label')?.dataset.drink;
    if (id) for (const pack of Object.keys(packs)) new Image().src = packPhoto(pack, id).full || packPhoto(pack, id).empty;
  });

  // --- Form
  const form = $('form');
  const addOptions = (select, items) => {
    for (const [id, { name }] of Object.entries(items)) select.add(new Option(name, id));
  };
  addOptions($('f-drink'), drinks);
  addOptions($('f-pack'), packs);
  // Picking in the form updates the page too. Clearing a choice only clears it.
  for (const what of ['drink', 'pack']) {
    $(`f-${what}`).addEventListener('change', (e) => {
      if (e.target.value) choose(what, e.target.value);
      else chosen[what] = false;
    });
  }

  function showResult(message, copy) {
    $('result').hidden = false;
    $('result-copy').hidden = !copy;
    $('f-copy').value = copy || '';
    $('copy').textContent = 'Copy enquiry';
    $('result-text').textContent = message;
    $('result').focus();
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(form));
    fields.drink = fields.drink && drinks[fields.drink].name;
    fields.pack = fields.pack && packs[fields.pack].name;
    const text = enquiryText(fields);
    const { email, endpoint } = form.dataset;

    if (!endpoint) {
      showResult(
        `Your email app should open with this enquiry ready to send. If it doesn’t, copy the text and email it to ${email}.`,
        text.body,
      );
      location.href = mailtoHref(email, text);
      return;
    }

    const send = $('send');
    send.disabled = true;
    send.textContent = 'Sending';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ subject: text.subject, ...fields }),
      });
      if (!response.ok) throw new Error(`Form service answered ${response.status}`);
      form.reset();
      fillForm();
      showResult(`Enquiry sent. We will reply to ${fields.email}.`);
    } catch (error) {
      console.error(error);
      showResult(`The enquiry was not sent. Try again, or copy the text and email it to ${email}.`, text.body);
    } finally {
      send.disabled = false;
      send.textContent = 'Send an enquiry';
    }
  });

  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('f-copy').value);
      $('copy').textContent = 'Copied';
    } catch {
      $('f-copy').select();
      $('copy').textContent = 'Text selected: press copy';
    }
  });

  setDrink(state.drink);
})();
