#!/usr/bin/env python3
"""List only available media. Regenerate after adding a genuine capture or film."""
from pathlib import Path
import json
root = Path(__file__).resolve().parents[1]
entries = {}
for lang in ("vi", "en"):
    for shot in ("prepare", "report", "sounds", "trends"):
        path = root / "assets" / lang / (shot + ".webp")
        if path.is_file() and path.stat().st_size:
            entries[lang + "/" + shot] = path.relative_to(root).as_posix()
for key, name in (("film", "story.mp4"), ("poster", "story-poster.png")):
    path = root / "assets" / name
    if path.is_file() and path.stat().st_size:
        entries[key] = path.relative_to(root).as_posix()
(root / "assets/media.js").write_text("window.SLEEP_MEDIA = Object.freeze(" + json.dumps(entries, ensure_ascii=False, indent=2) + ");\n", encoding="utf-8")
print(f"{len(entries)} media entries")

