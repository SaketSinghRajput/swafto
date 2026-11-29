"""
Embeds subset copies of Anek Odia and Anek Devanagari into prototype.html as base64 @font-face rules,
between the markers /*FONTS-BEGIN*/ and /*FONTS-END*/. Original work only: fonts are SIL OFL 1.1,
Copyright 2021 The Anek Project Authors (https://github.com/EkType/Anek), no Reserved Font Name
(licence confirmed from the upstream repo's OFL.txt, see design/TOKENS.md section 4.1).

Usage (run from the repo root, inside an environment that has fontTools; brotli is optional):
  python -I design/proposals/embed-fonts.py <pylib-dir-or-"-"> <empty-work-dir>

- Odia: apps/mobile/assets/fonts/AnekOdia-{Medium,Bold}.ttf (read-only), subset.
- Devanagari: the upstream variable TTF is downloaded into <work-dir> (untrusted data: never executed, only parsed
  by fontTools), cut to static instances at weight 500 and 700 (width 100), then subset.
- Subsetting keeps all layout features (Indic shaping), keeps the name table (copyright and licence records).
No app code is touched; only design/proposals/prototype.html changes.
"""
import base64, os, re, sys, urllib.request

pylib = sys.argv[1]
work = sys.argv[2]
if pylib != "-":
    sys.path.insert(0, pylib)
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

os.makedirs(work, exist_ok=True)
root = os.getcwd()
html_path = os.path.join(root, "design", "proposals", "prototype.html")
odia_dir = os.path.join(root, "apps", "mobile", "assets", "fonts")

URL = "https://raw.githubusercontent.com/EkType/Anek/HEAD/fonts/AnekDevanagari/variable/AnekDevanagari%5Bwdth,wght%5D.ttf"
vf = os.path.join(work, "AnekDevanagari-VF.ttf")
if not os.path.exists(vf):
    urllib.request.urlretrieve(URL, vf)

try:
    import brotli  # noqa: F401
    flavor = "woff2"
except Exception:
    flavor = None

ODIA_RANGE = list(range(0x20, 0x7F)) + [0xA0, 0xB7, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x20B9, 0x200C, 0x200D, 0x25CC] + list(range(0x964, 0x966)) + list(range(0xB00, 0xB80))
DEVA_RANGE = list(range(0x900, 0x980)) + [0x200C, 0x200D, 0x25CC, 0xA8E0, 0xA8E1]


def make_subset(src, unicodes, out):
    opts = subset.Options()
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    opts.hinting = False
    opts.glyph_names = False
    if flavor:
        opts.flavor = flavor
    font = TTFont(src)
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=unicodes)
    sub.subset(font)
    font.flavor = flavor
    font.save(out)
    return os.path.getsize(out)


def inst(weight):
    out = os.path.join(work, f"AnekDevanagari-{weight}.ttf")
    f = TTFont(vf)
    instancer.instantiateVariableFont(f, {"wght": weight, "wdth": 100}, inplace=True)
    f.save(out)
    return out


faces = []  # (family, weight css, unicode-range css or None, file)
sizes = {}
for w, fn in ((500, "AnekOdia-Medium.ttf"), (700, "AnekOdia-Bold.ttf")):
    out = os.path.join(work, f"odia-{w}.{'woff2' if flavor else 'ttf'}")
    sizes[out] = make_subset(os.path.join(odia_dir, fn), ODIA_RANGE, out)
    faces.append(("AnekOdiaP", str(w), None, out))
for w, css in ((500, "400 500"), (700, "700")):
    out = os.path.join(work, f"deva-{w}.{'woff2' if flavor else 'ttf'}")
    sizes[out] = make_subset(inst(w), DEVA_RANGE, out)
    faces.append(("AnekDevaP", css, "U+0900-097F,U+1CD0-1CFF,U+A8E0-A8FF", out))

mime = "font/woff2" if flavor else "font/ttf"
fmt = "woff2" if flavor else "truetype"
rules = []
for fam, wt, ur, path in faces:
    b64 = base64.b64encode(open(path, "rb").read()).decode()
    rules.append(
        f'@font-face{{font-family:"{fam}";font-weight:{wt};font-style:normal;font-display:block;'
        + (f"unicode-range:{ur};" if ur else "")
        + f'src:url(data:{mime};base64,{b64}) format("{fmt}");}}'
    )
block = "/*FONTS-BEGIN*/\n" + "\n".join(rules) + "\n/*FONTS-END*/"
html = open(html_path, encoding="utf-8").read()
new = re.sub(r"/\*FONTS-BEGIN\*/.*?/\*FONTS-END\*/", lambda m: block, html, flags=re.S)
if new == html and "/*FONTS-BEGIN*/" not in html:
    raise SystemExit("markers not found")
open(html_path, "w", encoding="utf-8").write(new)
print("flavor", flavor, "subset sizes", {os.path.basename(k): v for k, v in sizes.items()}, "html bytes", len(new.encode("utf-8")))
