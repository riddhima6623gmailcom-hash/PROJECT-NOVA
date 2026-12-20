import type {Row} from '../founder/bulk-engine';
import type {SessionLesson} from '../live-classroom/studio-engine';
import {knowledgeTopics} from '../live-classroom/school-knowledge.ts';
export type QuizQuestion={id:string;rowId:string;topic:string;grade:number;subject:string;prompt:string;kind:'choice'|'recall';options?:string[];answer:string;explanation:string};
const clean=(s:string)=>s.trim().replace(/\s+/g,' ');
const normal=(s:string)=>clean(s).normalize('NFKC').toLowerCase().replace(/[.।?!]+$/u,'');
function seedRand(seed:number){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export function shuffled<T>(list:readonly T[],random:()=>number):T[]{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function item(row:Row,key:string,prompt:string,answer:string,explanation=answer,options?:string[]):QuizQuestion|undefined{
 prompt=clean(prompt);answer=clean(answer);explanation=clean(explanation);
 if(!prompt||!answer||prompt.length>1500||answer.length>2200)return;
 const choices=options?.map(clean);
 if(choices&&(!(choices.length>=2&&choices.length<=6)||new Set(choices.map(normal)).size!==choices.length||!choices.includes(answer)))return;
 return {id:row.id+'::'+key,rowId:row.id,topic:row.topic,grade:row.grade,subject:row.subject,prompt,kind:choices?'choice':'recall',options:choices,answer,explanation:explanation||answer};
}
const mc=(r:Row,id:string,q:string,a:string,w:string[],e:string)=>item(r,id,q,a,e,[a,...w]);
/** Teacher-authored checks retain their verified answers. Open-ended items
 * remain transparent recall self-checks, not AI-graded essays. */
export function questionsFromLesson(row:Row,lesson:SessionLesson):QuizQuestion[]{
 const out:QuizQuestion[]=[];const seen=new Set<string>();const add=(q:QuizQuestion|undefined)=>{if(q&&!seen.has(normal(q.prompt))){seen.add(normal(q.prompt));out.push(q);}};
 for(const [i,s] of lesson.steps.entries()){const c=s.check;if(!c)continue;const correct=c.options&&Number.isInteger(c.correct)&&c.correct!>=0&&c.correct!<c.options.length?c.options[c.correct!]:undefined;if(correct!==undefined)add(item(row,'check-'+i,c.question,correct,c.feedback?.[c.correct!]||c.answer,c.options));else add(item(row,'check-'+i,c.question,c.answer));}
 for(const [i,p] of lesson.notes.practice.entries())add(item(row,'practice-'+i,p.question,p.answer));
 const headings=new Set(lesson.notes.sections.map(s=>normal(s.title)));
 for(const c of knowledgeTopics.filter(c=>headings.has(normal(c.name)))){
  const raw=c.definition,index=raw.toLowerCase().indexOf(c.name.toLowerCase());
  if(index<0||index>4||!/^\W*$/.test(raw.slice(0,index).replace(/^(?:a|an|the) /i,''))||/\p{L}/u.test(raw.charAt(index+c.name.length)))continue;
  const hidden=raw.slice(0,index)+'_____'+raw.slice(index+c.name.length);
  if(normal(hidden).includes(normal(c.name)))continue;
  const alternatives=knowledgeTopics.filter(v=>v.subject===c.subject&&v.id!==c.id&&normal(v.name)!==normal(c.name)&&!c.aliases.some(a=>normal(a)===normal(v.name))).map(v=>v.name);
  const wrong=shuffled([...new Set(alternatives)],seedRand(c.id.split('').reduce((a,b)=>a+b.charCodeAt(0),0))).slice(0,3);
  if(wrong.length===3)add(mc(row,'concept-'+c.id,'Complete the definition: '+hidden,c.name,wrong,c.definition+' '+c.example));
 }
 return out;
}
/** Numerical questions are restricted to matching chapter titles and use exact
 * arithmetic. No fabricated generic questions for an unknown textbook. */
export function mathQuestions(row:Row):QuizQuestion[]{
 if(row.subject!=='Mathematics')return [];
 const name=row.topic.toLowerCase(),out:QuizQuestion[]=[];const add=(q:QuizQuestion|undefined)=>{if(q)out.push(q);};
 if(/pattern.*mathematics|number patterns|patterns in numbers|number sequence/.test(name)){
  for(let i=0;i<8;i++){const a=i+2,d=i%5+2,nums=Array.from({length:4},(_,j)=>a+j*d),correct=a+4*d;add(mc(row,'pattern-'+i,'Find the next term: '+nums.join(', ')+', ?',String(correct),[String(correct-1),String(correct+d),String(correct+1)],'हर term में '+d+' add हो रहा है। '+nums[3]+' + '+d+' = '+correct+'.'));}
  add(mc(row,'pattern-square','1, 4, 9, 16, ?','25',['20','24','32'],'ये square numbers हैं: 1², 2², 3², 4², 5² = 25.'));
  add(mc(row,'pattern-double','2, 4, 8, 16, ?','32',['20','24','30'],'हर number पिछले number का double है। 16 × 2 = 32.'));
 }
 if(/fractions.*part 1|fractions.*equal parts|^fractions$/.test(name)){
  for(let i=0;i<8;i++){const d=i+4,n=Math.floor(d/2);add(mc(row,'frac-'+i,'A whole has '+d+' equal parts. You select '+n+'. Which fraction represents those parts?',n+'/'+d,[d+'/'+n,(n+1)+'/'+d,n+'/'+(d+1)],'Numerator selected parts बताता है: '+n+'। Denominator total equal parts बताता है: '+d+'।'));}
  add(mc(row,'frac-unit','Which fraction is a unit fraction?','1/7',['2/7','7/1','3/7'],'Unit fraction का numerator 1 होता है।'));
  add(mc(row,'frac-proper','Which is a proper fraction?','3/7',['7/3','7/7','9/7'],'Proper fraction में positive numerator denominator से छोटा होता है।'));
 }
 if(/fractions.*equivalent/.test(name))for(let i=0;i<10;i++){const n=i+1,d=i+3,k=i%3+2;add(mc(row,'eq-'+i,'Which fraction is equivalent to '+n+'/'+d+'?',(n*k)+'/'+(d*k),[(n*k+1)+'/'+(d*k),(n*k)+'/'+(d*k+1),d+'/'+n],'Numerator और denominator को एक ही non-zero number '+k+' से multiply करो।'));}
 if(/fractions.*adding|addition of fractions/.test(name))for(let i=0;i<10;i++){const d=i+7,a=i%3+1,b=2,n=a+b;add(mc(row,'add-'+i,a+'/'+d+' + '+b+'/'+d+' = ?',n+'/'+d,[(n+1)+'/'+d,n+'/'+(2*d),(n+2)+'/'+d],'Same denominator में केवल numerators add करते हैं। '+a+' + '+b+' = '+n+'.'));}
 if(/fractions.*subtracting|subtraction of fractions/.test(name))for(let i=0;i<10;i++){const d=i+8,a=i%3+4,b=1,n=a-b;add(mc(row,'sub-'+i,a+'/'+d+' − '+b+'/'+d+' = ?',n+'/'+d,[(n+1)+'/'+d,(n+2)+'/'+d,n+'/'+(2*d)],'Same denominator में numerator subtract करो: '+a+' − '+b+' = '+n+'.'));}
 if(/lines and angles|^angles$/.test(name)){
  const kinds=['Acute','Right','Obtuse','Straight'];for(const [label,deg] of [['Acute',45],['Right',90],['Obtuse',120],['Straight',180],['Acute',25],['Obtuse',150]] as [string,number][])add(mc(row,'angle-'+deg,'What type of angle is '+deg+'°?',label,kinds.filter(x=>x!==label),'Acute < 90°, right = 90°, obtuse > 90° but < 180°, straight = 180°.'));
  for(let i=0;i<4;i++){const a=25+i*10,b=180-a;add(mc(row,'linear-'+i,'Adjacent angles form a straight line. One is '+a+'°. Find the other.',b+'°',[(90-a)+'°',a+'°',(b+5)+'°'],'Straight angle = 180°. 180 − '+a+' = '+b+'°.'));}
 }
 if(/prime time|prime numbers|factors and multiples/.test(name)){
  for(const [n,a] of [[17,'Prime'],[21,'Composite'],[29,'Prime'],[15,'Composite'],[1,'Neither prime nor composite'],[11,'Prime']] as [number,string][]){add(mc(row,'prime-'+n,'Classify '+n+'.',a,['Prime','Composite','Neither prime nor composite','Negative integer'].filter(x=>x!==a),a==='Prime'?n+' has exactly two positive factors: 1 and '+n+'.':n===1?'1 has only one positive factor.':n+' has more than two positive factors.'));}
  for(let i=0;i<4;i++){const d=i+3,n=d*5;add(mc(row,'factor-'+i,'Which number is a factor of '+n+'?',String(d),[String(n+1),String(n+2),String(n+3)],n+' ÷ '+d+' = 5, a whole number.'));}
 }
 if(/perimeter and area|^perimeter$|^area$/.test(name))for(let i=0;i<5;i++){const l=i+5,w=i+2,p=2*(l+w),a=l*w;add(mc(row,'area-'+i,'A rectangle is '+l+' cm long and '+w+' cm wide. Find its area.',a+' cm²',[(a+1)+' cm²',(a+2)+' cm²',(a-1)+' cm²'],'Area = length × width = '+l+' × '+w+' = '+a+' cm².'));add(mc(row,'perimeter-'+i,'A rectangle is '+l+' cm long and '+w+' cm wide. Find its perimeter.',p+' cm',[(p+2)+' cm',(p-2)+' cm',(p+4)+' cm'],'Perimeter = 2 × (length + width) = '+p+' cm.'));}
 if(/making 10|making ten/.test(name))for(let i=1;i<10;i++){const a=10-i;add(mc(row,'ten-'+i,i+' + ? = 10',String(a),[String(a+1),String(a+2),String(a-1)],'10 − '+i+' = '+a+'.'));}
 return out;
}
type Authored=[string,string,string[],string];
const groups:{subject:string;match:RegExp;minGrade:number;maxGrade:number;items:Authored[]}[]=[
 {subject:'Science',match:/diversity in the living world|living creatures|life processes in plants|^plants$/i,minGrade:5,maxGrade:8,items:[
 ['What do roots mainly absorb from soil?','Water and dissolved minerals',['Sunlight','Carbon dioxide from air','Sugar from leaves'],'Roots soil से water और dissolved minerals absorb करती हैं।'],
 ['Which pigment helps green plants capture light?','Chlorophyll',['Haemoglobin','Melanin','Keratin'],'Chlorophyll light energy absorb करता है for photosynthesis.'],
 ['Which gas is used by plants during photosynthesis?','Carbon dioxide',['Helium','Nitrogen gas directly','Hydrogen gas'],'Photosynthesis में carbon dioxide और water से sugars बनती हैं।'],
 ['Which structure transports water from roots to leaves?','Xylem',['Phloem','Petal','Fruit'],'Xylem water और minerals transport करता है।'],
 ['Which small openings allow gas exchange in many leaves?','Stomata',['Root hairs','Seeds','Petals'],'Stomata leaves में gas exchange करने में help करती हैं।'],
 ['What is needed for most seeds to germinate?','Water, oxygen and suitable temperature',['Only bright light','Only dry air','Only salt'],'Most seeds को water, oxygen और suitable temperature चाहिए।'],
 ['Which example is a modified stem?','Potato tuber',['Carrot root','Root hair','Leaf blade'],'Potato tuber में buds होते हैं; it is a modified stem.'],
 ['Why is a moving toy car not a living organism?','It lacks cells and life processes',['It has wheels','It is small','It moves slowly'],'Movement alone life का proof नहीं होता।'],
 ['Which process releases usable energy from nutrients in cells?','Cellular respiration',['Pollination','Transpiration','Germination alone'],'Respiration cells को usable energy देता है।'],
 ['Which structure often develops into a fruit after fertilisation?','Ovary',['Root','Stamen','Stem tip'],'Flower का ovary अक्सर fertilisation के बाद fruit बनता है।']]},
 {subject:'Science',match:/beyond earth|earth, moon|keeping time with the skies/i,minGrade:5,maxGrade:8,items:[
 ['Which object is a star?','The Sun',['The Moon','Earth','Mars'],'Sun अपना light और heat emit करता है।'],
 ['Why does the Moon look bright?','It reflects sunlight',['It burns like a star','It has artificial lights','It reflects light from Earth only'],'Moon mainly sunlight reflect करता है।'],
 ['What causes day and night on Earth?','Earth’s rotation',['Earth’s orbit alone','Moon’s rotation','Clouds'],'Earth अपनी axis पर rotate करती है।'],
 ['Which is Earth’s natural satellite?','The Moon',['Mars','Venus','Jupiter'],'Moon Earth का natural satellite है।'],
 ['Which planet is closest to the Sun?','Mercury',['Earth','Neptune','Saturn'],'Mercury Sun के सबसे पास वाला planet है।'],
 ['What is a constellation?','A named pattern or region of stars',['A single planet','A moon crater','A type of comet'],'Constellations sky में named star patterns or regions हैं।']]},
 {subject:'Science',match:/electricity|circuits/i,minGrade:5,maxGrade:8,items:[
 ['When does a simple bulb circuit usually light up?','When the conducting path is complete',['When both wires are disconnected','When the switch is open','When no energy source is present'],'Closed circuit में conducting path complete होता है।'],
 ['Which material is usually a good electrical conductor?','Copper',['Dry rubber','Plastic','Dry wood'],'Copper में electric charge आसानी से move कर सकता है।'],
 ['What does an electric cell provide in a simple circuit?','A potential difference',['Unlimited energy','A permanent open switch','A piece of insulation'],'Cell circuit में potential difference provide करता है।'],
 ['What happens when a switch opens a simple series circuit?','Current stops',['Current doubles','Battery becomes a magnet permanently','The wires disappear'],'Switch खोलने पर current path break हो जाता है।']]},
 {subject:'Hindi',match:/संज्ञा|सर्वनाम|noun|pronoun/i,minGrade:3,maxGrade:12,items:[
 ['"सीमा स्कूल गई।" में "सीमा" कौन-सा शब्द है?','संज्ञा',['सर्वनाम','क्रिया','अव्यय'],'सीमा व्यक्ति का नाम है, इसलिए संज्ञा है।'],
 ['"वह खेल रहा है।" में "वह" क्या है?','सर्वनाम',['संज्ञा','क्रिया','विशेषण'],'वह किसी व्यक्ति के नाम के स्थान पर आया है।'],
 ['किस विकल्प में व्यक्तिवाचक संज्ञा है?','अहमदाबाद',['शहर','पानी','मिठास'],'अहमदाबाद किसी विशेष शहर का नाम है।'],
 ['"मीठा आम" में "मीठा" क्या है?','विशेषण',['क्रिया','सर्वनाम','संज्ञा'],'मीठा आम की विशेषता बता रहा है।']]},
 {subject:'Gujarati',match:/નામ|સર્વનામ/i,minGrade:3,maxGrade:12,items:[
 ['"રીના શાળાએ ગઈ." માં "રીના" કયા પ્રકારનો શબ્દ છે?','નામ',['સર્વનામ','ક્રિયાપદ','અવ્યય'],'રીના વ્યક્તિનું નામ છે.'],
 ['"તે વાંચે છે." માં "તે" શું છે?','સર્વનામ',['નામ','વિશેષણ','ક્રિયાપદ'],'તે કોઈ વ્યક્તિના નામને બદલે વપરાય છે.'],
 ['વ્યક્તિવાચક નામ કયું છે?','અમદાવાદ',['શહેર','પુસ્તક','નદી'],'અમદાવાદ એક ચોક્કસ શહેરનું નામ છે.'],
 ['"લાલ ફૂલ" માં "લાલ" શું છે?','વિશેષણ',['નામ','સર્વનામ','ક્રિયાપદ'],'લાલ ફૂલનું લક્ષણ દર્શાવે છે.']]},
 {subject:'Sanskrit',match:/लिङ्ग|लिंग|वचन|लिङ्गम्/i,minGrade:5,maxGrade:12,items:[
 ['"बालकः" का लिङ्ग क्या है?','पुल्लिङ्गम्',['स्त्रीलिङ्गम्','नपुंसकलिङ्गम्','बहुवचनम्'],'बालकः पुल्लिङ्ग शब्द है।'],
 ['"लता" का लिङ्ग क्या है?','स्त्रीलिङ्गम्',['पुल्लिङ्गम्','नपुंसकलिङ्गम्','द्विवचनम्'],'लता स्त्रीलिङ्ग शब्द है।'],
 ['"फलम्" का लिङ्ग क्या है?','नपुंसकलिङ्गम्',['पुल्लिङ्गम्','स्त्रीलिङ्गम्','एकवचनम्'],'फलम् नपुंसकलिङ्ग है।'],
 ['"बालकौ" का वचन क्या है?','द्विवचनम्',['एकवचनम्','बहुवचनम्','स्त्रीलिङ्गम्'],'बालकौ दो बालकों को दर्शाता है।'],
 ['"बालकाः" का वचन क्या है?','बहुवचनम्',['एकवचनम्','द्विवचनम्','नपुंसकलिङ्गम्'],'बालकाः दो से अधिक बालकों के लिए रूप है।']]},
 {subject:'English',match:/noun|pronoun|parts of speech|grammar/i,minGrade:3,maxGrade:12,items:[
 ['Which word is a noun in “The bird sings”?','bird',['the','sings','quickly'],'A noun names a person, place, thing or idea.'],
 ['Which word is a pronoun?','they',['table','bright','run'],'They can replace a noun or noun phrase.'],
 ['Which word describes the noun in “a blue bag”?','blue',['a','bag','in'],'Blue describes the bag, so it is an adjective.'],
 ['Which is a proper noun?','Ahmedabad',['city','river','teacher'],'A proper noun names a particular place, person or thing.']]}
];
export function authoredQuestions(row:Row){return groups.filter(g=>g.subject===row.subject&&row.grade>=g.minGrade&&row.grade<=g.maxGrade&&g.match.test(row.topic)).flatMap((g,gi)=>g.items.map(([q,a,w,e],i)=>mc(row,'curated-'+gi+'-'+i,q,a,w,e)).filter((q):q is QuizQuestion=>!!q));}
export function combineQuestions(...lists:QuizQuestion[][]):QuizQuestion[]{const seen=new Set<string>();return lists.flat().filter(q=>{const key=normal(q.prompt);if(seen.has(key))return false;seen.add(key);return true;});}
export function chooseQuestions(items:QuizQuestion[],count:number,seed:number,objectiveOnly:boolean){
 const random=seedRand(seed),pool=combineQuestions(items).filter(q=>!objectiveOnly||q.kind==='choice'),chosen=shuffled(pool,random).slice(0,Math.max(0,Math.min(50,Math.floor(count))));return chosen.map(q=>({...q,options:q.options?shuffled(q.options,random):undefined}));
}
export type Response={status:'correct'|'incorrect'|'timeout'|'reviewed'|'unreviewed';choice?:string;selfKnown?:boolean};
export function evaluateChoice(q:QuizQuestion,choice:string):Response|undefined{if(q.kind!=='choice'||!q.options?.includes(choice))return;return {status:choice===q.answer?'correct':'incorrect',choice};}
export function quizScore(questions:QuizQuestion[],responses:Record<string,Response>){const objective=questions.filter(q=>q.kind==='choice'),recall=questions.filter(q=>q.kind==='recall'),correct=objective.filter(q=>responses[q.id]?.status==='correct').length;return {correct,total:objective.length,accuracy:objective.length?Math.round(100*correct/objective.length):null,missed:objective.filter(q=>responses[q.id]?.status!=='correct').length,reviewed:recall.filter(q=>responses[q.id]?.status==='reviewed').length,known:recall.filter(q=>responses[q.id]?.selfKnown).length,recallTotal:recall.length};}
