# Alina Ten — Personal Website (TSIS #01, Software Engineering, KBTU)

A three-language (Kazakh / Russian / English), responsive, accessible personal website built through a documented vibe-coding workflow.

- **Live site:** https://alinaten.nfy.fyi
- **Hosting:** InfinityFree (free subdomain, HTTPS via InfinityFree system-wide certificate)
- **Stack:** plain HTML5, CSS3, vanilla JavaScript. No frameworks, no build step, no external dependencies.

## Structure
```
index.html          Page structure (semantic HTML, sections with ids)
404.html            Custom "not found" page (3 languages)
css/style.css       All styles, responsive breakpoints at 980px and 480px
js/translations.js  ALL site text in kk / ru / en (content separated from layout)
js/main.js          Language switching, mobile menu, course filter, form validation, animations
favicon.svg         Site icon (own drawing)
.htaccess           HTTP→HTTPS redirect, UTF-8, 404 page, security headers
robots.txt
docs/               Mermaid diagrams (sitemap, use case, sequence, components)
AGENTS.md           Instructions for AI coding agents
```

## How language switching works
1. Every translatable element has `data-i18n="key"` (or `data-i18n-attr="attr:key"` for attributes).
2. `main.js` picks the language: `?lang=` URL parameter → saved choice (`localStorage`) → browser language → Russian.
3. It replaces text, updates `<html lang>`, the page `<title>` and meta description, and writes `?lang=xx` into the URL so shared links keep the language.

## Run locally
Open `index.html` in a browser, or run a static server:
```
python -m http.server 8000
```
then open http://localhost:8000

## Deploy
Upload all files (including `.htaccess`) into `htdocs/` via InfinityFree File Manager or FTP.

## Privacy
No cookies, no analytics, no server-side storage. The contact form validates input in the browser and opens the visitor's email app (`mailto:`); nothing is sent to a server. No phone number, address, grades, student ID or documents are published.

## License
Code: MIT (see LICENSE). All text and the drawn SVG graphics are original. Emoji icons are rendered by the visitor's system font. No third-party code or images are used.
