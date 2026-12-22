#!/usr/bin/env python3
"""Catch unresolved local refs, duplicate anchors, missing headers and unsafe release links."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import json
import re

root = Path(__file__).resolve().parents[1]
pages = [root / p for p in ("index.html", "en/index.html", "support/index.html", "privacy/index.html")]
class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path, self.ids, self.refs, self.count, self.lang, self.noindex = path, set(), [], 0, "", False
        self.feed(path.read_text(encoding="utf-8"))
    def handle_starttag(self, tag, pairs):
        a = dict(pairs)
        if "id" in a:
            assert a["id"] not in self.ids, f"{self.path}: duplicate {a['id']}"
            self.ids.add(a["id"])
        if tag == "h1": self.count += 1
        if tag == "html": self.lang = a.get("lang", "")
        if tag == "meta" and a.get("name") == "robots": self.noindex = "noindex" in a.get("content", "")
        if tag == "img": assert "alt" in a, f"{self.path}: missing alt on {a}"
        self.refs += [a[key] for key in ("href", "src") if a.get(key)]

EXTERNAL = {"https://github.com/quyen1102/nf17-sleep-website/issues", "https://policies.google.com/privacy", "https://policies.google.com/technologies/partner-sites"}
parsed = {p.resolve(): Page(p) for p in pages}
for path, page in parsed.items():
    assert page.lang in {"vi", "en"} and page.count == 1 and page.noindex, path
    for raw in page.refs:
        entry = urlsplit(raw)
        if raw in EXTERNAL and path.parent.name in {"privacy", "support"}:
            continue
        assert not entry.scheme and not entry.netloc, (path, raw, "unexpected external link in draft")
        target = (path.parent / entry.path).resolve() if entry.path else path
        if target.is_dir():
            target /= "index.html"
        assert target.is_relative_to(root) and target.exists(), (path, raw)
        if entry.fragment:
            assert entry.fragment in parsed[target].ids, (path, raw)
for raw in re.findall(r"url\(['\"]?([^)'\"]+)", (root / "styles.css").read_text(encoding="utf-8")):
    assert (root / raw).is_file(), f"CSS asset is missing: {raw}"
manifest = (root / "assets/media.js").read_text(encoding="utf-8")
assets = json.loads(manifest.removeprefix("window.SLEEP_MEDIA = Object.freeze(").strip().removesuffix(");"))
for url in assets.values():
    p = (root / url).resolve()
    assert p.is_relative_to(root / "assets") and p.is_file() and p.stat().st_size, url
print(f"OK: {len(parsed)} pages, local links and anchors, alt text, noindex, {len(assets)} media entries.")

