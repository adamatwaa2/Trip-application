"""Check delivery PDFs and render every page for visual review."""
import json, re
from pathlib import Path
from pypdf import PdfReader
import pypdfium2 as pdfium
from PIL import Image, ImageOps, ImageDraw

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output/pdf'
TMP=ROOT/'tmp/georgia/qa'
TMP.mkdir(parents=True,exist_ok=True)
data=json.loads((ROOT/'content/georgia-programs.json').read_text(encoding='utf-8'))
results=[]
for path in sorted(OUT.glob('*-preview.pdf')):
    reader=PdfReader(path)
    text='\n'.join(p.extract_text() or '' for p in reader.pages)
    expected=7 if path.name.startswith('georgia-catalogue') else 2
    assert len(reader.pages)==expected,(path,len(reader.pages))
    assert 'PREVIEW' in text and 'INDICATIVE' in text
    assert '20 travelers' in text
    assert 'PENDING ORIGINAL OFFER REVIEW' in text
    assert 'Wikimedia Commons source' in text and 'CC BY-SA 4.0' in text
    for forbidden in ['supplier rate','gross margin','$245','$435','$385','$295','$40']:
        assert forbidden.lower() not in text.lower(),(path,forbidden)
    programs=data['programs'] if expected==7 else [next(p for p in data['programs'] if p['slug'] in path.name)]
    for p in programs:
        for option in p['options']: assert f'${option["amount"]}' in text
    # Each program cover embeds actual raster photography.
    assert sum(len(p.images) for p in reader.pages)>=len(programs)
    assert (ROOT/'public/georgia'/path.name).read_bytes()==path.read_bytes()
    doc=pdfium.PdfDocument(str(path))
    thumbnails=[]
    for index,page in enumerate(doc):
        bitmap=page.render(scale=1.3)
        im=bitmap.to_pil().convert('RGB')
        im.save(TMP/f'{path.stem}-{index+1:02}.png')
        im.thumbnail((310,440))
        cell=Image.new('RGB',(330,470),'#DCE6EC')
        cell.paste(im,((330-im.width)//2,5))
        ImageDraw.Draw(cell).text((10,450),f'{path.stem} / {index+1}',fill='#0F1E28')
        thumbnails.append(cell)
    sheet=Image.new('RGB',(330*min(4,len(thumbnails)),470*((len(thumbnails)+3)//4)),'white')
    for i,im in enumerate(thumbnails):sheet.paste(im,((i%4)*330,(i//4)*470))
    sheet.save(TMP/f'{path.stem}-contact-sheet.png')
    results.append({'file':path.name,'pages':len(reader.pages),'bytes':path.stat().st_size,'embeddedImages':sum(len(p.images) for p in reader.pages),'links':sum(len(p.get('/Annots',[])) for p in reader.pages)})
(TMP/'verification.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
print(json.dumps(results,indent=2))
