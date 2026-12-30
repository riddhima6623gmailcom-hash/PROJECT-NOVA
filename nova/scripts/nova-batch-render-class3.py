"""NOVA offline lesson production: native Hindi and Gujarati speech, original diagrams and guided practice.
No cloud API. Every successful film is decoded, duration checked and hashed before release.
"""
import json, sys, subprocess, pathlib, math, wave, hashlib, tempfile, importlib.util, textwrap, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
MODEL=Path(sys.argv[1]); WORK=Path(sys.argv[2]); WORK.mkdir(parents=True,exist_ok=True)
grades=set(map(int,sys.argv[3].split(','))) if len(sys.argv)>3 else set(range(1,13))
spec=importlib.util.spec_from_file_location('voice',ROOT/'scripts/nova-batch-voice-class3.py')
voice=importlib.util.module_from_spec(spec);spec.loader.exec_module(voice)
SR=24000; FPS=15; W,H=1280,720
VOICE_REVISION='mithi-v2-ahana-class3-paced-v1'
accent='#6ff2cb'; muted='#b6cce5'; yellow='#ffd580'
def sha(b):return hashlib.sha256(b).hexdigest()
from PIL import features
if not features.check_feature('raqm'): raise RuntimeError('Native Indic script shaping requires RAQM')
def font(size,bold=False,text=''):
 suffix='Bold' if bold else 'Regular'
 if any('\u0a80'<=c<='\u0aff' for c in text):path='/usr/share/fonts/truetype/noto/NotoSansGujarati-'+suffix+'.ttf'
 elif any('\u0900'<=c<='\u097f' for c in text):path='/usr/share/fonts/truetype/noto/NotoSansDevanagari-'+suffix+'.ttf'
 else:path='/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf'
 return ImageFont.truetype(path,size)
def center(d,xy,text,size=30,color='white',bold=False):
 f=font(size,bold,str(text));d.text(xy,str(text),anchor='mm',font=f,fill=color)
def wrap(d,s,x,y,width,size=36,color='white',bold=False):
 f=font(size,bold,s); lines=[]
 for para in s.split('\n'):
  line=''
  for word in para.split():
   t=(line+' '+word).strip()
   if d.textlength(t,font=f)>width and line:lines.append(line);line=word
   else:line=t
  lines.append(line)
 for line in lines:d.text((x,y),line,font=f,fill=color);y+=size+12
 return y
def fitcenter(d,s,x,y,width,size=44,color='white'):
 while d.textlength(s,font=font(size,True,s))>width and size>20:size-=2
 center(d,(x,y),s,size,color,True)
base=Image.new('RGB',(W,H)); bd=ImageDraw.Draw(base)
for y in range(H):
 t=y/H;bd.line((0,y,W,y),fill=(int(13+10*t),int(24+20*t),int(49+22*t)))
r=random.Random(21)
for i in range(100):
 x=r.randrange(W);y=r.randrange(H);bd.ellipse((x,y,x+2,y+2),fill='#344e67')
