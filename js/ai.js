// Connects the assistant to its AI server (the server/ folder). While SERVER is empty, or when the
// server can't answer, the assistant uses the written answers in js/faq.js instead.
(function (root) {
  const Site = (root.Site = root.Site || {});
  const SERVER = '';

  Site.connectAI = (server = SERVER, { wake = 60_000, patience = 4_000 } = {}) => {
    if (!server) return null;
    // Free servers go to sleep. Knocking as soon as a page opens gives it time to wake up.
    const awake = fetch(`${server}/health`, { signal: AbortSignal.timeout(wake) })
      .then((r) => r.json()).then(({ ready }) => ready).catch(() => false);
    const after = (ms) => new Promise((done) => { setTimeout(done, ms, 'asleep'); });

    // `written` is the site's own answer. `onWait` is called if the visitor is left waiting.
    return async function ask(question, entries, memory, written, onWait) {
      let ready = await Promise.race([awake, after(patience)]);
      if (ready === 'asleep') {
        if (!written.suggest) return written; // a written answer now beats an AI answer in a minute
        onWait();
        ready = await awake;
      }
      if (!ready) return written;

      const history = [];
      entries.forEach((entry, i) => {
        if (entry.asked && entries[i + 1]?.text) history.push({ question: entry.asked, answer: entries[i + 1].text.slice(0, 1500) });
      });
      try {
        const response = await fetch(`${server}/ask`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question, history: history.slice(-6) }),
          signal: AbortSignal.timeout(40_000),
        });
        if (!response.ok) return written;
        return Site.fromAI(question, await response.json(), memory);
      } catch {
        return written;
      }
    };
  };
})(globalThis);
