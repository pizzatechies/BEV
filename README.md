# Beverages Africa Limited website

One page, no build step. Open `index.html` in a browser, or put the whole folder on any web host.

## Before it goes live

Search `index.html` for `todo`. Each placeholder is marked with it, and shows on the page with a dashed outline:

- Email address: change `hello@example.com` in the two links **and** in `data-email` on the form
- About text, team photo, registered address and company number

Then read the services, project stages and format notes as if a client were holding you to them. They are
drafts written from general packaging knowledge, not from your company's records.

## Hosting on GitHub Pages

In the repository on GitHub: Settings, Pages, then under "Build and deployment" choose "Deploy from a branch",
pick the branch and `/ (root)`, and save. The site appears at `https://pizzatechies.github.io/BEV/` after a
minute or two, and every push to that branch updates it.

## Getting enquiries

As it stands, "Send an enquiry" opens the visitor's email app with the message written, and shows the text
to copy in case it doesn't. To receive enquiries directly, put the address of a form service that accepts
JSON (Formspree, for example) in `data-endpoint` on the form.

## Where things are

| To change | Edit |
| --- | --- |
| Drinks, verdicts and notes in the format finder | `js/data.js` |
| Wording everywhere else | `index.html` |
| Colours (jungle green, golden yellow), type, layout | `css/site.css` |
| Movement | `js/motion.js` |
| Photos | `images/` |

## Tests

`npm test` needs only Node. It checks that every drink and pack has a verdict, a note and its photos, that
text is readable on the theme colours, and that enquiry messages arrive intact.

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
