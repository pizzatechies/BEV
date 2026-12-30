// Turns the form's answers into a message, and a message into an email link.
(function (root) {
  const Site = (root.Site = root.Site || {});

  const LABELS = {
    name: 'Name',
    company: 'Company',
    email: 'Email',
    drink: 'Drink',
    pack: 'Format',
    stage: 'Project',
    volume: 'Volume',
  };

  Site.enquiryText = (fields) => {
    const answer = (key) => (fields[key] || '').trim();
    const details = Object.keys(LABELS)
      .filter(answer)
      .map((key) => `${LABELS[key]}: ${answer(key)}`);
    return {
      subject: `Packaging enquiry from ${answer('company') || answer('name')}`,
      body: [details.join('\n'), answer('message')].filter(Boolean).join('\n\n'),
    };
  };

  // Email links need CRLF line breaks and %20 for spaces, so URLSearchParams is no use here.
  Site.mailtoHref = (email, { subject, body }) =>
    `mailto:${email}?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`;
})(globalThis);
