"""Verify native language scripts and render only missing prepared lessons."""
import json,sys,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def main():
 shard=int(sys.argv[1]);work=Path(sys.argv[2]);model=Path(sys.argv[3]).resolve()
 work.mkdir(parents=True,exist_ok=True)
 lessons=json.loads((ROOT/'content/class6-remaining-core.json').read_text())
 assert len(lessons)==89 and len({l['id'] for l in lessons})==89
 failures=[]
 for idx,l in enumerate(lessons):
  if idx%10!=shard:continue
  films=json.loads((ROOT/'app/founder/starter-films.json').read_text())
  if l['id'] in films:print('Already rendered',l['topic'],flush=True);continue
  try:
   assert l['grade']==6 and l['subject'] in ('Hindi','Gujarati','Sanskrit','Science','Computer Science','Art Education','Physical Education','Vocational Education','Social Science') and l['key'].startswith('g06-auto-rem-')
   scenes=l['story']['scenes']
   assert len(scenes)==12 and len({s['title'] for s in scenes})==12
   assert len([s for s in scenes if 'exercise' in s])==6
   for s in scenes:
    t=s['narration']
    lo,hi=(0xa80,0xaff) if l['subject']=='Gujarati' else (0x900,0x97f)
    assert any(lo<=ord(c)<=hi for c in t)
    assert not any(c.isascii() and c.isalpha() for c in t)
   (work/'starter-lessons.json').write_text(json.dumps([l],ensure_ascii=False))
   print('Validated',l['topic'],flush=True)
   subprocess.run([sys.executable,str(ROOT/'scripts/nova-batch-render-class6-remaining.py'),str(model),str(work),'6'],check=True)
  except Exception as err:
   failures.append({'topic':l['topic'],'error':str(err)[:300]})
   print('FAILED',l['topic'],err,flush=True)
 (work/'failures.json').write_text(json.dumps(failures,ensure_ascii=False,indent=2))
 if failures:sys.exit(1)
if __name__=='__main__':main()
