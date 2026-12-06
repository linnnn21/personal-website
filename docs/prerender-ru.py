"""Fill the HTML fallback text (shown when JavaScript is off) with the Russian strings
from js/translations.js, so index.html never contains placeholder text.
Usage: python docs/prerender-ru.py"""
import json, re, subprocess, html, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
ru = json.loads(subprocess.check_output(
    ["node", "-e", "global.window={};require('./js/translations.js');console.log(JSON.stringify(window.TRANSLATIONS.ru))"],
    cwd=root))
p = root / "index.html"
s = p.read_text(encoding="utf-8")
def rep(m):
    key = m.group(2)
    val = ru.get(key)
    if not isinstance(val, str):
        return m.group(0)
    return m.group(1) + html.escape(val, quote=False) + m.group(3)
s = re.sub(r'(<(\w+)[^>]*?data-i18n="([^"]+)"[^>]*>)([^<]*)(</\2>)',
           lambda m: rep(type("M", (), {"group": lambda self, i: {0: m.group(0), 1: m.group(1), 2: m.group(3), 3: m.group(5)}[i]})()), s)
p.write_text(s, encoding="utf-8")
print("done")
