"""Render the original NOVA astronomy documentary using the approved offline Hindi WAVs.
Usage: python scripts/build-beyond-earth-full.py AUDIO_DIR OUTPUT_MP4
Requires Pillow and FFmpeg. This makes an educational illustration, not a scale simulation.
"""
import json,sys,subprocess,math,pathlib,concurrent.futures
from PIL import Image,ImageDraw,ImageFont,ImageEnhance
root=pathlib.Path(__file__).resolve().parents[1]
audio=pathlib.Path(sys.argv[1]).resolve();output=pathlib.Path(sys.argv[2]).resolve()
temp=audio/'full-render';temp.mkdir(exist_ok=True)
story=json.loads((root/'app/founder/full-beyond-earth.json').read_text())
atlas=Image.open(root/'public/cinema/beyond-earth-atlas.webp').convert('RGB')
W,H=1280,720;FPS=12
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def txt(d,text,x,y,size,color='white',anchor=None,weight=False):
 f=ImageFont.truetype(bold if weight else font,size);d.text((x,y),text,font=f,fill=color,anchor=anchor,stroke_width=0)
def wrap(d,text,x,y,width,size,color='white',weight=False):
 f=ImageFont.truetype(bold if weight else font,size);line='';j=0
 for word in text.split():
  cand=(line+' '+word).strip()
  if line and f.getlength(cand)>width:txt(d,line,x,y+j*(size+8),size,color,weight=weight);line=word;j+=1
  else:line=cand
 if line:txt(d,line,x,y+j*(size+8),size,color,weight=weight)
def circle(d,x,y,r,color):d.ellipse((x-r,y-r,x+r,y+r),fill=color)
def rounded(d,rect,fill,r=16):d.rounded_rectangle(rect,radius=r,fill=fill)
def sphere(d,x,y,r,color):
 circle(d,x,y,r,color);d.ellipse((x-r*.64,y-r*.64,x-r*.05,y-r*.05),fill='#ffffff35') # artist's schematic
planets=[('Mercury','#9b9fa9',12),('Venus','#d5a974',18),('Earth','#328bd5',19),('Mars','#cc7257',15),('Jupiter','#d8aa7b',36),('Saturn','#dfc185',30),('Uranus','#88d1dc',25),('Neptune','#667dd5',24)]
def diagram(d,kind):
 rounded(d,(60,330,1220,565),'#071324e8',22)
 if kind in ['planets','rocky','giants']:
  subset=planets if kind=='planets' else planets[:4] if kind=='rocky' else planets[4:]
  label={'planets':'ORDER FROM THE SUN','rocky':'THE FOUR INNER PLANETS','giants':'THE FOUR OUTER PLANETS'}[kind]
  txt(d,label+'  •  SCHEMATIC, NOT TO SCALE',82,355,20,'#a1e9e6',weight=True)
  if kind=='planets':circle(d,113,448,45,'#f6c05b');txt(d,'Sun',113,529,18,anchor='mm',weight=True)
  for j,(name,color,r) in enumerate(subset):
   x=(229+j*134) if kind=='planets' else (201+j*285);rr=r*(1 if kind=='planets' else 1.42);sphere(d,x,454,rr,color)
   if name=='Saturn':d.ellipse((x-rr*1.53,454-rr*.35,x+rr*1.53,454+rr*.35),outline='#e5d9a3',width=4)
   txt(d,name,x,529,18,anchor='mm',weight=True)
 elif kind=='moon':
  txt(d,'LUNAR PHASES  •  VIEW FROM EARTH',82,355,20,'#a1e9e6',weight=True)
  names=['New','Waxing crescent','First quarter','Waxing gibbous','Full','Waning gibbous','Last quarter','Waning crescent']
  for j,name in enumerate(names):
   x=127+j*146;y=455;r=28
   circle(d,x,y,r,'#35445a')
   if j==4:circle(d,x,y,r,'#f9f3d7')
   elif j!=0:
    # Render a disk with a curved terminator. Phase orientation is schematic.
    phase=Image.new('RGBA',(2*r+1,2*r+1));px=phase.load();a=j*math.pi/4
    for yy in range(-r,r+1):
     for xx in range(-r,r+1):
      z2=r*r-xx*xx-yy*yy
      if z2>=0:
       z=math.sqrt(z2);lit=math.sin(a)*xx-math.cos(a)*z>0;px[xx+r,yy+r]=(249,243,215,255) if lit else (53,68,90,255)
    # alpha respects the circular outline
    d.bitmap((x-r,y-r),phase.getchannel('A'),fill='#35445a')
    for yy in range(2*r+1):
     for xx in range(2*r+1):
      if px[xx,yy][3] and px[xx,yy][0]==249:d.point((x-r+xx,y-r+yy),fill='#f9f3d7')
   txt(d,name,x,529,14,'#edf6fc',anchor='mm')
 elif kind=='earth':
  txt(d,'ROTATION  •  DAY AND NIGHT',82,355,20,'#a1e9e6',weight=True)
  circle(d,238,460,65,'#fec968');txt(d,'Sun',238,540,18,anchor='mm')
  for k in [-24,0,24]:d.line((325,460+k,535,460+k),fill='#ffd17a',width=3)
  circle(d,640,460,72,'#243c70');d.pieslice((568,388,712,532),90,270,fill='#64c9dd');d.line((640,380,640,539),fill='white',width=2)
  txt(d,'Day',600,461,18,anchor='mm');txt(d,'Night',676,461,18,anchor='mm')
  txt(d,'Earth rotates',835,450,28,'#ffffff',weight=True);txt(d,'about once every 24 hours',835,496,19,'#a1e9e6')
 elif kind=='comet':
  txt(d,'COMET  •  TAIL GENERALLY POINTS AWAY FROM THE SUN',82,355,20,'#a1e9e6',weight=True)
  circle(d,228,460,56,'#eab46d');txt(d,'Sun',228,537,18,anchor='mm');d.polygon([(640,440),(1110,394),(1110,517),(640,477)],fill='#69bacc6e');circle(d,635,460,27,'#d8d4b7');txt(d,'Comet nucleus',635,537,18,anchor='mm');txt(d,'Gas and dust',927,456,23,anchor='mm')
 elif kind=='galaxy':
  txt(d,'MILKY WAY  •  ARTISTIC SCHEMATIC',82,355,20,'#a1e9e6',weight=True)
  for arm in range(3):
   for j in range(95):
    a=arm*2*math.pi/3+j*.074;rr=j*1.7;x=640+rr*math.cos(a);y=466+rr*.47*math.sin(a);circle(d,x,y,2,'#daebff')
  circle(d,640,466,12,'#f4cf82');txt(d,'Billions of stars in a galaxy',82,469,24,'#fff',weight=True)
 else:raise ValueError(kind)
