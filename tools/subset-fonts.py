"""Build local display-font subsets. See fonts/README.md for the upstream files."""
from pathlib import Path
from sys import argv
import re
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "fonts"
if len(argv) != 2:
    raise SystemExit("python tools/subset-fonts.py PATH_TO_ORIGINAL_TTFS")
IN = Path(argv[1])
OUT.mkdir(exist_ok=True)

ROOTS = [ROOT, ROOT / "play", ROOT / "guides", ROOT / "skills" / "inside-explainer" / "assets"]
texts = "\n".join(p.read_text(encoding="utf-8") for folder in ROOTS
                  for ext in ("*.js", "*.html", "*.json") for p in sorted(folder.glob(ext)))
texts += (ROOT / "tools" / "film.cjs").read_text(encoding="utf-8")
han = set(map(ord, re.findall(r'[\u3400-\u9fff\uf900-\ufaff]', texts)))
han.update(range(0x3000, 0x3040))
han.update(range(0xff01, 0xff61))
latin = {*range(0x20, 0x250), *range(0x1e00, 0x1f00), *range(0x2000, 0x2200)}
latin.update(map(ord, "−×∞°"))
for name, family, style, characters in [
    ("NotoSansSC", "Inside Sans", "Regular", han),
    ("SpaceGrotesk", "Inside Grotesk", "Regular", latin),
]:
    font = TTFont(IN / (name + ".ttf"), recalcTimestamp=False)
    options = subset.Options()
    options.name_IDs += [13, 14, 16, 17]
    options.layout_features = ["*"]
    reducer = subset.Subsetter(options=options)
    reducer.populate(unicodes=characters)
    reducer.subset(font)
    # Give derivatives distinct family and PostScript names. Keep copyright and licence.
    ps = family.replace(" ", "") + "-" + style
    names = {1:family, 2:style, 3:ps + "-Subset", 4:family+" "+style, 6:ps,
             16:family, 17:style, 25:family.replace(" ", "")}
    for record in font["name"].names:
        if record.nameID in names:
            record.string = names[record.nameID].encode(record.getEncoding())
    font.flavor = "woff2"
    output = OUT / (name + ".woff2")
    font.save(output)
    print(output.name, len(font.getBestCmap()), "code points", output.stat().st_size, "bytes")
