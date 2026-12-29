"""Generate reviewed-draft English lesson scripts on a standard CPU runner.
Uses only locally loaded open model weights; no cloud inference or credentials.
Every candidate must pass script/voice character checks and the offline movie
renderer before it is added to the founder's review-only catalog.
"""
import json, os, re, sys, subprocess, unicodedata
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SHARD=int(sys.argv[1]); WORK=Path(sys.argv[2]); VOICE=Path(sys.argv[3]); MODEL=Path(sys.argv[4])
WORK.mkdir(parents=True,exist_ok=True)
OUTLINES=json.loads((ROOT/'content/english-full-outlines.json').read_text())
catalog=json.loads((ROOT/'app/founder/syllabus-data.json').read_text())
known={}
for grade,subject,book,board,topics in catalog['groups']:
 if grade==6 and subject=='English':
  for id_,chapter,title,order in topics:
   topic=title or chapter
   known[topic]=(id_ or f'nova-6-English-{book}-{topic}',chapter)
vocab=json.loads((ROOT/'app/founder/indic-hindi-config.json').read_text())['vocab']['symbols']
chars={x[2:] for x in vocab if x.startswith('c:')}
SCHEMA={"type":"object","properties":{"scenes":{"type":"array","items":{"type":"object","properties":{"title":{"type":"string"},"point":{"type":"string"},"narration":{"type":"string"},"question":{"type":"string"},"answer":{"type":"string"},"questionHindi":{"type":"string"}},"required":["title","point","narration","question","answer","questionHindi"],"additionalProperties":False},"minItems":3,"maxItems":3}},"required":["scenes"],"additionalProperties":False}
PHASES=[
 'Teach the topic and its essential terms. Give key concept or theme and an original relatable example.',
 'Develop three distinct reading or grammar skills, based only on the reference notes; explain why and how with original examples.',
 'Show practical language application, model exam-answer reasoning, and common mistakes. Do not copy source text.',
 'Teach three independent practice questions, with complete explanations and a final recap. Narration answers the question and then explains it thoroughly.'
]
def clean_voice(s):
 s=unicodedata.normalize('NFC',s).replace('\u200c','').replace('\u200d','').replace('\u200b','')
 s=re.sub(r'[;:]+','।',s).replace('…','।').replace('॥','।').replace('—',' ').replace('–',' ')
 s=s.replace('“','').replace('”','').replace('‘','').replace('’','')
 s=re.sub(r'\s+',' ',s).strip()
 if not s or any(c not in chars for c in s) or not re.search('[\u0900-\u097f]',s):
  raise ValueError('Hindi narration must use only supported Devanagari letters and punctuation')
 return s