def run(args):
 q=subprocess.run(args,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
 if q.returncode:raise RuntimeError(q.stderr[-2000:])
 return q.stdout.strip()
def duration(file):return float(run(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nk=1:nw=1',str(file)]))
tiles={'roof':0,'sun':2,'earth':1,'planets':2,'rocky':2,'giants':2,'moon':3,'comet':0,'stars':0,'galaxy':0,'quiz':1}
def scene(item):
 i,s=item;kind=s['visual'].split(':')[1];tile=tiles[kind];aw,ah=atlas.size
 bg=atlas.crop((tile%2*aw//2,tile//2*ah//2,(tile%2+1)*aw//2,(tile//2+1)*ah//2)).resize((1600,900),Image.Resampling.LANCZOS);bg.save(temp/f'bg{i}.jpg',quality=90)
 overlay=Image.new('RGBA',(W,H));d=ImageDraw.Draw(overlay,'RGBA')
 for y in range(H):
  a=int(205*(1-y/260)) if y<260 else int(225*(y-410)/310) if y>410 else 0
  if a>0:d.line((0,y,W,y),fill=(5,12,28,a))
 txt(d,'NOVA  /  SPACE EXPLORERS  /  CLASS 6',47,28,20,'#b3f5e9',weight=True)
 txt(d,f'MISSION {i+1:02d} / {len(story["scenes"]):02d}',1233,36,18,'#d2f0fa',anchor='rm',weight=True)
 wrap(d,s['title'],48,74,1185,41,weight=True)
 if kind in ['planets','rocky','giants','moon','comet','earth','galaxy']:diagram(d,kind)
 if tile==2:txt(d,'ARTIST’S IMPRESSION',1230,142,15,'#e5ecf6',anchor='rm')
 rounded(d,(40,580,1240,680),'#071222e9');d.rectangle((60,603,66,656),fill='#77e7c2');d.rectangle((40,692,1240,697),fill='#ffffff40');d.rectangle((40,692,40+int(1200*(i+1)/len(story["scenes"])),697),fill='#77e7c2')
 overlay.save(temp/f'overlay{i}.png')
 wav=audio/f'scene-{i:02}.wav';seconds=duration(wav);frames=math.ceil(seconds*FPS)
 # Every shot has a slow camera push, with timed, specific concept captions.
 filters=[f"[0:v]zoompan=z='1.02+0.08*on/{frames}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={frames}:s=1280x720:fps={FPS}[bg]","[bg][1:v]overlay=0:0:format=auto[v0]"]
 prev='v0'
 for j,point in enumerate(s['points']):
  # Caption wraps deliberately at 1060 px using Pillow's measured font.
  path=temp/f'cap{i}-{j}.txt';f=ImageFont.truetype(bold,29);words=[];line=''
  for word in point.split():
   candidate=(line+' '+word).strip()
   if line and f.getlength(candidate)>1110:words.append(line);line=word
   else:line=candidate
  if line:words.append(line)
  path.write_text('\n'.join(words));end=seconds*(j+1)/len(s['points']);start=seconds*j/len(s['points'])
  dest=f'v{j+1}';filters.append(f"[{prev}]drawtext=fontfile={bold}:textfile={path}:fontsize=29:fontcolor=white:x=84:y=608:enable='gte(t,{start:.6f})*lt(t,{end:.6f})'[{dest}]");prev=dest
 filters.append(f'[{prev}]format=yuv420p[v]')
 dest=temp/f'{i:02}.mp4'
 run(['ffmpeg','-v','error','-y','-threads','1','-filter_complex_threads','1','-i',str(temp/f'bg{i}.jpg'),'-i',str(temp/f'overlay{i}.png'),'-i',str(wav),'-filter_complex',';'.join(filters),'-map','[v]','-map','2:a','-t',str(seconds),'-c:v','libx264','-preset','veryfast','-crf','25','-maxrate','220k','-bufsize','600k','-threads','1','-c:a','aac','-b:a','64k','-af','alimiter=limit=0.92','-movflags','+faststart',str(dest)])
 print('Scene',i+1,'ready',round(seconds,1),flush=True);return dest
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:shots=list(pool.map(scene,enumerate(story['scenes'])))
concat=temp/'concat.txt';concat.write_text('\n'.join("file '"+str(p)+"'" for p in shots))
run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(concat),'-c','copy','-movflags','+faststart',str(output)])
print('FULL FILM',duration(output),output.stat().st_size,flush=True)
