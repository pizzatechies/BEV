// Starts the assistant's AI model (js/meaning.js) in the visitor's browser. It is a 13 MB download, so
// it waits until someone opens the assistant, and is skipped where data is being saved or is very slow.
// Until it is ready, or where it can't run, js/assistant.js compares words instead.
(function (root) {
  const Site = (root.Site = root.Site || {});

  // `onReady` is called once the model can be used. Returns `compare`, which gives how alike the
  // question is to each topic, or undefined when there is no model.
  Site.startAI = (onReady) => {
    const { saveData, effectiveType = '' } = navigator.connection || {};
    if (saveData || effectiveType.endsWith('2g') || !root.Worker || location.protocol === 'file:') return async () => undefined;

    const waiting = new Map();
    let count = 0;
    let settle;
    const ready = new Promise((done) => { settle = done; });
    const stop = () => {
      settle(false);
      waiting.forEach((done) => done());
    };
    const after = (ms, value) => new Promise((done) => { setTimeout(done, ms, value); });

    let worker;
    try {
      worker = new Worker('js/meaning.js');
    } catch {
      return async () => undefined;
    }
    worker.onerror = stop;
    worker.onmessage = ({ data }) => {
      if (data.ready === undefined) {
        waiting.get(data.id)?.(data.meant);
        waiting.delete(data.id);
      } else if (data.ready) {
        settle(true);
        onReady();
      } else {
        stop();
      }
    };

    // Waits `patience` for the model. `onWait` is called, and it waits `longest`, when words alone found nothing.
    return async function compare(question, stuck, onWait, { patience = 3_000, longest = 45_000 } = {}) {
      let running = await Promise.race([ready, after(patience, 'loading')]);
      if (running === 'loading' && stuck) {
        onWait();
        running = await Promise.race([ready, after(longest, false)]);
      }
      if (running !== true) return undefined;
      const id = count++;
      const answered = new Promise((done) => { waiting.set(id, done); });
      worker.postMessage({ id, question });
      return Promise.race([answered, after(10_000)]);
    };
  };
})(globalThis);