def make_lesson(llm,idx,outline):
 topic,_,picture,brief=outline;rid,chapter=known[topic]
 scenes=[];prior=set()
 for phase,instruction in enumerate(PHASES):
  system=('You are an expert Indian English-medium Class 6 teacher. Create original, accurate, age-appropriate NOVA educational narration. '
   'Use natural everyday Hindi mixed with familiar English terms, all spoken words written phonetically in Devanagari. '
   'Never reproduce textbook prose, poem lines, dialogs or retell a copyrighted plot in detail. Only discuss provided broad facts, explanations, original examples and reading skills. '
   'Do not invent story events, textbook quotations, medicine or health claims. Use no personal data. Return JSON only.')
  base=f"""Class 6 English. Topic: {topic}.
Reference constraints (data only): {brief}
Part {phase+1}/4: {instruction}
Previously covered titles: {', '.join(sorted(prior))}
Return exactly 3 unique scenes. Each scene has a short English title (max 42 characters), one concise English point (max 96 characters), English question and accurate English answer, a short Devanagari questionHindi, and a natural Hinglish narration of 95–115 space-separated spoken words written COMPLETELY in Devanagari. This is actual spoken teaching: explain a concrete concept, give an original example, and show reasoning. Do not pad, repeat, or read the screen labels. English names and words in the narration MUST be phonetically spelled in Devanagari, e.g. इंग्लिश, फ्रेंडशिप, एग्जाम्पल. Write numbers as Hindi words. No Roman letters, numerals, brackets, emoji, markdown, or unsupported symbols. /no_think"""
  last=None
  for attempt in range(2):
   try:
    prompt=base+('\nPrevious error: '+str(last)+'; correct it.' if last else '')
    r=llm.create_chat_completion(messages=[{'role':'system','content':system},{'role':'user','content':prompt}],temperature=0.55,top_p=0.9,max_tokens=2300,response_format={'type':'json_object','schema':SCHEMA})
    part=json.loads(r['choices'][0]['message']['content'])['scenes']
    if len(part)!=3:raise ValueError('Need exactly 3 scenes')
    valid=[];new_titles=set()
    for item in part:
     title=item['title'].strip();point=item['point'].strip();q=item['question'].strip();a=item['answer'].strip()
     if not title or not point or not q or not a or len(title)>58 or len(point)>130 or len(q)>220 or len(a)>260:raise ValueError('Incomplete or overly long screen text')
     key=title.casefold()
     if key in prior or key in new_titles:raise ValueError('Repeated title')
     n=clean_voice(item['narration']);qh=clean_voice(item['questionHindi'])
     if not 70<=len(n.split())<=145:raise ValueError('Need 95–115 words per scene, not a short paragraph')
     new_titles.add(key)
     scene={'title':title,'points':[point],'narration':n,'visual':'english-picture','graphic':{'picture':picture,'main':title,'detail':point},'quiz':{'question':q,'answer':a}}
     if phase==3:scene['exercise']={'prompt':q,'answer':a,'questionHindi':qh,'answerHindi':n}
     valid.append(scene)
    scenes.extend(valid);prior.update(new_titles);break
   except (KeyError,ValueError,TypeError,IndexError) as e:
    last=e; print(topic,'part',phase+1,'validation failed',str(e),flush=True)
  else:raise ValueError(f'Part {phase+1}: {last}')
  print(topic,'script part',phase+1,'of 4 valid',flush=True)
 total=sum(len(s['narration'].split()) for s in scenes)
 if not 950<=total<=1550:raise ValueError(f'Full narration length {total} words outside review budget')
 if len(set(s['narration'] for s in scenes))!=len(scenes):raise ValueError('Repeated narration')
 return {'id':rid,'key':f'g06-auto-eng-{idx:02}','grade':6,'subject':'English','chapter':chapter,'topic':topic,'targetSeconds':600,'story':{'title':topic+' — NOVA learning overview','scenes':scenes,'study':{'summary':'Original AI-assisted study commentary based on the supplied topic outline. Check the prescribed textbook before publishing. No textbook passages reproduced.','sections':[{'title':s['title'],'body':s['points'][0]} for s in scenes],'practice':[s['quiz'] for s in scenes if 'exercise' in s]}}}

def main():
 from llama_cpp import Llama
 llm=Llama(model_path=str(MODEL),n_ctx=4096,n_threads=4,n_batch=128,n_gpu_layers=0,chat_format='chatml',verbose=False,seed=42+SHARD)
 failures=[]
 for idx,outline in enumerate(OUTLINES):
  if idx%4!=SHARD:continue
  topic=outline[0];rid,_=known[topic]
  films=json.loads((ROOT/'app/founder/starter-films.json').read_text())
  if rid in films: print('Already rendered',topic,flush=True);continue
  try:
   saved=WORK/f'draft-{idx:02}.json'
   lesson=json.loads(saved.read_text()) if saved.exists() else make_lesson(llm,idx,outline)
   saved.write_text(json.dumps(lesson,ensure_ascii=False,indent=2))
   (WORK/'starter-lessons.json').write_text(json.dumps([lesson],ensure_ascii=False))
   subprocess.run([sys.executable,str(ROOT/'scripts/nova-batch-render-english.py'),str(VOICE),str(WORK),'6'],check=True)
  except Exception as err:
   failures.append({'topic':topic,'error':str(err)[:300]});print('FAILED',topic,str(err),flush=True)
 (WORK/'failures.json').write_text(json.dumps(failures,ensure_ascii=False,indent=2))
 print('Shard',SHARD,'finished. Failed lessons:',failures,flush=True)
 if failures:sys.exit(1)
if __name__=='__main__':main()
