# Packaging Consultancy Site Implementation Plan

**Goal:** One static page whose format finder leads visitors to a prefilled project enquiry.

**Architecture:** Plain HTML, CSS and classic scripts, so the page opens from disk as well as from a host.
Data and pure functions live apart from DOM code and are tested in Node. Scripts share one global, `Site`.

**Tech stack:** HTML, CSS, JavaScript, `node --test`. No runtime or development dependencies.

**Spec:** `docs/superpowers/specs/2026-12-30-packaging-consultancy-site-design.md`

## Global constraints

- No invented clients, testimonials or statistics; unknowns are marked `[placeholders]`.
- Verdict labels, exactly: "Good fit", "With conditions", "Rarely fits".
- Text on any drink colour has a contrast of at least 4.5:1.
- Nothing overflows at 360px wide; motion is off under `prefers-reduced-motion`.

## Review focus

- A visitor who never touches the finder: drink and format stay unset in the form.
- Accents, `&`, `?` and line breaks in a message: they arrive intact in the email.
- No email app installed: the text and address are on the page to copy.
- The form service is down: the message is kept and the visitor is told what to do.
- Changing drink after choosing a format: the choice stays and its verdict updates.

## Task 1: Finder data (`js/data.js`, `tests/data.test.js`)

Produces `Site.drinks`, `Site.packs`, `Site.fits`, `Site.defaultPack(drinkId) -> packId`.

- [ ] Tests: 7 drinks, each with all 5 packs, a valid verdict, a note and at least one deciding factor;
      every drink has a good fit; contrast on each colour >= 4.5; `defaultPack` returns a good fit.
- [ ] Implement, run `node --test`, commit.

## Task 2: Enquiry text (`js/enquiry.js`, `tests/enquiry.test.js`)

Produces `Site.enquiryText(fields) -> {subject, body}` and `Site.mailtoHref(email, text) -> string`.

- [ ] Tests: empty fields are left out; special characters survive a round trip; line breaks are CRLF.
- [ ] Implement, run `node --test`, commit.

## Task 3: The page (`index.html`, `css/site.css`, `js/draw.js`, `js/main.js`, `fonts/`)

- [ ] `Site.drawPack(packId, drinkId, {fit, level}) -> SVG string`, shapes in millimetres.
- [ ] Finder, services, project stages, about, enquiry form, footer.
- [ ] Browser check of every review-focus line, at 1440, 768 and 360px wide, plus keyboard use.
- [ ] README with the list of placeholders to replace. Commit and push.
