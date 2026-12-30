# Beverages Africa Limited website

Six pages, no build step. Open `index.html` in a browser, or put the whole folder on any web host.

| Page | File |
| --- | --- |
| Home, with the format finder | `index.html` |
| Services | `services.html` |
| How we work | `how-we-work.html` |
| FAQs | `faq.html` |
| About | `about.html` |
| Send an enquiry | `enquiry.html` |

The header and footer are repeated in all six files. Change them in every file; `npm test` fails if one differs.

## Still to do

- `about.html` says only what the rest of the site already says. The page has a hidden "Who we are" section
  ready for founders, location and memberships: search the file for "To add your story".
- Read the services, project stages, FAQs and format notes as if a client were holding you to them. They are
  drafts written from general packaging knowledge, not from your company's records.

## Hosting on GitHub Pages

In the repository on GitHub: Settings, Pages, then under "Build and deployment" choose "Deploy from a branch",
pick the branch and `/ (root)`, and save. The site appears at `https://pizzatechies.github.io/BEV/` after a
minute or two, and every push to that branch updates it.

## Getting enquiries

Enquiries go to `info@beveragesafricaltd.com`. To change that, search every page and
`js/faq.js` for the address. The form's own copy is `data-email` in `enquiry.html`.

As it stands, "Send an enquiry" opens the visitor's email app with the message written, and shows the text
to copy in case it doesn't. To receive enquiries directly, put the address of a form service that accepts
JSON (Formspree, for example) in `data-endpoint` on the form.

What a visitor picks in the finder, or asks the assistant about, is filled in for them on the enquiry page.

## The assistant

"Ask a question" opens an assistant. It can answer in two ways:

- **Written answers**, in the visitor's browser, from the FAQs in `js/faq.js` and the format notes in `js/data.js`.
  It matches words, costs nothing and sends nothing anywhere.
- **AI answers**, written by Claude from the same FAQs and notes. A small server in `server/` holds the Claude key,
  because anything on the website itself can be read by anyone.

The website uses AI answers when `SERVER` in `js/ai.js` holds the server's address. If the server is asleep, over its
limit or broken, the visitor gets the written answer instead.

To teach it something, add an entry to `js/faq.js`. Both kinds of answer use it. `words` are single words that point to
that answer and `phrases` are exact runs of words. `chatOnly: true` keeps an entry off the FAQs page. Add the question
to `tests/assistant.test.js` too, so that later edits can't break it.

### Putting the server online

1. Create a key at [platform.claude.com](https://platform.claude.com), and set a monthly spending limit there.
2. On any host that runs Node 22 or later, set up this repository with:
   - build command: `npm ci --prefix server`
   - start command: `node server/index.js`
   - environment variable `ANTHROPIC_API_KEY`: the key. Type it into the host's settings, never into this repository.
3. Put the server's address, without a slash at the end, in `SERVER` in `js/ai.js`.

`/health` on the server shows whether it has a key, and the status code of the last failure: 401 means the key was
rejected, 429 too many requests, and 400 often means the account has run out of credit.

It answers up to 100 questions a day (`DAILY_QUESTIONS` on the server), 40 from one visitor. That count restarts with the
server, so the spending limit in step 1 is the one to rely on. Questions are never written to the server's log.
Changing the website's address means setting `ALLOWED_ORIGINS` on the server to the new one.

## Where things are

| To change | Edit |
| --- | --- |
| Drinks, verdicts and notes in the format finder | `js/data.js` |
| Questions and answers, on the FAQs page and in the assistant | `js/faq.js` |
| How the assistant matches questions, and its window | `js/assistant.js`, `js/chat.js` |
| What the AI is told, and its limits | `server/answer.js`, `server/limits.js` |
| Wording everywhere else | the page's `.html` file |
| Colours (jungle green, golden yellow), type, layout | `css/site.css` |
| Movement | `js/motion.js` |
| Photos | `images/` |

## Tests

`npm test` needs only Node. It checks that every drink and pack has a verdict, a note and its photos, that
text is readable on the theme colours, that enquiry messages arrive intact, that the pages match and every link
works, that the assistant gives the right answer to more than 100 questions, and that its server
turns away anything it shouldn't answer.

## Logo

`images/logo/` holds the logo as SVG (any size, for print and signs) and PNG (for Word, email and social media):

- `logo`: bottle and name side by side. `stacked`: the full company name underneath. `mark`: no name.
- Plain names are for white or light backgrounds, `-on-dark` for green or dark ones. `-one-colour` and `-white`
  use a single colour, for stamps, engraving or one-colour print.
- `icon` is the square version for browser tabs and profile pictures.

`python studio/logo.py` and `node studio/logo_png.js` redraw them.

## The pictures

Every photo and the filling line video are 3D renders made for this site in Blender, with invented labels.
No stock photos or real brands are involved. `studio/` holds the source; with Blender's Python module
(`pip install bpy`) and Playwright:

```bash
node studio/labels.js labels
LABELS=labels python studio/render_packs.py out/packs
LABELS=labels python studio/render_scenes.py out/scenes formats
```

The `line` scene writes 24 numbered frames, which `ffmpeg` joins into `images/line.mp4` and `images/line.webm`.

Fonts: Sofia Sans, under the SIL Open Font License (`fonts/OFL.txt`).