def english_picture(d,g):
 # Original infographic illustrations, not copied textbook images.
 x,y=110,208
 d.rounded_rectangle((x,y,x+410,y+330),radius=30,fill='#203b55',outline='#4b7190',width=2)
 cx,cy=x+205,y+158
 theme=g.get('picture','book')
 def line(points,color='#7ce3cb',w=9):d.line(points,fill=color,width=w,joint='curve')
 def oval(box,color):d.ellipse(box,fill=color)
 def box(b,color,r=10):d.rounded_rectangle(b,radius=r,fill=color)
 if theme in ('investigate','observation','evidence','habitat','plants','classification','food','nutrients','label','magnet','poles','compass','length','motion','curve','materials','transparency','mixture','temperature','scale','chart','water','water-cycle','condensation','separation','sieve','filter','life','life-cycle','germination','nature','resources','soil'):
  # Original age-appropriate scientific diagrams. Schematic, not to scale.
  mint='#94d6b2';blue='#9ccce9';sand='#f2d29b';ink='#24435c';red='#e58d88';water='#62bfe6';green='#60b38a'
  def lab(t,px,py,size=18,c='white'):center(d,(px,py),t,size,c,True)
  def arrow(a,b,col=mint):
   line([a,b],col,5)
   angle=math.atan2(b[1]-a[1],b[0]-a[0]); q=12
   d.polygon([b,(b[0]-q*math.cos(angle-.55),b[1]-q*math.sin(angle-.55)),(b[0]-q*math.cos(angle+.55),b[1]-q*math.sin(angle+.55))],fill=col)
  def rowlabels(items):
   count=len(items); spacing=330/count
   for j,(t,c) in enumerate(items):
    px=cx-165+spacing*(j+.5);box((px-spacing/2+5,cy-55,px+spacing/2-5,cy+54),c,10);lab(t,px,cy,16,ink)
    if j<count-1:arrow((px+spacing/2-6,cy+75),(px+spacing/2+9,cy+75))
  if theme in ('investigate','observation','evidence'):
   if theme=='investigate':
    rowlabels([('ASK',mint),('TEST',blue),('RECORD',sand)])
    lab('SCIENTIFIC INQUIRY',cx,cy-100,21)
   elif theme=='observation':
    oval((cx-103,cy-101,cx+40,cy+42),blue);d.ellipse((cx-90,cy-88,cx+27,cy+29),outline=ink,width=8)
    line([(cx+13,cy+22),(cx+104,cy+111)],sand,17);lab('OBSERVE',cx-31,cy-29,18,ink)
   else:
    box((cx-130,cy-112,cx+130,cy+112),sand,10)
    for j,t in enumerate(['Question','Evidence','Conclusion']):
     yy=cy-63+j*53;box((cx-104,yy-15,cx-81,yy+8),mint,3);d.text((cx-67,yy-18),t,font=font(21,True),fill=ink)
  elif theme in ('habitat','plants','classification'):
   if theme=='habitat':
    box((x+18,y+18,x+392,y+312),blue,18);d.rectangle((x+18,y+208,x+392,y+312),fill=water)
    box((cx-115,cy-30,cx-91,cy+63),'#9a6c4e',4);oval((cx-157,cy-97,cx-49,cy+13),green)
    oval((cx+18,cy+77,cx+94,cy+120),sand);d.polygon([(cx+83,cy+98),(cx+120,cy+77),(cx+120,cy+120)],fill=sand)
    lab('LAND',cx-90,cy+46,18,ink);lab('WATER',cx+72,cy+45,18,ink)
   elif theme=='plants':
    for j,(h,t) in enumerate([(45,'HERB'),(92,'SHRUB'),(151,'TREE')]):
     px=cx-118+118*j;line([(px,cy+78),(px,cy+78-h)],sand,8)
     for dx in [-21,21]:oval((px+dx-23,cy+67-h,px+dx+23,cy+112-h),green)
     lab(t,px,cy+112,16)
   else:rowlabels([('PLANTS',mint),('ANIMALS',blue),('OTHER',sand)]);lab('SHARED FEATURES',cx,cy-99,20)
  elif theme in ('food','nutrients','label'):
   if theme=='food':
    oval((cx-125,cy-125,cx+125,cy+125),sand);oval((cx-109,cy-109,cx+109,cy+109),'#fffaed')
    for dx,dy,c,t in [(-51,-44,'#d4ad75','GRAIN'),(48,-42,green,'VEG'),(-47,51,'#ca9569','PULSE'),(49,51,red,'FRUIT')]:
     oval((cx+dx-41,cy+dy-35,cx+dx+41,cy+dy+35),c);lab(t,cx+dx,cy+dy,13,ink)
    lab('EXAMPLE FOODS',cx,cy+146,16)
   elif theme=='nutrients':rowlabels([('ENERGY',sand),('GROWTH',mint),('FUNCTION',blue)]);lab('NUTRIENT ROLES',cx,cy-98,20)
   else:
    box((cx-116,cy-115,cx+116,cy+115),sand,10)
    for j,t in enumerate(['INGREDIENTS','STORAGE','DATE']):
     yy=cy-77+j*67;box((cx-96,yy-15,cx+96,yy+26),blue,7);lab(t,cx,yy+5,18,ink)
  elif theme in ('magnet','poles','compass'):
   if theme=='magnet':
    box((cx-142,cy-38,cx,cy+38),red,7);box((cx,cy-38,cx+142,cy+38),blue,7);lab('N',cx-70,cy,34,ink);lab('S',cx+70,cy,34,ink)
    for j in range(3):d.arc((cx-150,cy-100-j*13,cx+150,cy+100+j*13),190,350,fill=mint,width=3);d.arc((cx-150,cy-100-j*13,cx+150,cy+100+j*13),10,170,fill=mint,width=3)
   elif theme=='poles':
    for yy,op in [(cy-66,'N'),(cy+66,'S')]:
     box((cx-140,yy-23,cx-30,yy+23),red,6);box((cx+30,yy-23,cx+140,yy+23),red if op=='N' else blue,6)
     lab('N',cx-85,yy,25,ink);lab(op,cx+85,yy,25,ink)
     if op=='N':arrow((cx-20,yy-35),(cx-58,yy-35));arrow((cx+20,yy-35),(cx+58,yy-35));lab('REPEL',cx,yy+42,15)
     else:arrow((cx-52,yy-35),(cx-12,yy-35));arrow((cx+52,yy-35),(cx+12,yy-35));lab('ATTRACT',cx,yy+42,15)
   else:
    oval((cx-113,cy-113,cx+113,cy+113),sand);lab('N',cx,cy-88,24,ink);lab('S',cx,cy+88,24,ink);lab('W',cx-88,cy,19,ink);lab('E',cx+88,cy,19,ink)
    d.polygon([(cx,cy-63),(cx-17,cy),(cx+17,cy)],fill=red);d.polygon([(cx,cy+63),(cx-17,cy),(cx+17,cy)],fill=blue);oval((cx-6,cy-6,cx+6,cy+6),ink)
  elif theme in ('length','motion','curve'):
   if theme=='length':
    box((cx-161,cy-25,cx+161,cy+50),sand,5)
    for j in range(11):
     xx=cx-150+j*30;line([(xx,cy-23),(xx,cy+5)],ink,3);lab(str(j),xx,cy+27,15,ink)
    arrow((cx-90,cy-54),(cx+120,cy-54));lab('2 to 9 cm = 7 cm',cx,cy+98,20)
   elif theme=='motion':
    for j,t in enumerate(['STRAIGHT','CIRCLE','TO & FRO']):
     yy=cy-83+j*87;lab(t,cx-73,yy,16); 
     if j==0:arrow((cx+14,yy),(cx+146,yy))
     elif j==1:d.arc((cx+40,yy-29,cx+100,yy+29),20,335,fill=mint,width=6)
     else:arrow((cx+20,yy-9),(cx+144,yy-9));arrow((cx+144,yy+12),(cx+20,yy+12))
   else:
    d.arc((cx-125,cy-99,cx+125,cy+99),190,350,fill=sand,width=10);arrow((cx-116,cy+30),(cx+116,cy+30));lab('CURVED / STRAIGHT',cx,cy+96,18)
  elif theme in ('materials','transparency','mixture'):
   if theme=='materials':
    for j,(t,c) in enumerate([('WOOD','#ad7e55'),('GLASS',blue),('METAL','#a5adae')]):
     px=cx-117+j*117;box((px-44,cy-80,px+44,cy+62),c,8);lab(t,px,cy+92,16)
   elif theme=='transparency':
    for j,(t,c) in enumerate([('CLEAR','#caebf7'),('FROSTED','#8faeb9'),('OPAQUE','#665b51')]):
     px=cx-117+j*117;box((px-48,cy-80,px+48,cy+60),c,8);lab(t,px,cy+91,15)
     if j<2:oval((px-20,cy-18,px+20,cy+22),ink if j==0 else '#68808a')
   else:
    box((cx-112,cy-85,cx+112,cy+94),blue,12)
    for j in range(12):
     px=cx-88+(j%4)*55;yy=cy-57+(j//4)*52;oval((px-9,yy-9,px+9,yy+9),sand if j%2==0 else green)
    lab('COMPONENTS',cx,cy+128,17)
  elif theme in ('temperature','scale','chart'):
   if theme=='temperature':
    box((cx-29,cy-117,cx+29,cy+74),paper if 'paper' in locals() else sand,20);oval((cx-45,cy+53,cx+45,cy+143),red)
    box((cx-12,cy-35,cx+12,cy+100),red,5)
    for j in range(6):line([(cx+31,cy-94+j*33),(cx+52,cy-94+j*33)],blue,4)
    lab('°C',cx+84,cy-95,25)
   elif theme=='scale':
    for j in range(6):
     xx=cx-150+j*60;line([(xx,cy-24),(xx,cy+35)],mint,4);lab(str(10+j*2),xx,cy+65,16)
    line([(cx-150,cy-24),(cx+150,cy-24)],mint,4);lab('2 °C per interval',cx,cy-81,21)
   else:
    for j,(n,t,c) in enumerate([(22,'AM',blue),(26,'PM',red)]):
     px=cx-75+j*150;h=n*5;box((px-45,cy+95-h,px+45,cy+95),c,6);lab(str(n)+' °C',px,cy+73-h,20);lab(t,px,cy+122,17)
  elif theme in ('water','water-cycle','condensation'):
   if theme=='water':
    rowlabels([('ICE',blue),('WATER',water),('VAPOUR',sand)]);lab('STATES OF WATER',cx,cy-101,23)
   elif theme=='water-cycle':
    box((x+18,y+18,x+392,y+312),blue,20);d.rectangle((x+18,y+240,x+392,y+310),fill=water)
    oval((cx-148,cy-120,cx-87,cy-59),sand)
    for dx in [-45,0,45]:oval((cx+dx-40,cy-80,cx+dx+40,cy-26),'#f5f5ed')
    arrow((cx-109,cy+69),(cx-109,cy-31),ink);arrow((cx+96,cy-29),(cx+96,cy+76),ink)
    lab('EVAPORATE',cx-90,cy+28,14,ink);lab('RAIN',cx+96,cy+25,17,ink);lab('CONDENSE',cx,cy-105,14,ink)
   else:
    box((cx-68,cy-97,cx+68,cy+107),blue,12);d.rectangle((cx-59,cy+3,cx+59,cy+98),fill=water)
    for dx,dy in [(-91,-51),(88,-8),(-96,53),(91,68)]:oval((cx+dx-10,cy+dy-15,cx+dx+10,cy+dy+15),mint)
    lab('DROPLETS OUTSIDE',cx,cy+139,17)
  elif theme in ('separation','sieve','filter'):
   if theme=='separation':rowlabels([('MIX',sand),('METHOD',mint),('PARTS',blue)]);lab('SEPARATION',cx,cy-99,22)
   elif theme=='sieve':
    box((cx-125,cy-22,cx+125,cy+5),sand,6)
    for j in range(8):oval((cx-109+j*30,cy-14,cx-100+j*30,cy-5),ink)
    for j in range(5):oval((cx-116+j*50,cy-63,cx-83+j*50,cy-30),red)
    for j in range(6):oval((cx-117+j*43,cy+49,cx-107+j*43,cy+59),mint)
    lab('LARGE / SMALL',cx,cy+105,19)
   else:
    d.polygon([(cx-100,cy-95),(cx+100,cy-95),(cx+18,cy+5),(cx+18,cy+74),(cx-18,cy+74),(cx-18,cy+5)],fill=blue)
    for j in range(5):oval((cx-66+j*29,cy-70,cx-50+j*29,cy-54),sand)
    oval((cx-8,cy+84,cx+8,cy+105),water);lab('FILTER',cx,cy-123,18);lab('LIQUID',cx,cy+132,18)
  elif theme in ('life','life-cycle','germination'):
   if theme=='life':rowlabels([('GROW',green),('RESPOND',blue),('ENERGY',sand)]);lab('LIFE PROCESSES',cx,cy-100,21)
   elif theme=='life-cycle':
    rowlabels([('EGG',sand),('LARVA',green),('PUPA',blue),('ADULT',red)]);lab('BUTTERFLY EXAMPLE',cx,cy-98,20)
   else:
    for j in range(3):
     px=cx-116+j*116;box((px-48,cy+47,px+48,cy+86),'#9c7050',6);oval((px-14,cy+24,px+14,cy+48),sand)
     if j:line([(px,cy+33),(px,cy-15-j*26)],green,8);oval((px-30,cy-25-j*25,px,cy+5-j*25),mint);oval((px,cy-25-j*25,px+30,cy+5-j*25),mint)
    lab('SEED → SEEDLING',cx,cy+119,19)
  else:
   if theme=='nature':
    box((x+18,y+18,x+392,y+312),blue,20);d.rectangle((x+18,y+233,x+392,y+310),fill=green)
    oval((cx+72,cy-117,cx+142,cy-47),sand);box((cx-80,cy-30,cx-59,cy+91),'#976946',6);oval((cx-131,cy-96,cx-12,cy+19),green);d.ellipse((cx+20,cy+67,cx+157,cy+133),fill=water)
   elif theme=='resources':rowlabels([('SUN',sand),('WIND',blue),('WATER',mint)]);lab('NATURAL RESOURCES',cx,cy-98,21)
   else:
    for j,(t,c) in enumerate([('ORGANIC MATTER','#76563f'),('SOIL','#a57a55'),('MINERAL','#b79f83')]):
     yy=cy-104+j*67;box((cx-137,yy,cx+137,yy+60),c,6);lab(t,cx,yy+30,17)
 elif theme in ('tree','bird','kite'):
  box((x+18,y+18,x+392,y+312),'#9dd5e4',22)
  d.rectangle((x+18,y+230,x+392,y+300),fill='#76b899')
  if theme=='tree':
   box((cx-20,cy-5,cx+20,cy+110),'#986b50',8)
   for dx,dy,r in [(-75,-34,65),(0,-80,74),(72,-28,65),(0,0,77)]:oval((cx+dx-r,cy+dy-r,cx+dx+r,cy+dy+r),'#327f65')
  elif theme=='kite':
   for dx,dy,col in [(-78,-55,'#f2b55e'),(74,-13,'#c57bcd')]:
    px,py=cx+dx,cy+dy
    d.polygon([(px,py-62),(px+47,py),(px,py+65),(px-47,py)],fill=col);line([(px,py-55),(px,py+60)],'#334c6e',4);line([(px-43,py),(px+43,py)],'#334c6e',4)
    line([(px,py+65),(px+24,py+92),(px-8,py+127)],'white',4)
  else:
   d.arc((cx-132,cy+40,cx+132,cy+148),0,180,fill='#8c5a3a',width=20)
   oval((cx-80,cy-32,cx+60,cy+52),'#f3ad50');oval((cx+12,cy-60,cx+86,cy+10),'#ed9252')
   d.polygon([(cx+77,cy-35),(cx+107,cy-24),(cx+77,cy-13)],fill='#f8df89');oval((cx+57,cy-37,cx+65,cy-29),'#1a293d')
   d.arc((cx-75,cy-18,cx+15,cy+43),20,210,fill='#9d6153',width=6)
 elif theme in ('friendship','yoga','sport'):
  if theme=='friendship':
   for dx,col in [(-75,'#f6b868'),(75,'#91c7e7')]:
    oval((cx+dx-34,cy-104,cx+dx+34,cy-36),col);box((cx+dx-52,cy-30,cx+dx+52,cy+105),col,32)
   line([(cx-45,cy+8),(cx,cy+35),(cx+45,cy+8)],'#f7e9b2',16)
  elif theme=='sport':
   oval((cx-96,cy-95,cx+96,cy+97),'#e89a55')
   for deg in [45,135]:d.arc((cx-85,cy-85,cx+85,cy+85),deg,deg+120,fill='#563b37',width=7)
   line([(cx-88,cy),(cx+88,cy)],'#563b37',6);line([(cx,cy-88),(cx,cy+88)],'#563b37',6)
  else:
   oval((cx-30,cy-110,cx+30,cy-50),'#f8cc98')
   line([(cx,cy-42),(cx,cy+52)],'#75c7d0',27)
   line([(cx,cy-15),(cx-85,cy+20),(cx-112,cy-20)],'#75c7d0',14)
   line([(cx,cy-15),(cx+85,cy+20),(cx+112,cy-20)],'#75c7d0',14)
   line([(cx,cy+52),(cx-80,cy+103),(cx+55,cy+103)],'#f4b36a',18);line([(cx,cy+52),(cx+80,cy+103),(cx-55,cy+103)],'#f4b36a',18)
 elif theme in ('egg','nest','flight','landscape'):
  box((x+18,y+18,x+392,y+312),'#a2d5ed',22)
  d.ellipse((x+275,y+37,x+337,y+99),fill='#ffe1a2')
  d.polygon([(x+26,y+255),(x+154,y+130),(x+265,y+255)],fill='#719caa')
  d.polygon([(x+160,y+270),(x+290,y+155),(x+390,y+270)],fill='#87b59b')
  d.rectangle((x+18,y+270,x+392,y+302),fill='#679b73')
  if theme in ('egg','nest'):
   d.ellipse((cx-138,cy+23,cx+138,cy+123),fill='#a36d47')
   for k in range(5):d.arc((cx-130,cy+22+k*8,cx+130,cy+118+k*2),0,180,fill='#e0ad6b',width=4)
   if theme=='egg':
    for dx in [-38,32]:oval((cx+dx-35,cy-47,cx+dx+35,cy+45),'#f9edc9')
   else:
    oval((cx-66,cy-47,cx+60,cy+48),'#dd9653');oval((cx+10,cy-74,cx+86,cy+2),'#e9a55a')
    d.polygon([(cx+77,cy-43),(cx+109,cy-29),(cx+77,cy-18)],fill='#ffe295');oval((cx+52,cy-49,cx+60,cy-41),'#20384b')
  elif theme=='flight':
   for dx,dy,scale in [(-52,-52,1), (78,-15,.65)]:
    px,py=cx+dx,cy+dy;d.arc((px-75*scale,py-55*scale,px,py+33*scale),190,355,fill='#324b67',width=8);d.arc((px,py-55*scale,px+75*scale,py+33*scale),185,345,fill='#324b67',width=8)
 elif theme in ('spice-jars','kitchen','spice-market'):
  box((x+18,y+18,x+392,y+312),'#f2d8b5',22)
  d.rectangle((x+18,y+223,x+392,y+300),fill='#ac805b')
  for dx,col,label in [(-106,'#d5a62d','Turmeric'),(0,'#a66a45','Cumin'),(106,'#814a33','Cinnamon')]:
   px=cx+dx
   if theme=='spice-market':
    oval((px-43,cy-8,px+43,cy+93),'#c39063');oval((px-35,cy,px+35,cy+77),col)
    for j in range(7):oval((px-22+(j%3)*16,cy+12+(j//3)*19,px-13+(j%3)*16,cy+21+(j//3)*19),'#f1ce9d')
   else:
    box((px-42,cy-84,px+42,cy+78),'#f9eed7',8);box((px-36,cy-31,px+36,cy+68),col,7);box((px-45,cy-94,px+45,cy-72),'#5d6a70',5)
   center(d,(px,cy+110),label,13,'#2d3039',True)
  if theme=='kitchen':
   line([(x+30,y+45),(x+380,y+45)],'#96714e',7);d.arc((x+40,y+42,x+100,y+97),0,180,fill='#797f80',width=4)
 elif theme in ('shuttle','court','fair-play'):
  box((x+18,y+18,x+392,y+312),'#d6ead9',22)
  if theme=='court':
   d.polygon([(x+95,y+80),(x+315,y+80),(x+382,y+290),(x+28,y+290)],fill='#568c7a')
   for pts in [[(x+95,y+80),(x+315,y+80),(x+382,y+290),(x+28,y+290),(x+95,y+80)],[(x+205,y+80),(x+205,y+290)],[(x+64,y+190),(x+346,y+190)]]:line(pts,'#fcfaf0',4)
   line([(x+56,y+144),(x+354,y+144)],'#293d4f',7)
   for j in range(12):line([(x+56+j*27,y+145),(x+56+j*27,y+180)],'#72868f',2)
  elif theme=='shuttle':
   d.ellipse((cx-100,cy-96,cx+26,cy+42),outline='#345773',width=12)
   for j in range(5):line([(cx-83+j*21,cy-80),(cx-83+j*21,cy+24)],'#91a5b1',3)
   for j in range(5):line([(cx-88,cy-64+j*21),(cx+14,cy-64+j*21)],'#91a5b1',3)
   line([(cx-9,cy+32),(cx+91,cy+112)],'#345773',16)
   d.polygon([(cx+85,cy-28),(cx+154,cy-66),(cx+151,cy+8)],fill='#fffdf0');oval((cx+70,cy-36,cx+96,cy-19),'#c69d72')
  else:
   for dx,col in [(-78,'#719fce'),(78,'#e6a664')]:
    oval((cx+dx-31,cy-105,cx+dx+31,cy-43),'#c89167')
    box((cx+dx-42,cy-37,cx+dx+42,cy+98),col,20)
   line([(cx-55,cy+5),(cx,cy+23),(cx+55,cy+5)],'#9d6d4d',15)
   center(d,(cx,cy+126),'Respect • Fair play',19,'#294653',True)
 elif theme=='chair':
  box((cx-85,cy-105,cx+85,cy+8),'#d7a46c',15);box((cx-99,cy+8,cx+99,cy+32),'#e7c499',9)
  line([(cx-78,cy+31),(cx-78,cy+116)],'#bb825b',16);line([(cx+78,cy+31),(cx+78,cy+116)],'#bb825b',16)
 elif theme=='spices':
  for dx,dy,col in [(-76,-45,'#e7bd49'),(76,-45,'#ae5a42'),(0,65,'#7da66e')]:
   oval((cx+dx-57,cy+dy-57,cx+dx+57,cy+dy+57),'#eac99b');oval((cx+dx-45,cy+dy-45,cx+dx+45,cy+dy+45),col)
   for i in range(9):oval((cx+dx-25+(i%3)*20,cy+dy-25+(i//3)*20,cx+dx-17+(i%3)*20,cy+dy-17+(i//3)*20),'#f9d7a1')
 elif theme in ('craft','culture'):
  box((cx-130,cy-100,cx+130,cy+100),'#c84f7b',18)
  for dx in [-80,0,80]:
   for dy in [-55,25]:
    d.polygon([(cx+dx,cy+dy-24),(cx+dx+25,cy+dy),(cx+dx,cy+dy+24),(cx+dx-25,cy+dy)],fill='#ffd56c');oval((cx+dx-7,cy+dy-7,cx+dx+7,cy+dy+7),'#3b986f')
  line([(cx-130,cy+112),(cx+130,cy+112)],'#f9c96d',5)
 elif theme=='memorial':
  box((cx-125,cy+90,cx+125,cy+112),'#d8a97d',4);box((cx-34,cy-96,cx+34,cy+90),'#e7c8a5',4)
  d.polygon([(cx,cy-134),(cx-34,cy-96),(cx+34,cy-96)],fill='#e7c8a5')
  d.polygon([(cx+70,cy+72),(cx+52,cy+35),(cx+70,cy+4),(cx+92,cy+42)],fill='#f7b45b')
 elif theme in ('grammar-cards','compare','word-web','timeline','story-path','paragraph','pencil','proofread','dialogue','magnify','poem'):
  # Original learning diagrams for language skills, with legible labels.
  dark='#263f57'; ink='#223e54'; paper='#f4e9c9'; mint='#91d5b7'; blue='#a4cce7'; rose='#e8a9a8'
  def label(t,px,py,size=20,c=ink):center(d,(px,py),t,size,c,True)
  if theme=='grammar-cards':
   for j,(t,c) in enumerate([('WORD',mint),('ROLE',blue),('USE',paper)]):
    yy=cy-102+j*70;box((cx-125,yy,cx+125,yy+56),c,10);label(t,cx,yy+28,20)
  elif theme=='compare':
   for dx,t,c in [(-92,'A',mint),(92,'B',rose)]:
    box((cx+dx-70,cy-90,cx+dx+70,cy+85),c,15);label(t,cx+dx,cy-51,36)
    for j in range(3):line([(cx+dx-48,cy-5+j*25),(cx+dx+48,cy-5+j*25)],ink,4)
   label('COMPARE',cx,cy+119,22,'white')
  elif theme=='word-web':
   nodes=[(cx-100,cy-65,'FORM'),(cx+100,cy-65,'MEANING'),(cx-100,cy+82,'USE'),(cx+100,cy+82,'SOUND')]
   for px,py,t in nodes:line([(cx,cy+5),(px,py)],blue,5)
   for px,py,t in nodes:
    box((px-65,py-25,px+65,py+25),mint,9);label(t,px,py,16)
   oval((cx-43,cy-39,cx+43,cy+47),paper);label('WORD',cx,cy+4,18)
  elif theme in ('timeline','story-path'):
   words=['PAST','NOW','NEXT'] if theme=='timeline' else ['START','PROBLEM','END']
   line([(cx-140,cy+12),(cx+140,cy+12)],blue,7)
   for j,t in enumerate(words):
    px=cx-120+j*120;oval((px-22,cy-10,px+22,cy+34),mint if j!=1 else paper)
    label(t,px,cy+73,17,'white')
   for j,px in enumerate([cx-60,cx+60]):d.polygon([(px-9,cy),(px+8,cy+12),(px-9,cy+24)],fill=blue)
   label('ORDER' if theme=='timeline' else 'PLOT',cx,cy-73,29,'white')
  elif theme in ('paragraph','poem'):
   box((cx-120,cy-120,cx+120,cy+120),paper,13)
   if theme=='paragraph':
    for j, (t,c) in enumerate([('MAIN IDEA',mint),('DETAIL',blue),('DETAIL',blue),('CLOSE',rose)]):
     yy=cy-100+j*49;box((cx-97,yy,cx+97,yy+38),c,7);label(t,cx,yy+19,16)
   else:
    label('POEM',cx,cy-87,24)
    for j,w in enumerate([140,115,140,95]):
     yy=cy-35+j*28;line([(cx-78,yy),(cx-78+w,yy)],ink,5)
    oval((cx+55,cy-44,cx+66,cy-33),rose);oval((cx+55,cy+12,cx+66,cy+23),rose)
  elif theme in ('pencil','proofread'):
   box((cx-119,cy-109,cx+98,cy+112),paper,13)
   for j in range(5):line([(cx-84,cy-63+j*30),(cx+67,cy-63+j*30)],'#72939c',4)
   if theme=='pencil':
    d.polygon([(cx+27,cy+66),(cx+123,cy-90),(cx+148,cy-73),(cx+52,cy+83)],fill='#f4bb65')
    d.polygon([(cx+27,cy+66),(cx+52,cy+83),(cx+15,cy+100)],fill=ink)
   else:
    for j in range(3):
     yy=cy-58+j*30;line([(cx+17,yy),(cx+29,yy+12),(cx+56,yy-15)],'#29946b',5)
    label('CHECK',cx,cy+91,20)
  elif theme=='dialogue':
   box((cx-166,cy-109,cx+42,cy-11),mint,20);d.polygon([(cx-130,cy-13),(cx-105,cy-13),(cx-135,cy+15)],fill=mint)
   box((cx-35,cy+22,cx+166,cy+118),blue,20);d.polygon([(cx+105,cy+22),(cx+136,cy+22),(cx+142,cy-3)],fill=blue)
   label('IDEA',cx-62,cy-60,23);label('RESPONSE',cx+65,cy+70,21)
  else:
   box((cx-145,cy-90,cx+59,cy+83),paper,15)
   for j in range(4):line([(cx-115,cy-55+j*34),(cx+24,cy-55+j*34)],ink,4)
   oval((cx-5,cy-54,cx+128,cy+79),blue);d.ellipse((cx+4,cy-45,cx+119,cy+70),outline=ink,width=8)
   line([(cx+104,cy+57),(cx+155,cy+111)],ink,15);label('CLUE',cx+61,cy+13,22)
 elif theme=='clock':
  oval((cx-105,cy-105,cx+105,cy+105),'#f7efda')
  for i in range(12):
   a=i*math.pi/6;line([(cx+82*math.sin(a),cy-82*math.cos(a)),(cx+93*math.sin(a),cy-93*math.cos(a))],'#304769',4)
  line([(cx,cy),(cx,cy-70)],'#304769',8);line([(cx,cy),(cx+55,cy+24)],'#d87b63',8)
 elif theme=='letter':
  box((cx-128,cy-82,cx+128,cy+82),'#f6e3b3',10)
  line([(cx-120,cy-70),(cx,cy+23),(cx+120,cy-70)],'#b99b6a',5)
  line([(cx-120,cy+70),(cx-32,cy-2)],'#b99b6a',4);line([(cx+120,cy+70),(cx+32,cy-2)],'#b99b6a',4)
 else:
  for dx in [-100,7]:
   box((cx+dx,cy-82,cx+dx+95,cy+92),'#f5e6bf',12)
   for i in range(4):line([(cx+dx+14,cy-55+i*31),(cx+dx+80,cy-55+i*31)],'#87a6b0',4)
  line([(cx,cy-65),(cx,cy+104)],'#b18767',7)
 main=g.get('main','');detail=g.get('detail','')
 if main:wrap(d,main,570,255,605,42,'white',True)
 if detail:wrap(d,detail,570,390,605,32,muted)

def graphic(d,kind,g):
 x,y=640,365
 try:
  if kind=='english-picture':
   english_picture(d,g)
  elif kind=='ten':
   a,b=int(g['a']),int(g['b'])
   for i in range(10):
    px=420+(i%5)*90;py=240+(i//5)*90
    d.rounded_rectangle((px,py,px+76,py+76),radius=13,fill='#243e59',outline='#53748c',width=2)
    if i<a+b:d.ellipse((px+10,py+10,px+66,py+66),fill=accent if i<a else yellow)
   center(d,(640,475),f'{a} + {b} = {a+b}',48,accent,True)
  elif kind=='groups':
   total,n=int(g['total']),int(g['groups']);per=int(g.get('per',total//n))
   if n<1 or n>16 or total>100:raise ValueError()
   cols=min(n,6);rr=math.ceil(n/cols);bw=min(144,1000//cols);bh=min(110,260//rr)
   for i in range(n):
    xx=640-cols*bw/2+i%cols*bw;yy=230+i//cols*bh
    d.rounded_rectangle((xx+4,yy+4,xx+bw-4,yy+bh-4),radius=12,outline='#56a7b5',width=3,fill='#253c56')
    for j in range(min(per,36)):
     c=min(6,max(1,per));dx=xx+12+j%c*((bw-24)/c);dy=yy+13+j//c*min(20,(bh-20)/max(1,math.ceil(per/c)));d.ellipse((dx,dy,dx+9,dy+9),fill=accent)
    center(d,(xx+bw/2,yy+bh-14),str(per),18)
   center(d,(640,525),f'{total} objects  •  {n} groups  •  {total-n*per} left',30,accent)
  elif kind=='place':
   n=int(g['n']); st=str(n).zfill(3)
   for i,(name,num) in enumerate(zip(['Hundreds','Tens','Ones'],st[-3:])):
    xx=350+i*195;d.rounded_rectangle((xx,235,xx+185,460),radius=18,fill='#25415b',outline='#67b6bb',width=2);center(d,(xx+92,265),name,22,muted);center(d,(xx+92,355),num,85,accent,True)
   center(d,(640,515),f'{n}'+(f"  vs  {g['other']}" if 'other' in g else ''),36,yellow)
  elif kind=='ruler':
   cm=float(g['cm']);start=float(g.get('start',0));end=start+cm; span=max(10,math.ceil(end)); left=260;right=1020
   d.rounded_rectangle((left,300,right,400),14,fill='#e4bd72')
   for i in range(11):
    xx=left+i*(right-left)/10;d.line((xx,301,xx,345),fill='#182d42',width=3);center(d,(xx,372),f'{span*i/10:g}',17,'#182d42')
   p=lambda v:left+v/span*(right-left)
   d.line((p(start),270,p(end),270),fill=accent,width=12);d.line((p(start),255,p(start),295),fill=accent,width=4);d.line((p(end),255,p(end),295),fill=accent,width=4)
   center(d,(640,480),f'{end:g} − {start:g} = {cm:g} cm',36,accent,True)
  elif kind=='angle':
   a=float(g['deg']);rad=math.radians(a);cx,cy=640,370;rr=160
   d.line((cx,cy,cx+rr,cy),fill=muted,width=7);d.line((cx,cy,cx+rr*math.cos(rad),cy-rr*math.sin(rad)),fill=accent,width=7)
   if a>0:d.arc((cx-95,cy-95,cx+95,cy+95),start=360-a,end=360,fill=yellow,width=7)
   d.ellipse((cx-8,cy-8,cx+8,cy+8),fill='white');center(d,(640,550),f'{a:g}°',48,yellow,True)
  elif kind=='square':
   n=int(g['n']);a=abs(n);mode=g['mode']
   if 0<a<=12:
    side=min(37,245/a);left=640-a*side/2;top=345-a*side/2
    if mode=='cube':
     for i in range(a-1,0,-1):d.rectangle((left+i*12,top-i*12,left+a*side+i*12,top+a*side-i*12),fill='#2b536c',outline='#87b4d2',width=2)
    for i in range(a):
     for j in range(a):d.rectangle((left+i*side,top+j*side,left+(i+1)*side-2,top+(j+1)*side-2),fill='#70cbbd',outline='#173044')
   exp=3 if mode=='cube' else 2;center(d,(640,535),f'({n})'+('³' if exp==3 else '²')+f' = {n**exp}',44,accent,True)
  elif kind=='coordinate':
   pts=[(g['x'],g['y'])]+([(g['x2'],g['y2'])] if 'x2' in g else [])
   limit=max(5,*[abs(v) for p in pts for v in p]);cx,cy=640,383;step=165/limit
   for i in range(-limit,limit+1):
    v=i*step;d.line((cx+v,cy-165,cx+v,cy+165),fill='#27435a');d.line((cx-165,cy+v,cx+165,cy+v),fill='#27435a')
   d.line((cx-185,cy,cx+185,cy),fill=muted,width=3);d.line((cx,cy-185,cx,cy+185),fill=muted,width=3);center(d,(cx+202,cy),'x',24);center(d,(cx,cy-205),'y',24)
   for idx,(xx,yy) in enumerate(pts):
    px,py=cx+xx*step,cy-yy*step;d.ellipse((px-9,py-9,px+9,py+9),fill=accent if not idx else yellow);d.text((px+13,py-30),f'({xx}, {yy})',font=font(22,True),fill='white')
  else:
   main=g.get('main',g.get('equation', ''));detail=g.get('detail',g.get('step',''))
   if main:fitcenter(d,main,640,320,1060,48,accent)
   if detail:wrap(d,detail,145,405,1000,30,muted)
 except (ValueError,KeyError,TypeError,ZeroDivisionError):
  # The correctly authored lesson point remains visible; avoid a guessed diagram.
  return
def slide(l,s,i,phase,sec=None):
 im=base.copy();d=ImageDraw.Draw(im);d.rounded_rectangle((45,40,1235,680),24,outline='#39526d',width=2)
 d.text((75,62),'NOVA  /  CLASS '+str(l['grade'])+'  /  '+l['subject'].upper(),font=font(20,True),fill=accent)
 d.text((75,105),s['title'],font=font(44,True,s['title']),fill='white')
 d.line((75,171,1205,171),fill='#39526d',width=2)
 if phase=='question':
  center(d,(640,220),'YOUR TURN',23,yellow,True)
  wrap(d,s['exercise']['prompt'],145,295,1000,46,'white',True)
  if sec is not None:
   d.rounded_rectangle((490,509,790,565),16,fill='#29516a');center(d,(640,537),f'{sec} s',30,accent,True)
  else:center(d,(640,537),'Listen, then try it yourself.',24,muted)
 else:
  graphic(d,s['visual'],s['graphic'])
  text=s['exercise']['answer'] if phase=='answer' else s['points'][0]
  d.rounded_rectangle((75,574,1205,642),13,fill='#233a52')
  fitcenter(d,text,640,607,1080,32,'white')
 d.text((75,651),f'{l["topic"]}  •  Scene {i+1}/{len(l["story"]["scenes"])}',font=font(17,False,l['topic']),fill=muted)
 d.rounded_rectangle((75,674,1205,679),2,fill='#354961')
 d.rounded_rectangle((75,674,75+1130*(i+1)/len(l['story']['scenes']),679),2,fill=accent)
 return im

def thematic_art(d,theme,point):
 # Original instructional illustrations. Maths diagrams label only the depicted value.
 x,y=110,208; cx,cy=315,366
 d.rounded_rectangle((x,y,x+410,y+330),25,fill='#203b55',outline='#628aa2',width=2)
 mint='#80e7ce'; blue='#a8c9ff'; gold='#f5cb80'; ink='#162d46'; pale='#e2edfa'
 import re
 def label(t,xx,yy,size=20,col='white'):fitcenter(d,str(t),xx,yy,365,size,col)
 def box(b,c,r=8):d.rounded_rectangle(b,radius=r,fill=c)
 def line(a,c=mint,w=5):d.line(a,fill=c,width=w)
 def caption(t):label(t,cx,y+298,20,pale)
 if theme.startswith('space-'):
  kind=theme[6:]
  if kind in ('planets','rocky','giants'):
   planets=[('Mercury',10,'#a0a0a0'),('Venus',15,'#dfb96e'),('Earth',15,'#6ac4ef'),('Mars',12,'#d98a64'),('Jupiter',27,'#cfab88'),('Saturn',24,'#d2c08a'),('Uranus',19,'#a3ddd7'),('Neptune',18,'#6b8be7')]
   if kind=='rocky': planets=planets[:4]
   if kind=='giants': planets=planets[4:]
   columns=4
   for idx,(name,r,col) in enumerate(planets):
    xx=x+58+(idx%columns)*96; yy=y+96+(idx//columns)*117
    d.ellipse((xx-r,yy-r,xx+r,yy+r),fill=col)
    if name=='Saturn':d.ellipse((xx-34,yy-8,xx+34,yy+8),outline=pale,width=2)
    label(name,xx,yy+44,15)
   caption('Order shown; not to scale')
  elif kind=='sun':
   d.ellipse((cx-86,cy-86,cx+86,cy+86),fill=gold)
   for ang in range(0,360,30):
    rr=math.radians(ang);line([(cx+96*math.cos(rr),cy+96*math.sin(rr)),(cx+119*math.cos(rr),cy+119*math.sin(rr))],gold,4)
   caption('The Sun: our nearest star')
  elif kind in ('earth','moon'):
   d.ellipse((cx-66,cy-66,cx+66,cy+66),fill=blue)
   d.ellipse((cx+109,cy-22,cx+153,cy+22),fill=pale)
   d.ellipse((cx-145,cy-107,cx+145,cy+107),outline=mint,width=3)
   label('Earth',cx,cy+90,18);label('Moon',cx+128,cy+49,16)
   caption('Earth and Moon · not to scale')
  else:
   for idx in range(20):
    xx=x+25+(idx*73)%355; yy=y+28+(idx*49)%235
    rr=2+idx%4;d.ellipse((xx-rr,yy-rr,xx+rr,yy+rr),fill=pale)
   if kind=='comet':
    line([(cx-110,cy+50),(cx+45,cy-10)],blue,9);d.ellipse((cx+30,cy-24,cx+58,cy+4),fill=gold)
   elif kind=='galaxy':
    d.arc((cx-120,cy-65,cx+120,cy+65),20,340,fill=blue,width=9)
   caption('Explore the night sky')
 elif theme=='fraction':
  fs=[(int(a),int(b)) for a,b in re.findall(r'(\d+)/(\d+)',point) if int(b)>0 and int(b)<=25 and int(a)<=2*int(b)]
  if not fs:fs=[(3,4)]
  fs=fs[:2]
  for j,(a,b) in enumerate(fs):
   yy=y+72+j*108
   if a>b:
    # One or two entire unit bars, same number of divisions.
    n=min(2,math.ceil(a/b)); ww=160
    for k in range(n):
     for i in range(b):
      xx=x+24+k*(ww+18)+i*ww/b
      d.rectangle((xx,yy,xx+ww/b-1,yy+38),fill=mint if k*b+i<a else ink,outline=blue,width=1)
   else:
    ww=340
    for i in range(b):
     xx=x+35+i*ww/b
     d.rectangle((xx,yy,xx+ww/b-1,yy+45),fill=mint if i<a else ink,outline=blue,width=1)
   label(f'{a}/{b}',cx,yy-23,23)
  caption('Equal parts of a unit')
 elif theme=='numberline':
  if '/' in point:
   den=next((int(b) for b in re.findall(r'/([0-9]+)',point) if 2<=int(b)<=12),4); left=x+38; right=x+372
   line([(left,cy),(right,cy)],blue,4)
   for i in range(den+1):
    xx=left+(right-left)*i/den;line([(xx,cy-10),(xx,cy+10)],pale,3)
    if i in (0,den) or den<=6:label('0' if i==0 else '1' if i==den else f'{i}/{den}',xx,cy+32,14)
   caption('One unit, equal intervals')
  else:
   left=x+36; right=x+374;line([(left,cy),(right,cy)],blue,4)
   for i in range(11):
    xx=left+(right-left)*i/10;line([(xx,cy-9),(xx,cy+9)],pale,3);label(str(i-5),xx,cy+30,15)
   caption('Integers increase to the right')
 elif theme=='angle':
  a=next((int(v) for v in re.findall(r'(\d+)°',point) if 0<int(v)<=180),60)
  xx,yy=cx,cy+45;rr=122;rad=math.radians(a)
  line([(xx,yy),(xx+rr,yy)],blue,6);line([(xx,yy),(xx+rr*math.cos(rad),yy-rr*math.sin(rad))],mint,6)
  d.arc((xx-60,yy-60,xx+60,yy+60),360-a,360,fill=gold,width=5)
  d.ellipse((xx-5,yy-5,xx+5,yy+5),fill=pale);caption(f'Example angle: {a}°')
 elif theme=='grid':
  pair=re.search(r'(\d+)\s*×\s*(\d+)',point)
  a,b=(int(pair.group(1)),int(pair.group(2))) if pair else (6,4)
  if not(1<=a<=10 and 1<=b<=10):a,b=6,4
  size=min(30,285/a,205/b);left=cx-a*size/2;top=cy-b*size/2-12
  for j in range(b):
   for i in range(a):d.rectangle((left+i*size,top+j*size,left+(i+1)*size-1,top+(j+1)*size-1),fill=mint,outline=ink,width=1)
  caption(f'Example: {a} × {b} = {a*b} squares')
 elif theme=='pattern':
  seq=[int(v) for v in re.findall(r'\d+',point)][:5]
  if len(seq)>=3 and all(v<100 for v in seq):
   for j,v in enumerate(seq):
    xx=x+42+j*79; box((xx-30,cy-28,xx+30,cy+28),blue);label(v,xx,cy,22,ink)
    if j<len(seq)-1:line([(xx+30,cy),(xx+47,cy)],gold,3)
   caption('Find the rule')
  else:
   for j in range(4):
    xx=x+40+j*92
    for k in range(j+1):d.ellipse((xx,cy-k*23,xx+16,cy-k*23+16),fill=mint)
   caption('Example: growing groups')
 elif theme=='bars':
  vals=[5,3,7]; labels=['Apple','Banana','Mango']; basey=y+245
  line([(x+55,y+50),(x+55,basey),(x+375,basey)],pale,3)
  for j,(t,v) in enumerate(zip(labels,vals)):
   xx=x+82+j*96;box((xx,basey-v*23,xx+55,basey),[mint,blue,gold][j],4);label(v,xx+27,basey-v*23-15,18);label(t,xx+27,basey+18,15)
  caption('Illustrative survey data')
 elif theme=='place':
  v=next((m.replace(',','') for m in re.findall(r'\d[\d,]+',point) if len(m.replace(',',''))<=5),'3507')
  names=['Ten-thousands','Thousands','Hundreds','Tens','Ones'][-len(v):]
  ww=350/len(v)
  for i,(n,dig) in enumerate(zip(names,v)):
   xx=x+30+i*ww;box((xx,cy-62,xx+ww-5,cy+55),blue);label(dig,xx+ww/2,cy-10,40,ink);label(n,xx+ww/2,cy+76,12)
  caption('Place value example')
 elif theme=='factor':
  for j,(a,b) in enumerate([(1,12),(2,6),(3,4)]):
   yy=y+65+j*70;box((x+50,yy,x+360,yy+51),[mint,blue,gold][j]);label(f'{a} × {b} = 12',cx,yy+25,26,ink)
  caption('Example: factor pairs of 12')
 elif theme=='construction':
  d.ellipse((cx-104,cy-112,cx+104,cy+96),outline=blue,width=5);d.ellipse((cx-5,cy-13,cx+5,cy-3),fill=pale)
  line([(cx,cy-8),(cx+104,cy-8)],gold,5);label('radius',cx+50,cy-32,18);caption('Compass fixes the radius')
 elif theme=='symmetry':
  d.rectangle((cx-99,cy-105,cx+99,cy+93),fill=blue,outline=pale,width=4)
  line([(cx,cy-120),(cx,cy+110)],gold,5);line([(cx-112,cy-6),(cx+112,cy-6)],gold,5)
  line([(cx-99,cy-105),(cx+99,cy+93)],gold,4);line([(cx-99,cy+93),(cx+99,cy-105)],gold,4)
  caption('Example: 4 mirror lines of a square')
 elif theme=='globe':
  d.ellipse((cx-120,cy-120,cx+120,cy+120),fill='#307ea7',outline=pale,width=3)
  for w in [70,150,240]:d.ellipse((cx-w/2,cy-120,cx+w/2,cy+120),outline=blue,width=2)
  for dy in [-65,0,65]:line([(cx-100 if dy else cx-120,cy+dy),(cx+100 if dy else cx+120,cy+dy)],gold if dy==0 else blue,4)
  caption('Earth grid (schematic)')
 elif theme=='timeline':
  line([(x+40,cy),(x+370,cy)],blue,5)
  for j,t in enumerate(['Earlier','Later','Present']):
   xx=x+65+j*140;d.ellipse((xx-10,cy-10,xx+10,cy+10),fill=gold);label(t,xx,cy+33,18)
  caption('Time order')
 elif theme=='civilisation':
  # Schematic block settlement: not a reconstruction of a particular site.
  for j in range(2):
   for i in range(3):
    xx=x+40+i*115;yy=y+40+j*105
    box((xx,yy,xx+84,yy+78),gold,4);d.rectangle((xx+22,yy+29,xx+62,yy+72),fill=ink)
  line([(x+20,y+135),(x+390,y+135)],blue,8);caption('Settlement schematic')
 elif theme=='governance':
  for j,t in enumerate(['People','Representatives','Public services']):
   yy=y+43+j*82;box((x+45,yy,x+365,yy+54),[mint,blue,gold][j]);label(t,cx,yy+27,22,ink)
   if j<2:line([(cx,yy+54),(cx,yy+80)],pale,4)
  caption('Participation and accountability')
 elif theme=='economy':
  for j,t in enumerate(['Raw material','Manufacture','Services']):
   yy=y+43+j*82;box((x+45,yy,x+365,yy+54),[mint,blue,gold][j]);label(t,cx,yy+27,22,ink)
   if j<2:line([(cx,yy+54),(cx,yy+80)],pale,4)
  caption('Example: production chain')
 elif theme in ('community','work'):
  for j,col in enumerate([mint,blue,gold]):
   xx=x+85+j*120;d.ellipse((xx-23,cy-75,xx+23,cy-29),fill=col);box((xx-32,cy-21,xx+32,cy+62),col,18)
  line([(x+65,cy+95),(x+345,cy+95)],pale,4);caption('Different roles, shared goals')
 else:
  english_picture(d,{'picture':theme})

def class3_math_art(d,s,beat):
 x,y=110,208; cx,cy=315,366
 d.rounded_rectangle((x,y,x+410,y+330),25,fill='#203b55',outline='#628aa2',width=2)
 q=s['points'][0]; a=s['points'][1]; theme=s['graphic']['picture']
 import re
 shape=next((t for t in ['rectangle','triangle','pentagon','hexagon','square','circle','cuboid','cylinder','sphere','cone','cube'] if re.search(r'\b'+t+r'\b',q.lower())),None)
 if shape and theme in ('construction','symmetry'):
  if shape=='circle' or shape=='sphere': d.ellipse((cx-80,cy-80,cx+80,cy+80),fill='#80e7ce',outline='white',width=4)
  elif shape in ('square','rectangle'): 
   w=92 if shape=='square' else 138; d.rectangle((cx-w,cy-92,cx+w,cy+92),fill='#80e7ce',outline='white',width=4)
   if theme=='symmetry':
    for line in [(cx-w,cy,cx+w,cy),(cx,cy-92,cx,cy+92),(cx-w,cy-92,cx+w,cy+92),(cx+w,cy-92,cx-w,cy+92)]:d.line(line,fill='#374d67',width=4)
  elif shape in ('triangle','pentagon','hexagon'):
   n={'triangle':3,'pentagon':5,'hexagon':6}[shape];d.polygon([(cx+98*math.cos(-math.pi/2+2*math.pi*k/n),cy+98*math.sin(-math.pi/2+2*math.pi*k/n)) for k in range(n)],fill='#80e7ce',outline='white')
  else:
   if shape in ('cube','cuboid'):
    w=100 if shape=='cuboid' else 70;d.rectangle((cx-w,cy-55,cx+w,cy+80),fill='#80e7ce',outline='white',width=3);d.polygon([(cx-w,cy-55),(cx-w+52,cy-107),(cx+w+52,cy-107),(cx+w,cy-55)],fill='#a8c9ff',outline='white');d.polygon([(cx+w,cy-55),(cx+w+52,cy-107),(cx+w+52,cy+28),(cx+w,cy+80)],fill='#5b8aa0',outline='white')
   elif shape=='cylinder':
    d.rectangle((cx-65,cy-80,cx+65,cy+70),fill='#80e7ce');d.ellipse((cx-65,cy+40,cx+65,cy+100),fill='#80e7ce',outline='white',width=3);d.ellipse((cx-65,cy-105,cx+65,cy-50),fill='#a8c9ff',outline='white',width=3)
   elif shape=='cone':
    d.polygon([(cx,cy-110),(cx-90,cy+70),(cx+90,cy+70)],fill='#80e7ce');d.ellipse((cx-90,cy+34,cx+90,cy+95),fill='#80e7ce',outline='white',width=3)
  fitcenter(d,shape.title(),cx,y+290,350,24,'white')
 elif theme=='clock' and re.fullmatch(r'\d{1,2}:\d{2}',a):
  hh,mm=map(int,a.split(':'));d.ellipse((cx-105,cy-105,cx+105,cy+105),fill='#e2edfa')
  for k in range(1,13):
   ang=k*math.pi/6;label=(cx+85*math.sin(ang),cy-85*math.cos(ang));fitcenter(d,str(k),label[0],label[1],30,17,'#152d46')
  for val,length,width in [(hh+mm/60,53,7),(mm/5,85,4)]:
   ang=val*math.pi/6;d.line((cx,cy,cx+length*math.sin(ang),cy-length*math.cos(ang)),fill='#152d46',width=width)
  fitcenter(d,a,cx,y+292,350,24,'white')
 elif theme=='place' and re.search(r'\d{2,3}',q):
  val=re.search(r'\d{2,3}',q).group(); digits=val.zfill(3)
  for j,(name,num) in enumerate(zip(['Hundreds','Tens','Ones'],digits)):
   xx=x+36+j*117;d.rounded_rectangle((xx,cy-66,xx+105,cy+55),10,fill='#a8c9ff');fitcenter(d,num,xx+52,cy-9,99,42,'#152d46');fitcenter(d,name,xx+52,cy+82,112,15,'white')
 elif theme=='pattern' and ',' in q:
  items=q.replace('?','').strip().strip(',').split(',')[:5];colors={'red':'#ef7777','blue':'#84b9ff','green':'#80e7ce','yellow':'#f5cb80'}
  for j,item in enumerate(items):
   item=item.strip();xx=x+30+j*72;d.rounded_rectangle((xx,cy-35,xx+64,cy+35),8,fill=colors.get(item,'#a8c9ff'));fitcenter(d,item,xx+32,cy,61,16,'#152d46')
  fitcenter(d,'Repeat the rule',cx,y+275,335,24,'white')
 else:
  # A matching illustrated solution card instead of a potentially misleading fixed example.
  d.rounded_rectangle((x+24,y+35,x+386,y+285),20,fill='#293e58',outline='#80e7ce',width=2)
  wrap(d,q,x+41,y+55,328,22,'white',True)
  fitcenter(d,a,cx,y+235,340,28,'#80e7ce')

def window_slide(l,s,i,beat,phase='concept'):
 # Each narration scene has two or three distinct illustrated windows.
 # Text is always the matching scene's own title and key idea.
 im=base.copy();d=ImageDraw.Draw(im)
 palette=['#80e7ce','#a8c9ff','#f5cb80']
 color=palette[beat%len(palette)]
 d.rounded_rectangle((45,40,1235,680),24,outline=color,width=2)
 d.text((75,62),'NOVA  /  CLASS '+str(l['grade'])+'  /  '+l['subject'].upper(),font=font(20,True),fill=color)
 fitcenter(d,s['title'],640,133,1100,44,'white')
 d.line((75,172,1205,172),fill='#39526d',width=2)
 pictures=s.get('pictures') or [s['graphic'].get('picture','book'),'book']
 theme=pictures[beat%len(pictures)]
 art=Image.new('RGB',(W,H),'#192d48')
 if l['subject']=='Mathematics': class3_math_art(ImageDraw.Draw(art),s,beat)
 else: thematic_art(ImageDraw.Draw(art),theme,s.get('visualExample',s['points'][0]) if phase!='answer' else s['exercise']['prompt'])
 art=art.crop((110,208,521,539))
 text=s['exercise']['answer'] if phase=='answer' else (s.get('visualExample',s['points'][0]) if beat%3==1 else s['points'][min(beat%3,len(s['points'])-1)])
 if beat%3==0:
  art=art.resize((492,396),Image.Resampling.LANCZOS);im.paste(art,(78,187))
  d.rounded_rectangle((596,222,1193,543),22,fill='#243c56',outline=color,width=2)
  d.text((625,245),'KEY IDEA',font=font(20,True),fill=color)
  wrap(d,text,625,306,535,39,'white',True)
 elif beat%3==1:
  art=art.resize((450,362),Image.Resampling.LANCZOS);im.paste(art,(730,211))
  d.rounded_rectangle((85,221,692,538),22,fill='#273d50')
  d.text((117,246),('EXAMPLE' if phase!='answer' and s.get('visualExample') else 'REMEMBER'),font=font(20,True),fill=color)
  wrap(d,text,117,304,540,39,'white',True)
 else:
  art=art.resize((348,280),Image.Resampling.LANCZOS);im.paste(art,(466,183))
  d.rounded_rectangle((130,471,1150,611),18,fill='#263e58')
  fitcenter(d,text,640,540,960,37,'white')
 d.text((75,651),f'{l["topic"]}  •  Scene {i+1}/{len(l["story"]["scenes"])}',font=font(17,False,l['topic']),fill=muted)
 d.rounded_rectangle((75,674,1205,679),2,fill='#354961')
 d.rounded_rectangle((75,674,75+1130*(i+1)/len(l["story"]["scenes"]),679),2,fill=color)
 return im

def speech(s,subject):
 # Long lessons are split at punctuation and word boundaries, retaining the exact same model, speed and gain.
 import re
 chunks=[]; cur=''
 for clause in re.split(r'(?<=[।!?])\s+',s.strip()):
  for word in clause.split():
   if len(cur)+len(word)>210 and cur:
    chunks.append(cur.strip());cur=''
   cur+=word+' '
  if len(cur)>120:
   chunks.append(cur.strip());cur=''
 if cur.strip():chunks.append(cur.strip())
 if not chunks:raise ValueError('Empty lesson narration')
 return np.concatenate([voice.generate(chunk,subject) for chunk in chunks])
def render(l):
 key=l['key']; story=l['story']; out=WORK/(key+'-'+VOICE_REVISION);out.mkdir(exist_ok=True)
 audio=[]
 for i,s in enumerate(story['scenes']):
  entry={}
  for field,t in ([('q',s['exercise']['questionHindi']),('a',s['exercise']['answerHindi'])] if 'exercise' in s else [('a',s['narration'])]):
   p=out/f'{i:02}-{field}-{sha(t.encode())[:12]}.npy'
   if p.exists():v=np.load(p,allow_pickle=False)
   else:
    v=speech(t,l['subject']);np.save(p,v)
   entry[field]=v
  audio.append(entry);print(key,'voice',i+1,flush=True)
 run=sum(len(v)/SR for a in audio for v in a.values());qcount=sum('q' in a for a in audio)
 target=l.get('targetSeconds',445)
 low,high=(600,1140) if l['subject']=='Mathematics' else (165,1140)
 pause=max(10,min(25,(max(target,low+5)-run)/max(1,qcount)))
 total=run+qcount*pause
 if not low<=total<=high:raise ValueError(f'{key}: meaningful narration + guided practice duration {total:.1f}s outside {low}–{high} seconds; revise lesson')
 wav=[];listing=[];count=0
 def add(im,a):
  nonlocal count
  # Each slide is one integral number of frames. Keep A/V aligned.
  n=max(1,math.ceil(len(a)/SR*FPS));size=n*SR//FPS;a=np.pad(a,(0,size-len(a)))
  path=out/f'slide-{count:03}.png';im.save(path);count+=1
  listing.extend([f"file '{path.resolve()}'",f'duration {n/FPS:.8f}'])
  wav.append(a)
 for i,(s,a) in enumerate(zip(story['scenes'],audio)):
  if 'q' in a:
   add(slide(l,s,i,'question'),a['q'])
   remain=pause
   while remain>0.001:
    interval=min(5,remain);add(slide(l,s,i,'question',math.ceil(remain)),np.zeros(round(interval*SR),np.float32));remain-=interval
  # Change the teaching window roughly every 14 seconds without interrupting speech.
  narration=a['a']; frames=max(1,math.ceil(len(narration)*FPS/SR))
  beats=min(8,max(1,math.ceil(len(narration)/SR/12)))
  for beat in range(beats):
   first=(frames*beat//beats)*SR//FPS
   last=min(len(narration),(frames*(beat+1)//beats)*SR//FPS)
   if last>first:
    im=window_slide(l,s,i,beat,'answer' if 'q' in a else 'concept')
    add(im,narration[first:last])
 listing.append(listing[-2]);(out/'slides.txt').write_text('\n'.join(listing)+'\n')
 y=np.concatenate(wav);y=y*min(1.,.85/max(float(np.max(np.abs(y))),1e-8))
 with wave.open(str(out/'voice.wav'),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes())
 movie=out/'film.mp4';duration=len(y)/SR
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(out/'slides.txt'),'-i',str(out/'voice.wav'),'-vf',f'fps={FPS},format=yuv420p','-c:v','libx264','-threads','2','-preset','medium','-crf','23','-maxrate','125k','-bufsize','250k','-c:a','aac','-b:a','64k','-af','highpass=f=65,lowpass=f=10500,acompressor=threshold=0.20:ratio=1.3:attack=25:release=180','-movflags','+faststart','-t',f'{duration:.6f}',str(movie)],check=True)
 probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(movie)]));dur=float(probe['format']['duration'])
 if not low<=dur<=high+1 or {s['codec_type'] for s in probe['streams']}!={'audio','video'}:raise ValueError('Bad output duration or streams')
 subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(movie),'-f','null','-'],check=True)
 data=movie.read_bytes()
 if len(data)>40*1024*1024:raise ValueError('Film exceeds 40 MiB upload budget')
 target=ROOT/'public/cinema/grade-packs'/key;target.mkdir(parents=True,exist_ok=True)
 for p in target.glob('film-*.part'):p.unlink()
 parts=[]
 for i in range(0,len(data),1572864):
  part=data[i:i+1572864];p=target/f'film-{i//1572864:02}.part';p.write_bytes(part);parts.append({'path':'/'+str(p.relative_to(ROOT/'public')),'bytes':len(part),'sha256':sha(part)})
 manifest={'revision':VOICE_REVISION,'durationSeconds':dur,'bytes':len(data),'sha256':sha(data),'parts':parts}
 print(key,'verified',dur,len(data),flush=True)
 return manifest
p=ROOT/'app/founder/starter-films.json';man=json.loads(p.read_text()) if p.exists() else {}
failures=[]
lessons_path=ROOT/'app/founder/starter-lessons.json'
existing={l['id']:l for l in json.loads(lessons_path.read_text())}
staged=WORK/'starter-lessons.json'
for lesson in json.loads((staged if staged.exists() else lessons_path).read_text()):
 if lesson['grade'] not in grades or man.get(lesson['id'],{}).get('revision')==VOICE_REVISION:continue
 try:
  man[lesson['id']]=render(lesson)
  existing[lesson['id']]=lesson
  lessons_path.write_text(json.dumps(list(existing.values()),ensure_ascii=False,indent=2)+'\n')
  p.write_text(json.dumps(man,ensure_ascii=False,indent=2)+'\n')
 except Exception as e:failures.append((lesson['grade'],str(e)));print('FAILED',failures[-1],flush=True)
print('Completed',len(man),'Failures',failures,flush=True)
if failures:sys.exit(1)

