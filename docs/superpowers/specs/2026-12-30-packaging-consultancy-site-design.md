# Beverage packaging consultancy website: design

Status: approved 2026-12-30.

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
