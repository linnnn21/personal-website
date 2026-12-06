# AGENTS.md — instructions for AI coding agents

## Scope
Static personal website of Alina Ten (KBTU, Information Systems, 3rd year). Single page with sections:
home, about, education, courses, hobbies, skills & projects, plans, contact + privacy. Plus 404.html.

## Hard rules
- Three languages are mandatory: `kk`, `ru`, `en`. Every new visible string MUST be added to all three in `js/translations.js` — never hard-code text only in one language.
- Never publish: phone number, home address, student ID, grades/GPA, documents, private photos.
- Do not invent facts (achievements, projects, jobs). Ask the owner instead.
- No frameworks, no npm packages, no build step, no external CDNs/trackers (privacy statement promises no third-party requests).
- Keep accessibility: semantic HTML, `alt`/`aria-label`, visible focus, contrast ≥ 4.5:1, works with `prefers-reduced-motion`.
- Must work on 360px-wide mobile screens and on desktop.

## Commands
- Local preview: `python -m http.server 8000`
- Check all translation keys exist in all languages: run the node snippet in docs/check-keys.js (`node docs/check-keys.js`).

## Conventions
- Translation keys: `section.item` (e.g. `about.p1`, `form.name`, `err.email`).
- CSS: custom properties in `:root`; mobile breakpoints 980px / 480px.
- JS: vanilla ES5-compatible, everything inside one IIFE in `main.js`.

## Acceptance criteria (summary)
See 01_Report (AC-01 … AC-10). Key ones: language switch on every section without losing position; html `lang` changes; form shows errors in the current language; no horizontal scroll at 360px; HTTPS on the deployed site.
