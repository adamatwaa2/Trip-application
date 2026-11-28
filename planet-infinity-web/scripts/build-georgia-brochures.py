"""Generate honest customer-copy previews; release requires original supplier review."""
import json, shutil, io
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader, PdfWriter
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
TMP = ROOT / 'tmp/georgia'
OUT = ROOT / 'output/pdf'
PUBLIC = ROOT / 'public/georgia'
OUT.mkdir(parents=True, exist_ok=True)
data = json.loads((ROOT / 'content/georgia-programs.json').read_text(encoding='utf-8'))
for name in ['Jakarta','JakartaBold','Clash']:
    pdfmetrics.registerFont(TTFont(name, str(TMP / (name+'.ttf'))))
W,H = 595.276,841.89
INK, GREEN, WASH, IVORY, LINE = map(HexColor,['#0F1E28','#376052','#e8f0e9','#FDF8F1','#DCE6EC'])

def paragraph(c, text, x, top, width, size=10, font='Jakarta', color=INK, leading=None):
    p=Paragraph(text, ParagraphStyle('p',fontName=font,fontSize=size,leading=leading or size*1.55,textColor=color))
    _, height=p.wrap(width, 900)
    p.drawOn(c,x,top-height)
    return top-height

def text(c, s, x, y, size=10, font='Jakarta', color=INK):
    c.setFillColor(color);c.setFont(font,size);c.drawString(x,y,s)

def base(c, number, total):
    c.setFillColor(IVORY);c.rect(0,0,W,H,fill=1,stroke=0)
    text(c,'PLANET INFINITY',42,795,11,'JakartaBold')
    text(c,'GEORGIA',434,795,10,'JakartaBold',GREEN)
    c.setStrokeColor(LINE);c.line(42,63,W-42,63)
    text(c,'REVIEW PREVIEW  |  Itinerary and services unconfirmed',42,45,7.5,'JakartaBold',GREEN)
    text(c,f'{number:02} / {total:02}',504,45,8)

def photo(c, name, x, y, width, height):
    with Image.open(PUBLIC / 'photos' / (name+'.jpg')) as im:
        crop=ImageOps.fit(im,(int(width*3),int(height*3)),method=Image.Resampling.LANCZOS)
        compressed=io.BytesIO()
        crop.save(compressed,format='JPEG',quality=90,optimize=True)
        compressed.seek(0)
        c.drawImage(ImageReader(compressed),x,y,width,height)

def credit(c, photo_id, top, width=510):
    p=next(p for p in data['photos'] if p['id']==photo_id)
    s=f'{escape(p["place"])} - {escape(p["author"])}. <link href="{escape(p["source"])}" color="#376052"><u>Wikimedia Commons source</u></link> / <link href="{p["licenseUrl"]}" color="#376052"><u>{p["license"]}</u></link>. Resized and cropped; this photo adaptation is available under the same license. Destination inspiration; pictured places are not confirmed itinerary stops.'
    return paragraph(c,s,42,top,width,8)

def prices(c, p, top):
    text(c,'INDICATIVE REGULAR PRICE / USD PER PERSON',42,top,8,'JakartaBold',GREEN)
    for i,opt in enumerate(p['options']):
        x=42+i*260
        text(c,f'${opt["amount"]}',x,top-40,30,'Clash')
        text(c,f'{opt["category"]} accommodation category',x,top-62,9)
    return paragraph(c,'20 travelers / double sharing / land-only. Dates, availability, hotel properties and final services subject to a reviewed written quote. Private trips quoted separately.',42,top-80,510,8.5)

