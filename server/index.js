// Starts the assistant's server. See "The assistant" in README.md for how to put it online.
const Anthropic = require('@anthropic-ai/sdk');
const app = require('./app.js');
const answerWith = require('./answer.js');
const limits = require('./limits.js');

const { ANTHROPIC_API_KEY, ALLOWED_ORIGINS, DAILY_QUESTIONS, PORT = 10000 } = process.env;
if (!ANTHROPIC_API_KEY) console.error('ANTHROPIC_API_KEY is not set, so the website will use its written answers.');

app({
  answer: ANTHROPIC_API_KEY ? answerWith(new Anthropic({ timeout: 25_000, maxRetries: 1 })) : null,
  allow: limits({ perDay: Number(DAILY_QUESTIONS) || 100 }),
  origins: (ALLOWED_ORIGINS || 'https://pizzatechies.github.io').split(',').map((origin) => origin.trim()),
}).listen(PORT, '0.0.0.0', () => console.log(`Listening on ${PORT}`));
