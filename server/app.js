// The web server: checks each request, then hands the question over to be answered.
const http = require('node:http');

const MAX_BODY = 20_000;
const text = (value, max) => (typeof value === 'string' && value.trim() && value.length <= max ? value.trim() : null);

function readQuestion(body) {
  const { question, history = [] } = JSON.parse(body);
  const asked = text(question, 300);
  if (!asked || !Array.isArray(history) || history.length > 6) return null;
  const earlier = history.map((h) => ({ question: text(h?.question, 300), answer: text(h?.answer, 1500) }));
  return earlier.every((h) => h.question && h.answer) ? { question: asked, history: earlier } : null;
}

async function readBody(request) {
  let body = '';
  for await (const chunk of request.setEncoding('utf8')) {
    body += chunk;
    if (body.length > MAX_BODY) return null;
  }
  return body;
}

// Hosting companies pass the visitor's address on in one of these headers.
const visitorOf = ({ headers, socket }) => headers['cf-connecting-ip'] || headers['x-forwarded-for']?.split(',')[0].trim() || socket.remoteAddress;

module.exports = function app({ answer, allow, origins, log = console.error }) {
  let lastFailure = null; // the status code of the last failed answer, so that problems show without the logs
  return http.createServer(async (request, response) => {
    const { origin } = request.headers;
    const known = origins.includes(origin);
    const send = (status, body) => {
      response.writeHead(status, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
        Vary: 'Origin',
        ...(known && {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
        }),
      });
      response.end(body && JSON.stringify(body));
    };

    try {
      if (request.method === 'GET' && request.url === '/health') return send(200, { ready: Boolean(answer), lastFailure });
      if (request.url !== '/ask') return send(404, { error: 'Not found' });
      if (!known) return send(403, { error: 'Only the website can ask' });
      if (request.method === 'OPTIONS') return send(204);
      if (request.method !== 'POST') return send(405, { error: 'Send a question with POST' });
      if (!answer) return send(503, { error: 'No Claude key is set' });

      const body = await readBody(request);
      if (body === null) return send(413, { error: 'Too long' });
      let asked = null;
      try {
        asked = readQuestion(body);
      } catch {
        // Not JSON, so there is no question in it.
      }
      if (!asked) return send(400, { error: 'No question found' });
      if (!allow(visitorOf(request))) return send(429, { error: 'Too many questions for now' });
      const reply = await answer(asked.question, asked.history);
      lastFailure = null;
      return send(200, reply);
    } catch (error) {
      // The visitor gets the site's written answer instead. The reason is only for the server's log.
      lastFailure = error.status || 'no usable answer';
      log(`${error.status || ''} ${error.message}`.trim());
      return send(502, { error: 'No answer this time' });
    }
  });
};