def make_program(p):
    path=OUT / (p['slug']+'-preview.pdf')
    c=canvas.Canvas(str(path),pagesize=(W,H),pageCompression=1)
    c.setTitle('Planet Infinity Georgia | '+p['title']+' | Review preview')
    c.setAuthor('Planet Infinity');c.setSubject('Indicative program preview; original supplier offer verification pending')
    base(c,1,2)
    text(c,p['duration'].upper()+'  /  PROGRAM PREVIEW',42,755,9,'JakartaBold',GREEN)
    title=p['title'].replace('Beyond the Caucasus','Beyond the<br/>Caucasus').replace('Into the Black Sea','Into the<br/>Black Sea').replace('The Georgian Odyssey','The Georgian<br/>Odyssey')
    paragraph(c,title,42,729,510,39,'Clash',leading=42)
    text(c,p['scope'],42,620,11,'JakartaBold',GREEN)
    photo(c,p['image'],42,317,511,276)
    paragraph(c,p['summary'],42,298,510,10)
    prices(c,p,228)
    text(c,'28 NOVEMBER 2026  /  SUBJECT TO CONFIRMATION',42,87,8,'JakartaBold',GREEN)
    c.showPage()
    base(c,2,2)
    paragraph(c,'Your journey,<br/>confirmed in writing',42,754,510,30,'Clash',leading=34)
    text(c,'DAILY ITINERARY / PENDING ORIGINAL OFFER REVIEW',42,653,9,'JakartaBold',GREEN)
    paragraph(c,f'This {p["duration"]} program is in preparation. A verified day-by-day schedule will be supplied before booking. The route, overnight locations, travel times and excursions have not yet been confirmed. Please request the final itinerary with your written quote.',42,634,510,10)
    text(c,'INCLUSIONS / TO BE ITEMISED IN YOUR QUOTE',42,548,9,'JakartaBold',GREEN)
    paragraph(c,'Accommodation is budgeted in the category shown on page 1; hotel names, room configuration, overnight split and meal plan await confirmation. Airport transfers, touring transport, guide language, admissions, cable cars and any mountain vehicle services must be explicitly listed before they can be treated as included.',42,529,510,10)
    text(c,'PLANNING EXCLUSIONS / FINAL QUOTE TAKES PRECEDENCE',42,435,9,'JakartaBold',GREEN)
    paragraph(c,'Budget separately for international flights, visas, travel insurance, personal purchases, gratuities and optional activities. Do not assume meals, attraction tickets or transfers are included unless your written quote lists them. Single occupancy, extra nights and upgrades require a separate quote. No payment or cancellation terms are confirmed in this preview.',42,416,510,10)
    c.setFillColor(WASH);c.roundRect(42,202,511,108,12,fill=1,stroke=0)
    text(c,'GROUP TRIPS',58,286,11,'JakartaBold',GREEN)
    paragraph(c,'Ask about future departures.<br/>Dates and spaces to confirm.',58,269,220,9)
    text(c,'PRIVATE TRIPS',315,286,11,'JakartaBold',GREEN)
    paragraph(c,'Share dates, party size and hotel<br/>preference for your own quote.',315,269,220,9)
    text(c,'Optional flight assistance can be discussed with your inquiry.',58,219,8)
    text(c,'Enquiries: planetinfinity.online/contact',42,188,8,'JakartaBold',GREEN)
    c.linkURL('https://planetinfinity.online/contact',(42,184,245,199),relative=0)
    credit(c,p['image'],174)
    paragraph(c,'Photography is illustrative. Prices are indicative and do not confirm availability. This review preview is not ready for sale or live publication.',42,98,510,8,'JakartaBold',GREEN)
    c.save()
    shutil.copy2(path,PUBLIC/path.name)
    return path

paths=[make_program(p) for p in data['programs']]
intro=TMP/'catalogue-intro.pdf'
c=canvas.Canvas(str(intro),pagesize=(W,H),pageCompression=1)
c.setTitle('Planet Infinity Georgia | Catalogue preview')
base(c,1,7)
text(c,'NATURE / CITY / COAST',42,751,9,'JakartaBold',GREEN)
paragraph(c,'Georgia,<br/>your next chapter',42,724,511,40,'Clash',leading=43)
photo(c,'kazbegi',42,374,511,235)
text(c,'THREE PROGRAM PREVIEWS',42,347,9,'JakartaBold',GREEN)
y=322
for i,p in enumerate(data['programs']):
    text(c,f'0{i+1}',42,y,11,'JakartaBold',GREEN)
    text(c,p['title'],79,y,15,'Clash')
    text(c,p['duration'],79,y-21,9)
    text(c,' / '.join(f'{o["category"]}: ${o["amount"]}' for o in p['options']),315,y-21,9,'JakartaBold')
    y-=65
paragraph(c,data['priceNote']+' Program itineraries and services await verification; these previews are not ready for sale.',42,119,511,8)
c.showPage();c.save()
w=PdfWriter()
w.append(str(intro),outline_item='Georgia overview')
for p,path in zip(data['programs'],paths):w.append(str(path),outline_item=p['title'])
for i,page in enumerate(w.pages):
    stream=io.BytesIO()
    overlay=canvas.Canvas(stream,pagesize=(W,H))
    overlay.setFillColor(IVORY);overlay.rect(498,38,58,21,stroke=0,fill=1)
    text(overlay,f'{i+1:02} / {len(w.pages):02}',504,45,8)
    overlay.save();stream.seek(0)
    page.merge_page(PdfReader(stream).pages[0])
w.add_metadata({'/Title':'Planet Infinity Georgia | Catalogue review preview','/Author':'Planet Infinity','/Subject':'Indicative prices; itinerary and services pending supplier verification'})
combined=OUT/'georgia-catalogue-preview.pdf'
with combined.open('wb') as f:w.write(f)
shutil.copy2(combined,PUBLIC/combined.name)
print('Created:',*[p.name for p in paths],combined.name,sep='\n')
