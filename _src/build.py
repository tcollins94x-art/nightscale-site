#!/usr/bin/env python3
"""Build the Nightscale site: wraps each page in _src/pages/ with the shared layout.

Run from anywhere:  python3 _src/build.py
Each page file starts with a header block of `key: value` lines, then a line `---`, then the body HTML.
Keys: path (output URL path, e.g. / or /services/), title, description, nav (which nav item is current).
The output is written to <repo>/<path>/index.html. Jekyll ignores _src/, so it is never published.
"""
import hashlib, pathlib, re, html

SRC = pathlib.Path(__file__).resolve().parent
ROOT = SRC.parent
SITE = "https://nightscale.co.uk"
LAYOUT = (SRC / "layout.html").read_text()

# Fill these in when ready, then rebuild. Empty = left out of every page.
LINKEDIN = "https://www.linkedin.com/in/tom-collins-nightscale/"  # footer link; empty hides it
CF_TOKEN = "cfdb389b80ed4fa7adf677821bf3386d"   # Cloudflare Web Analytics site token -> cookieless analytics beacon

NAV = [("services", "/services/", "Services"), ("portfolio", "/portfolio/", "Our work")]


def nav_links(cur):
    return "".join(
        f'<a href="{href}"{" aria-current=\"page\"" if key == cur else ""}>{label}</a>' for key, href, label in NAV)


def picture_version(m):
    """Give each build thumbnail an address that changes with the picture, so browsers never show an old copy."""
    return f"{m[0]}?v={hashlib.sha256((ROOT / m[0].lstrip('/')).read_bytes()).hexdigest()[:8]}"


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
    out = re.sub(r"/builds/[\w-]+\.webp", picture_version, out)
    dest = ROOT / path.strip("/") / "index.html"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(out)
    return path


if __name__ == "__main__":
    paths = [build(p) for p in sorted((SRC / "pages").glob("*.html"))]
    print("built:", ", ".join(paths))
