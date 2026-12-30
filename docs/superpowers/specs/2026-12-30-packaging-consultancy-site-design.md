# Beverage packaging consultancy website: design

Status: approved 2026-12-30. The look was changed by the owner the same day: see "Revised look", which
replaces the line drawings and the drink-coloured theme described further down.

## Intent

A website for a beverage packaging consultancy, aimed at drinks brands choosing or changing their
packaging. Its one goal is a project enquiry. It earns that enquiry by showing expertise instead of claiming it.

## What visitors get

One scrolling page:

1. **Format finder** (first screen). Pick a drink: sparkling, juice, dairy or plant-based, beer, wine,
   spirits, coffee. Can, glass, PET, carton and pouch stand side by side, drawn to one scale. Formats that
   suit the drink fill with its colour. Each has a short note on what decides it: carbonation pressure,
   light, oxygen, fill temperature, shelf life.
2. **Services**: format selection, material and cost reduction, supplier and co-packer sourcing, line
   trials, sustainability and compliance.
3. **How a project runs**: brief to first production run, with what the client receives at each stage.
4. **About**: placeholders for the owner to fill in.
5. **Enquiry form**, already filled with the drink and format the visitor picked.

## Look

Precise line drawings, like a packaging spec sheet, on a light background. The strong colour comes from
the chosen drink. Works equally well on phones.

## Rules

- No invented clients, testimonials or statistics.
- Anything unknown, including the company name, is a clearly marked placeholder.

## Approaches

- **Static page, no build step (chosen, builder's call).** Opens from disk, hosts anywhere, one HTML file
  to edit. Trade-off: the form needs an email address or a form service to deliver to.
- Framework site (Next, Astro): more machinery than one page needs.
- Hosted site builder: the format finder would be hard to build and the owner would not own the code.

## Builder's calls

- Three verdicts, never shown by colour alone: "Good fit" (solid fill), "With conditions" (hatched),
  "Rarely fits" (outline only).
- The form is prefilled only with choices the visitor made, never with the finder's opening state.
- Submitting opens a ready-written email and also shows the text to copy. Setting `data-endpoint` on the
  form sends it to a form service instead.
- The glass bottle drawn changes with the drink (longneck, juice, wine, spirits).
- Type: Sofia Sans, whose DIN-style letters come from technical drawing, self-hosted.
- Ink is a dark bottle green. Light theme only.

## Revised look

The owner asked for realistic photos, a realistic site with more animation, and a jungle green and golden
yellow theme.

- Jungle green (`#0b5d41`, deep `#062f22`) and golden yellow (`#ffc526`) are fixed. The drink's colour now
  shows only inside the packs and on their labels.
- Packs are photorealistic renders, all through one camera so they stay to scale. They are made in Blender
  because the images are then the owner's outright, with no licence limits and no real brands.
- Verdicts are shown by how full the pack is: full, half full, or empty and unprinted, always with a label.
- Movement: packs land and fill, leaves shift with the pointer, light drifts, photos open on scroll, a filling
  line video loops, and a can rides along the project stages.
- One button in the header stops all of it. It starts stopped when the device asks for reduced motion.
- The team photo stays a placeholder: a made-up team would mislead clients.

## Revised structure

The owner asked for About on its own page, a multipage site, and an AI chatbot for the FAQs.

- Pages: Home (finder), Services, How we work, FAQs, About, Send an enquiry. Plain files with a repeated header and
  footer, checked by a test, so there is still no build step.
- A new page fills up from the bottom under a fixed header. A choice made in the finder, a paused page and the
  assistant's conversation carry over for the visit, in the browser only.
- About uses only facts the owner has given. There is no visible placeholder; a hidden section is ready for more.
- The assistant answers from written FAQs and the finder's own notes, in the browser. A generative model needs a
  secret key, which a static site cannot hide, so it would need a small server. The window says the answers are
  automated.

## AI answers

The owner then asked for a real AI model, not on Render, and then for it to be on GitHub.

- GitHub Pages can't run a server or keep a key secret, so a model such as Claude can't write the answers there.
- Instead, a small language model is served with the site and runs in the visitor's browser, in a worker. It compares the
  question with about 600 known ones and picks a written answer. It never writes text, so it can't invent facts.
- On 50 new questions kept aside until the end it picked the right answer for 35. The word matching it replaces got 20.
- Trade-off: a 13 MB download. It waits until the assistant is opened, and is skipped when the visitor is saving data.
- Comparing words remains the fallback, so a slow connection or an old browser is never a dead end.
- The window says that AI picks the answers and can pick wrong.
