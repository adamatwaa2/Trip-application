"""Prepare licensed destination assets and existing brand fonts for review brochures."""
import json, urllib.request, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TMP = ROOT / 'tmp' / 'georgia'
TMP.mkdir(parents=True, exist_ok=True)
DEST = ROOT / 'public' / 'georgia' / 'photos'
DEST.mkdir(parents=True, exist_ok=True)
data = json.loads((ROOT / 'content/georgia-programs.json').read_text(encoding='utf-8'))
from PIL import Image

def download(url, path):
    if path.exists(): return
    req = urllib.request.Request(url, headers={'User-Agent':'PlanetInfinityBrochurePreparation/1.0 (destination photo attribution)'})
    with urllib.request.urlopen(req, timeout=60) as r:
        path.write_bytes(r.read())

for photo in data['photos']:
    raw = TMP / (photo['id']+'.jpg')
    if photo.get('download'):
        download(photo['download'], raw)
    else:
        raw = ROOT / 'public/images/travel/kazbegi.webp'
    with Image.open(raw) as im:
        im = im.convert('RGB')
        im.thumbnail((2200, 2200))
        im.save(DEST / (photo['id']+'.jpg'), quality=92, optimize=True)
        print(photo['id'], im.size)

download('https://raw.githubusercontent.com/google/fonts/main/ofl/plusjakartasans/PlusJakartaSans%5Bwght%5D.ttf', TMP / 'Jakarta-variable.ttf')
sys.path.insert(0, str(ROOT.parents[1] / 'tmp/georgia-libs'))
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
for weight, name in [(400,'Jakarta'), (700,'JakartaBold')]:
    f = instantiateVariableFont(TTFont(TMP / 'Jakarta-variable.ttf'), {'wght':weight}, inplace=False)
    f.save(TMP / (name+'.ttf'))
f = TTFont(ROOT / 'app/typefaces/ClashDisplay-Bold.woff2')
f.flavor = None
f.save(TMP / 'Clash.ttf')
print('Brand fonts prepared')
