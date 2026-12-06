// Usage: node docs/check-keys.js  — verifies every data-i18n key exists in kk, ru and en
global.window = {};
require("../js/translations.js");
const fs = require("fs"), path = require("path");
const T = window.TRANSLATIONS;
const html = ["index.html", "404.html"].map(f => fs.readFileSync(path.join(__dirname, "..", f), "utf8")).join("");
const keys = new Set([...html.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1])
  .concat([...html.matchAll(/data-i18n-attr="[^:]+:([^"]+)"/g)].map(m => m[1])));
let missing = 0;
for (const k of keys) for (const l of ["kk", "ru", "en"]) if (T[l][k] === undefined) { console.log("missing", l, k); missing++; }
console.log(missing ? `${missing} missing` : `OK: ${keys.size} keys present in all 3 languages`);
process.exit(missing ? 1 : 0);
