"""Rebuild the self-hosted Chinese web fonts from LXGW WenKai Regular."""
import re
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
characters = set()
for file in (root / "src").rglob("*"):
    if file.suffix in {".astro", ".ts", ".css", ".json"}:
        characters.update(re.findall(r"[\u3000-\u303f\u3400-\u9fff\uff01-\uffef]", file.read_text(encoding="utf-8")))

# Keep in sync with the small @font-face unicode-range in global.css.
names = set("中文王汉成")
for name, chars in [("wenkai-names", names), ("wenkai-zh", characters - names)]:
    font = TTFont(sys.argv[1], recalcTimestamp=False)
    missing = chars - set(map(chr, font.getBestCmap()))
    if missing:
        raise ValueError(f"Missing glyphs: {sorted(missing)}")
    subsetter = subset.Subsetter()
    subsetter.populate(text="".join(sorted(chars)))
    subsetter.subset(font)
    font.flavor = "woff2"
    dest = root / "public" / "fonts" / f"{name}.woff2"
    font.save(dest)
    print(f"{dest.name}: {len(chars)} characters, {dest.stat().st_size} bytes")

# PDFKit needs a TrueType font, including names, punctuation and Latin names.
font = TTFont(sys.argv[1], recalcTimestamp=False)
pdf_chars = characters | set(map(chr, range(32, 127))) | set("·–’öüéäÖÜÄ")
missing = pdf_chars - set(map(chr, font.getBestCmap()))
if missing:
    raise ValueError(f"Missing CV glyphs: {sorted(missing)}")
subsetter = subset.Subsetter()
subsetter.populate(text="".join(sorted(pdf_chars)))
subsetter.subset(font)
font.save(root / "src/lib/wenkai-cv.ttf")
