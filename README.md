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

"Ask a question" opens an assistant that picks the best of the written answers in `js/faq.js` and `js/data.js`.
It runs on GitHub Pages with the rest of the site: no server, no key, and nothing to pay per question.

- A small AI language model ([all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2),
  Apache 2.0) runs in the visitor's browser. It finds the known question closest in meaning to the one typed.
- It picks answers and never writes its own, so it can't make up a price or a promise. It can pick the wrong answer.
- The model is a 13 MB download, made when a visitor first opens the assistant. Until it arrives, and for visitors who
  save data or are on a very slow connection, the assistant compares words instead, which works less well.
- Questions typed are not sent anywhere, unless the visitor chooses "Send this question".

To teach it another way of asking something, add a line to `js/asks.js`. To give it a new answer, add an entry to
`js/faq.js` too. Then run this, and commit the files it changes in `model/`:

```bash
npm run teach
```

In `js/faq.js`, `words` are single words that point to that answer and `phrases` are exact runs of words. `chatOnly: true`
keeps an entry off the FAQs page. The model reads English only.

## Where things are

| To change | Edit |
| --- | --- |
| Drinks, verdicts and notes in the format finder | `js/data.js` |
| Questions and answers, on the FAQs page and in the assistant | `js/faq.js` |
| How the assistant matches questions, and its window | `js/assistant.js`, `js/chat.js` |
| Other ways of asking each question | `js/asks.js`, then `npm run teach` |
| The AI model and how it starts | `model/`, `js/meaning.js`, `js/ai.js` |
| Wording everywhere else | the page's `.html` file |
| Colours (jungle green, golden yellow), type, layout | `css/site.css` |
| Movement | `js/motion.js` |
| Photos | `images/` |

## Tests

`npm test` needs only Node. It checks that every drink and pack has a verdict, a note and its photos, that
text is readable on the theme colours, that enquiry messages arrive intact, that the pages match and every link
works, and that the assistant gives the right answer to more than 100 questions, with and without the AI model.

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
