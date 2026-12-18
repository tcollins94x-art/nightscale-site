#!/usr/bin/env python3
"""Build the Nightscale site: wraps each page in _src/pages/ with the shared layout.

Run from anywhere:  python3 _src/build.py
Each page file starts with a header block of `key: value` lines, then a line `---`, then the body HTML.
Keys: path (output URL path, e.g. / or /services/), title, description, nav (which nav item is current).
The output is written to <repo>/<path>/index.html. Jekyll ignores _src/, so it is never published.
"""
import pathlib, re, html

SRC = pathlib.Path(__file__).resolve().parent
ROOT = SRC.parent
SITE = "https://nightscale.co.uk"
LAYOUT = (SRC / "layout.html").read_text()

# Fill these in when ready, then rebuild. Empty = left out of every page.
LINKEDIN = ""   # e.g. "https://www.linkedin.com/in/..." -> footer link
CF_TOKEN = ""   # Cloudflare Web Analytics site token -> cookieless analytics beacon

NAV = [("services", "/services/", "Services"), ("portfolio", "/portfolio/", "Our work"),
       ("how", "/#how", "How it works"), ("about", "/#about", "About")]


def nav_links(cur):
    return "".join(
        f'<a href="{href}"{" aria-current=\"page\"" if key == cur else ""}>{label}</a>' for key, href, label in NAV)


def build(page):
    head, body = page.read_text().split("\n---\n", 1)
    meta = dict(re.findall(r"^(\w+):\s*(.*)$", head, re.M))
    path = meta["path"]
    out = LAYOUT
    for k, v in {
        "title": html.escape(meta["title"]),
        "description": html.escape(meta["description"]),
        "url": SITE + path,
        "nav": nav_links(meta.get("nav", "")),
        "body": body.strip(),
        "linkedin": f'<li><a href="{LINKEDIN}" rel="noopener">LinkedIn</a></li>' if LINKEDIN else "",
        "analytics": (f'<script defer src="https://static.cloudflareinsights.com/beacon.min.js" '
                      f"data-cf-beacon='{{\"token\": \"{CF_TOKEN}\"}}'></script>") if CF_TOKEN else "",
    }.items():
        out = out.replace("{{" + k + "}}", v)
    dest = ROOT / path.strip("/") / "index.html"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(out)
    return path


if __name__ == "__main__":
    paths = [build(p) for p in sorted((SRC / "pages").glob("*.html"))]
    print("built:", ", ".join(paths))
