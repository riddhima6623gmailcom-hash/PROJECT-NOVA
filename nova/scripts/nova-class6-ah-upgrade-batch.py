"""Upgrade exactly 58 Class 6 videos while preserving existing published records."""
import json,sys,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
REV='mithi-v2-ahana-class6-expanded-v2'
def main():
 shard=int(sys.argv[1]);work=Path(sys.argv[2]);model=Path(sys.argv[3]).resolve()
 work.mkdir(parents=True,exist_ok=True)
 lessons=[]
 for sub in ('math','eng','sci'):
  lessons.extend(json.loads((ROOT/f'content/class6-ah-upgrade-{sub}.json').read_text()))
 assert len(lessons)==58 and len({l['id'] for l in lessons})==58
 failures=[]
 for idx,l in enumerate(lessons):
  if idx%12!=shard:continue
  films=json.loads((ROOT/'app/founder/starter-films.json').read_text())
  old=films.get(l['id'],{})
  if old.get('revision')==REV and (l['subject']!='Mathematics' or old.get('durationSeconds',0)>=600):
   print('Already upgraded',l['topic'],flush=True);continue
  try:
   assert l['grade']==6 and l['subject'] in ('Mathematics','English','Science') and l['key'].startswith('g06-ah-v2-')
   scenes=l['story']['scenes']
   assert 6<=len(scenes)<=30 and len({s['title'] for s in scenes})==len(scenes)
   if l['subject']=='Mathematics':
    assert len(scenes)==30 and sum('exercise' in s for s in scenes)==12
   for s in scenes:
    assert s['graphic']['picture'] and s['points']
    texts=[s['narration']]+([s['exercise']['questionHindi'],s['exercise']['answerHindi']] if 'exercise' in s else [])
    for t in texts:
     assert any(0x900<=ord(c)<=0x97f for c in t) and not any(c.isascii() and c.isalpha() for c in t)
   (work/'starter-lessons.json').write_text(json.dumps([l],ensure_ascii=False))
   print('Validated',l['topic'],flush=True)
   subprocess.run([sys.executable,str(ROOT/'scripts/nova-batch-render-ah-upgrade.py'),str(model),str(work),'6'],check=True)
  except Exception as err:
   failures.append({'topic':l['topic'],'error':str(err)[:300]})
   print('FAILED',l['topic'],repr(err),flush=True)
 (work/'failures.json').write_text(json.dumps(failures,ensure_ascii=False,indent=2))
 if failures:sys.exit(1)
if __name__=='__main__':main()
