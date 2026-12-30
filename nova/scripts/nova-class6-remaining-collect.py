"""Merge trusted, hash-verified offline shard outputs into the founder catalog.
Large media stays on immutable public GitHub asset commits, not Vercel source.
No video is published to the student database.
"""
import hashlib,json,os,subprocess,sys
from pathlib import Path
from urllib.parse import quote
ROOT=Path(__file__).resolve().parents[1]
REPO=os.environ['GITHUB_REPOSITORY']
RUN=sys.argv[1]
def show(ref,path):return subprocess.check_output(['git','show',ref+':'+path])
def hash_(data):return hashlib.sha256(data).hexdigest()
fp=ROOT/'app/founder/starter-films.json';lp=ROOT/'app/founder/starter-lessons.json'
films=json.loads(fp.read_text());lessons={x['id']:x for x in json.loads(lp.read_text())}
prepared=json.loads((ROOT/'content/class6-remaining-core.json').read_text())
expected={x['id']:(x['key'],x['topic']) for x in prepared}
for shard in range(10):
 ref='refs/remotes/origin/nova-class6-rem-assets-'+RUN+'-'+str(shard)
 try: commit=subprocess.check_output(['git','rev-parse','--verify',ref],text=True,stderr=subprocess.DEVNULL).strip()
 except subprocess.CalledProcessError: print('No verified outputs in shard',shard);continue
 manifest=json.loads(show(commit,'nova/app/founder/starter-films.json'))
 stories={x['id']:x for x in json.loads(show(commit,'nova/app/founder/starter-lessons.json'))}
 for id_,entry in manifest.items():
  l=stories.get(id_)
  if id_ in films or not l or l['grade']!=6 or l['subject'] not in ('Hindi','Gujarati','Sanskrit','Science','Computer Science','Art Education','Physical Education','Vocational Education','Social Science') or expected.get(id_)!=(l['key'],l['topic']):continue
  pfx='/cinema/grade-packs/'+l['key']+'/'
  if not l['key'].startswith('g06-auto-rem-'):continue
  assert 165<=entry['durationSeconds']<=661
  whole=bytearray();parts=[]
  for part in entry['parts']:
   path=part['path'];assert path.startswith(pfx) and '..' not in path and path.endswith('.part')
   rel='nova/public'+path
   data=show(commit,rel)
   assert len(data)==part['bytes'] and hash_(data)==part['sha256']
   whole.extend(data)
   parts.append({**part,'path':f'https://raw.githubusercontent.com/{REPO}/{commit}/{quote(rel)}'})
  assert len(whole)==entry['bytes'] and hash_(whole)==entry['sha256']
  films[id_]={**entry,'parts':parts};lessons[id_]=l
  print('Collected',l['topic'],entry['durationSeconds'],len(whole),flush=True)
fp.write_text(json.dumps(films,ensure_ascii=False,indent=2)+'\n')
lp.write_text(json.dumps(list(lessons.values()),ensure_ascii=False,indent=2)+'\n')
