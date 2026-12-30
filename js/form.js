// The enquiry page: fills the form with what the visitor chose, shows that pack, and sends the enquiry.
(function () {
  const { drinks, packs, defaultPack, showPack, shotHtml, choice, enquiryText, mailtoHref } = globalThis.Site;
  const $ = (id) => document.getElementById(id);
  const form = $('form');

  const addOptions = (select, items) => {
    for (const [id, { name }] of Object.entries(items)) select.add(new Option(name, id));
  };
  addOptions($('f-drink'), drinks);
  addOptions($('f-pack'), packs);

  const start = choice(location.search);
  $('f-drink').value = start.drink || '';
  $('f-pack').value = start.pack || '';
  $('f-message').value = start.message;

  $('enquiry-pack').innerHTML = shotHtml;
  const showChoice = () => {
    const drink = $('f-drink').value || 'sparkling';
    showPack($('enquiry-pack'), $('f-pack').value || defaultPack(drink), drink);
  };
  $('f-drink').addEventListener('change', showChoice);
  $('f-pack').addEventListener('change', showChoice);
  showChoice();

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
      showChoice();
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
})();
