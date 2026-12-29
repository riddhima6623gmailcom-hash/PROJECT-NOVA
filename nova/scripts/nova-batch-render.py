"""NOVA offline lesson production: native Hindi speech, original diagrams and guided practice.
No cloud API. Every successful film is decoded, duration checked and hashed before release.
"""
import json, sys, subprocess, pathlib, math, wave, hashlib, tempfile, importlib.util, textwrap, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
MODEL=Path(sys.argv[1]); WORK=Path(sys.argv[2]); WORK.mkdir(parents=True,exist_ok=True)
grades=set(map(int,sys.argv[3].split(','))) if len(sys.argv)>3 else set(range(1,13))
spec=importlib.util.spec_from_file_location('voice',ROOT/'scripts/nova-batch-voice.py')
voice=importlib.util.module_from_spec(spec);spec.loader.exec_module(voice)
SR=24000; FPS=15; W,H=1280,720
VOICE_REVISION='hinglish-female-v3'
accent='#6ff2cb'; muted='#b6cce5'; yellow='#ffd580'
def sha(b):return hashlib.sha256(b).hexdigest()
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
def graphic(d,kind,g):
 x,y=640,365
 try:
  if kind=='ten':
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
 d.text((75,105),s['title'],font=font(44,True),fill='white')
 d.line((75,171,1205,171),fill='#39526d',width=2)
 if phase=='question':
  center(d,(640,220),'YOUR TURN',23,yellow,True)
  wrap(d,s['exercise']['prompt'],145,295,1000,46,'white',True)
  if sec is not None:
   d.rounded_rectangle((490,509,790,565),16,fill='#29516a');center(d,(640,537),f'Think: {sec} s',30,accent,True)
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
def speech(s):
 # Normalize legacy punctuation; only supported Devanagari reaches the voice model.
 s=s.replace('।','।').replace('–',' ').replace('—',' ').replace(';','।').replace('’','').replace('“','').replace('”','')
 return voice.generate(s,'female')
def render(l):
 key=l['key']; story=l['story']; out=WORK/(key+'-'+VOICE_REVISION);out.mkdir(exist_ok=True)
 audio=[]
 for i,s in enumerate(story['scenes']):
  entry={}
  for field,t in ([('q',s['exercise']['questionHindi']),('a',s['exercise']['answerHindi'])] if 'exercise' in s else [('a',s['narration'])]):
   p=out/f'{i:02}-{field}-{sha(t.encode())[:12]}.npy'
   if p.exists():v=np.load(p,allow_pickle=False)
   else:
    v=speech(t);np.save(p,v)
   entry[field]=v
  audio.append(entry);print(key,'voice',i+1,flush=True)
 run=sum(len(v)/SR for a in audio for v in a.values());qcount=sum('q' in a for a in audio)
 target=l.get('targetSeconds',445)
 low,high=(510,720) if target==600 else (420,479)
 pause=max(6,min(25,(target-run)/max(1,qcount)))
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
  add(slide(l,s,i,'answer' if 'q' in a else 'concept'),a['a'])
 listing.append(listing[-2]);(out/'slides.txt').write_text('\n'.join(listing)+'\n')
 y=np.concatenate(wav);y=y*min(1.,.85/max(float(np.max(np.abs(y))),1e-8))
 with wave.open(str(out/'voice.wav'),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes())
 movie=out/'film.mp4';duration=len(y)/SR
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(out/'slides.txt'),'-i',str(out/'voice.wav'),'-vf',f'fps={FPS},format=yuv420p','-c:v','libx264','-threads','2','-preset','medium','-crf','23','-maxrate','125k','-bufsize','250k','-c:a','aac','-b:a','64k','-af','highpass=f=65,lowpass=f=10500,acompressor=threshold=0.125:ratio=2:attack=15:release=150','-movflags','+faststart','-t',f'{duration:.6f}',str(movie)],check=True)
 probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(movie)]));dur=float(probe['format']['duration'])
 if not low<=dur<=high+1 or {s['codec_type'] for s in probe['streams']}!={'audio','video'}:raise ValueError('Bad output duration or streams')
 subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(movie),'-f','null','-'],check=True)
 data=movie.read_bytes()
 if len(data)>10*1024*1024:raise ValueError('Film exceeds 10 MiB budget')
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

