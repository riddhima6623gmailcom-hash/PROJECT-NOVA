"""Render 103 Class 3 videos while preserving existing published records."""
import json,sys,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
REV='mithi-v2-ahana-class3-paced-v1'
def main():
 shard=int(sys.argv[1]);work=Path(sys.argv[2]);model=Path(sys.argv[3]).resolve()
 work.mkdir(parents=True,exist_ok=True)
 lessons=[]
 for sub in ('math','a','b','c'):
  lessons.extend(json.loads((ROOT/f'content/class3-prepared-{sub}.json').read_text()))
 assert len(lessons)==103 and len({l['id'] for l in lessons})==103
 failures=[]
 for idx,l in enumerate(lessons):
  if idx%14!=shard:continue
  films=json.loads((ROOT/'app/founder/starter-films.json').read_text())
  old=films.get(l['id'],{})
  if old.get('revision')==REV and (l['subject']!='Mathematics' or old.get('durationSeconds',0)>=600):
   print('Already upgraded',l['topic'],flush=True);continue
  try:
   assert l['grade']==3 and l['subject'] in ('English','Hindi','Mathematics','EVS','Computer Science','Gujarati','Art Education','Physical Education','Sanskrit') and l['key'].startswith('g03-class3-')
   scenes=l['story']['scenes']
   assert 6<=len(scenes)<=30 and len({s['title'] for s in scenes})==len(scenes)
   if l['subject']=='Mathematics':
    assert len(scenes)==30 and sum('exercise' in s for s in scenes)==12
   for s in scenes:
    assert s['graphic']['picture'] and s['points']
    texts=[s['narration']]+([s['exercise']['questionHindi'],s['exercise']['answerHindi']] if 'exercise' in s else [])
    for t in texts:
     assert any((0xa80<=ord(c)<=0xaff if l['subject']=='Gujarati' else 0x900<=ord(c)<=0x97f) for c in t) and not any(c.isascii() and c.isalpha() for c in t)
   (work/'starter-lessons.json').write_text(json.dumps([l],ensure_ascii=False))
   print('Validated',l['topic'],flush=True)
   subprocess.run([sys.executable,str(ROOT/'scripts/nova-batch-render-class3.py'),str(model),str(work),'3'],check=True)
  except Exception as err:
   failures.append({'topic':l['topic'],'error':str(err)[:300]})
   print('FAILED',l['topic'],repr(err),flush=True)
 (work/'failures.json').write_text(json.dumps(failures,ensure_ascii=False,indent=2))
 if failures:sys.exit(1)
if __name__=='__main__':main()
