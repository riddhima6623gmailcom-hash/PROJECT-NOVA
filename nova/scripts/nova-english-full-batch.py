"""Render explicitly prepared, original Class 6 English lesson scripts.
No runtime text model; each lesson is checked before CPU rendering.
Only verified outputs reach the existing founder review catalog.
"""
import json,sys,subprocess,unicodedata
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def validate(lesson,chars):
 assert lesson['grade']==6 and lesson['subject']=='English'
 assert lesson['key'].startswith('g06-auto-eng-')
 scenes=lesson['story']['scenes']
 assert len(scenes)>=10 and len({s['title'] for s in scenes})==len(scenes)
 words=0; questions=0
 for s in scenes:
  for t in [s['narration']]+([s['exercise']['questionHindi'],s['exercise']['answerHindi']] if 'exercise' in s else []):
   t=unicodedata.normalize('NFC',t)
   assert t and all(c in chars for c in t),(lesson['topic'],sorted(set(t)-chars))
  words+=len(s['narration'].split())
  if 'exercise' in s:
   questions+=1
   assert s['exercise']['answerHindi']==s['narration']
 assert 950<=words<=1350,(lesson['topic'],words)
 assert questions>=3
 assert len(set(s['narration'] for s in scenes))==len(scenes)
 return words
def main():
 shard=int(sys.argv[1]); work=Path(sys.argv[2]); voice=Path(sys.argv[3])
 work.mkdir(parents=True,exist_ok=True)
 lessons=json.loads((ROOT/'content/english-prepared-batch.json').read_text())
 cfg=json.loads((ROOT/'app/founder/indic-hindi-config.json').read_text())
 chars={x[2:] for x in cfg['vocab']['symbols'] if x.startswith('c:')}
 failures=[]
 for idx,lesson in enumerate(lessons):
  if idx%2!=shard:continue
  films=json.loads((ROOT/'app/founder/starter-films.json').read_text())
  if lesson['id'] in films:print('Already rendered',lesson['topic'],flush=True);continue
  try:
   print('Validated prepared script',lesson['topic'],validate(lesson,chars),'words',flush=True)
   (work/'starter-lessons.json').write_text(json.dumps([lesson],ensure_ascii=False))
   subprocess.run([sys.executable,str(ROOT/'scripts/nova-batch-render-english.py'),str(voice),str(work),'6'],check=True)
  except Exception as err:
   failures.append({'topic':lesson['topic'],'error':str(err)[:300]})
   print('FAILED',lesson['topic'],str(err),flush=True)
 (work/'failures.json').write_text(json.dumps(failures,ensure_ascii=False,indent=2))
 if failures:sys.exit(1)
if __name__=='__main__':main()
