import type {Row} from '../founder/bulk-engine';
import type {Answer,SessionLesson} from './studio-engine.ts';
import {knowledgeTopics} from './school-knowledge.ts';
// MediaWiki public Action API: no token, account or paid service. Only catalog
// titles or a predetermined educational keyword are sent, never the chat.
type RefLang='simple'|'en'|'hi'|'gu'|'sa';
export type PublicReference={title:string;excerpt:string;url:string;language:RefLang;license:string};
type Candidate={title:string;language:RefLang};
const languages:Record<RefLang,string>={simple:'simple.wikipedia.org',en:'en.wikipedia.org',hi:'hi.wikipedia.org',gu:'gu.wikipedia.org',sa:'sa.wikipedia.org'};
const normalized=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim();
const roots=(s:string)=>normalized(s).split(' ').filter(t=>t.length>1&&!['the','and','of','a','an','in','to','for','with','some','what','is','are','how','why','chapter','introduction','understanding','exploring','around','us','world','our','your','part','one','two'].includes(t)).map(t=>t.length>4?t.replace(/(?:ies|s)$/,''):t);
const safe=(s:string)=>s.length>=2&&s.length<=110&&!/[\d]{5,}|@|https?:|www\.|\b(?:password|phone number|address|private|suicide|self harm|porn|weapon|bomb|kill|attack|poison|drug manufacture)\b/i.test(s);
const language=(row:Row):RefLang=>row.subject==='Gujarati'?'gu':row.subject==='Sanskrit'?'sa':row.subject.startsWith('Hindi')?'hi':row.grade<=8?'simple':'en';
const curated:Record<string,string>={
 'Getting to Know Plants':'Plant','Plants and Animals Live Together':'Ecosystem','Diversity in the Living World':'Biodiversity','Living Creatures: Exploring their Characteristics':'Life','Life Processes in Plants':'Photosynthesis','Life Processes in Animals':'Animal physiology','Life Processes':'Cellular respiration','Exploring Magnets':'Magnet','Exploring Substances: Acidic, Basic, and Neutral':'Acid–base reaction','Electricity: Circuits and their Components':'Electric circuit','Electricity: Magnetic and Heating Effects':'Electric current','Beyond Earth':'Solar System','Earth, Moon, and the Sun':'Solar System','A Journey through States of Water':'Water cycle','Methods of Separation in Everyday Life':'Separation process','Nature’s Treasures':'Natural resource','Exploring Forces':'Force','Describing Motion Around Us':'Motion','Cell: The Building Block of Life':'Cell (biology)','Cell: The Unit of Life':'Cell (biology)','The Invisible Living World: Beyond Our Naked Eye':'Microorganism','Photosynthesis in Higher Plants':'Photosynthesis','Plant Kingdom':'Plant','Animal Kingdom':'Animal','Morphology of Flowering Plants':'Plant morphology','A Peek Beyond the Point':'Decimal','Another Peek Beyond the Point':'Decimal','The Other Side of Zero':'Integer','Finding the Unknown':'Linear equation','Finding Common Ground':'Least common multiple','Patterns in Mathematics':'Sequence','Number Play':'Number theory','Power Play':'Exponentiation','Fractions in Disguise':'Fraction','Orienting Yourself: The Use of Coordinates':'Cartesian coordinate system','A Square and A Cube':'Square number','From Barter to Money':'Barter','Understanding Markets':'Market (economics)','The Constitution of India — An Introduction':'Constitution of India','The Role of the Judiciary in Our Society':'Judiciary','India’s Long Road to Independence':'Indian independence movement','Democracy':'Democracy','Atomic Foundations of Matter':'Atom','Journey Inside the Atom':'Atomic nucleus','The World of Metals and Non-metals':'Metal','Changes Around Us: Physical and Chemical':'Chemical reaction','Particulate Nature of Matter':'Matter','Nature of Matter: Elements, Compounds, and Mixtures':'Chemical substance','The Amazing World of Solutes, Solvents, and Solutions':'Solution (chemistry)','Light: Mirrors and Lenses':'Optics','Light: Shadows and Reflections':'Reflection (physics)','Our Home: Earth, a Unique Life Sustaining Planet':'Earth','The World of Algorithms':'Algorithm','Digital safety':'Internet safety','Internet safety':'Internet safety','Artificial intelligence basics':'Artificial intelligence','Computer basics':'Computer','Files and folders':'Computer file','Algorithms and flowcharts':'Algorithm','Digital presentations':'Presentation program',
 'નામ અને સર્વનામ':'સર્વનામ','संज्ञा और सर्वनाम':'सर्वनाम','लिङ्ग और वचन':'संस्कृत व्याकरण',
};
const common:Record<string,string>={'black holes':'Black hole','black hole':'Black hole','volcano':'Volcano','volcanoes':'Volcano','solar eclipse':'Solar eclipse','lunar eclipse':'Lunar eclipse','rainbow':'Rainbow','planets':'Planet','solar system':'Solar System','earthquake':'Earthquake','earthquakes':'Earthquake','mitochondria':'Mitochondrion','chloroplast':'Chloroplast','chloroplasts':'Chloroplast','stomata':'Stoma','transpiration':'Transpiration','xylem':'Xylem','phloem':'Phloem','digestion':'Digestion','digestive system':'Digestive system','circulatory system':'Circulatory system','human heart':'Heart','nervous system':'Nervous system','liver':'Liver','kidney':'Kidney','dna':'DNA','rna':'RNA','gene':'Gene','genes':'Gene','chromosomes':'Chromosome','mitosis':'Mitosis','meiosis':'Meiosis','evolution':'Evolution','carbon cycle':'Carbon cycle','water cycle':'Water cycle','nitrogen cycle':'Nitrogen cycle','oxygen':'Oxygen','carbon dioxide':'Carbon dioxide','hydrogen':'Hydrogen','periodic table':'Periodic table','chemical bond':'Chemical bond','covalent bond':'Covalent bond','ionic bond':'Ionic bonding','electrons':'Electron','protons':'Proton','neutrons':'Neutron','mass':'Mass','weight':'Weight','inertia':'Inertia','newton laws':'Newton’s laws of motion','ohm law':'Ohm’s law','transformer':'Transformer','electromagnetic induction':'Electromagnetic induction','fossils':'Fossil','continents':'Continent','monsoon':'Monsoon','oceans':'Ocean','glacier':'Glacier','freedom':'Freedom','federalism':'Federalism','parliament':'Parliament','public goods':'Public good (economics)','inflation':'Inflation','gross domestic product':'Gross domestic product','isotopes':'Isotope','quadratic equation':'Quadratic equation','linear equation':'Linear equation','arithmetic progression':'Arithmetic progression','geometric progression':'Geometric progression','derivative':'Derivative','integral':'Integral','determinant':'Determinant','matrix':'Matrix (mathematics)','matrices':'Matrix (mathematics)','vectors':'Euclidean vector','trigonometry':'Trigonometry','pandas dataframe':'Pandas (software)','python':'Python (programming language)','computer network':'Computer network','internet':'Internet','binary numbers':'Binary number','copyright':'Copyright','climate change':'Climate change','renewable energy':'Renewable energy','non renewable energy':'Non-renewable resource','fundamental rights':'Fundamental Rights of India','constitution of india':'Constitution of India','indian parliament':'Parliament of India','indus valley civilization':'Indus Valley Civilisation','harappan civilization':'Indus Valley Civilisation','french revolution':'French Revolution','industrial revolution':'Industrial Revolution','green revolution':'Green Revolution','mahatma gandhi':'Mahatma Gandhi','ashoka':'Ashoka','gupta empire':'Gupta Empire','mughal empire':'Mughal Empire','maratha empire':'Maratha Empire','photosynthesis':'Photosynthesis','plants':'Plant','animals':'Animal','cell':'Cell (biology)'};
export function chapterReference(row:Row):Candidate|undefined{
 // Literature and poetry often have ambiguous titles. Never infer exact prescribed text.
 if((/English|Hindi|Gujarati|Sanskrit/.test(row.subject))&&!/(?:grammar|language skills|व्याकरण|ભાષા|व्याकरण|additional NOVA)/i.test(row.book||'')&&!curated[row.topic])return;
 const title=curated[row.topic]||row.topic.replace(/\s*[—–-]\s*Part \d+:.*/i,'').trim();
 if(!safe(title))return;return {title,language:language(row)};
}
/** Return only a known school keyword, not a student-authored sentence. */
export function doubtReference(q:string,row:Row):Candidate|undefined{
 const n=normalized(q);if(!n||n.length>160||/@|\d{5,}|\b(?:my name|my address|my phone|password|contact me|i live|my school|my family)\b/i.test(q))return;
 const core=n.replace(/^(?:what (?:is|are)(?: the| a| an)? |(?:define|explain|tell me about|describe|meaning of) )/,'').replace(/(?: kya hai| kya hota hai| kya hote hain| meaning| definition)$/,'').trim();
 const term=common[core]||knowledgeTopics.find(c=>c.aliases.some(a=>normalized(a)===core))?.name;
 if(term&&safe(term))return {title:term,language:language(row)};
 // For "why/how" questions, only send a fixed known phrase that appears in the
 // question. The resulting passage is labelled a related reference, not a solution.
 const matches=Object.entries(common).filter(([k])=>k.length>=5&&(' '+n+' ').includes(' '+k+' ')).sort((a,b)=>b[0].length-a[0].length);
 if(matches[0]&&safe(matches[0][1]))return {title:matches[0][1],language:language(row)};
 const ch=chapterReference(row);if(ch&&roots(ch.title).length&&roots(ch.title).every(t=>roots(n).includes(t)))return ch;
 return;
}
type WikiPage={pageid?:number;title?:string;extract?:string;fullurl?:string;pageprops?:Record<string,unknown>;missing?:boolean};
const matching=(requested:string,returned:string)=>{const a=roots(requested),b=roots(returned);return normalized(requested)===normalized(returned)||a.length>0&&a.every(x=>b.includes(x));};
function sanitizePage(p:WikiPage|undefined,l:RefLang):PublicReference|undefined{
 if(!p||p.missing||!p.title||!p.extract||p.extract.length<110||p.pageprops?.disambiguation!==undefined||/\(disambiguation\)|may refer to:/i.test(p.title+' '+p.extract.slice(0,100)))return;
 const url=p.fullurl;if(!url)return;try{const u=new URL(url);if(u.protocol!=='https:'||u.hostname!==languages[l])return;}catch{return;}
 const raw=p.extract.replace(/[\u0000-\u0008\u000b-\u001f]/g,'').replace(/\s+/g,' ').trim();const cut=raw.slice(0,1550);const last=cut.lastIndexOf('. ');const excerpt=raw.length<=1550?raw:last>250?cut.slice(0,last+1):cut.slice(0,cut.lastIndexOf(' '))+'…';
 if(excerpt.length<100)return;
 return {title:p.title,excerpt,url,language:l,license:'https://creativecommons.org/licenses/by-sa/4.0/'};
}
const cache=new Map<string,PublicReference>();
export async function fetchPublicReference(candidate:Candidate,signal?:AbortSignal,fetcher=fetch):Promise<PublicReference|undefined>{
 if(!safe(candidate.title)||!languages[candidate.language])return;
 const langs:RefLang[]=candidate.language==='simple'?['simple','en']:candidate.language==='en'?['en']:[candidate.language,'en'];
 for(const l of langs){
  const cacheKey=l+'|'+normalized(candidate.title);const cached=cache.get(cacheKey);if(cached)return cached;
  const call=async(params:Record<string,string>)=>{
   const query=new URLSearchParams({action:'query',format:'json',formatversion:'2',origin:'*',...params});
   const r=await fetcher('https://'+languages[l]+'/w/api.php?'+query.toString(),{credentials:'omit',signal,referrerPolicy:'no-referrer'});if(!r.ok)throw Error('Reference service returned '+r.status);return await r.json() as {query?:{pages?:WikiPage[];search?:{title:string}[]}};
  };
  const details={prop:'extracts|info|pageprops',exintro:'1',explaintext:'1',exchars:'1200',inprop:'url',redirects:'1'};
  try{
   const exact=await call({...details,titles:candidate.title});let ref=sanitizePage(exact.query?.pages?.[0],l);
   // Exact MediaWiki redirects are allowed (e.g. Plants → Plant).
   if(!ref){const search=await call({list:'search',srsearch:candidate.title,srnamespace:'0',srlimit:'5'});const found=search.query?.search?.find(p=>matching(candidate.title,p.title));if(found&&safe(found.title)){const result=await call({...details,titles:found.title});ref=sanitizePage(result.query?.pages?.[0],l);}}
   if(ref){if(cache.size>=60)cache.delete(cache.keys().next().value!);cache.set(cacheKey,ref);return ref;}
  }catch(e){if(signal?.aborted)throw e;/* next language if available; no invented result */}
 }
 return;
}
export function referenceAnswer(r:PublicReference):Answer{return{summary:'Related public reference: '+r.title+'. This passage is a source excerpt, not a verified solution to every part of your question.',steps:[r.excerpt],followUp:'Read the passage, then ask a more specific question or verify with your textbook.',source:'Public reference',references:[r]};}
export function referenceLesson(row:Row,r:PublicReference):SessionLesson{
 const sentences=r.excerpt.match(/[^.!?।]+[.!?।]+(?:\s|$)|[^.!?।]+$/gu)||[r.excerpt];
 const mid=Math.max(1,Math.ceil(sentences.length/2)),first=sentences.slice(0,mid).join(' ').trim(),second=sentences.slice(mid).join(' ').trim();
 const sections=[{title:'Public reference: '+r.title,body:first},...(second?[{title:'Additional source context',body:second}]:[])];
 const q='Explain the main idea of the reference in your own words. Then identify one fact you can check in your prescribed textbook.';
 return {title:row.topic+' — reference study',origin:'Public reference',kind:'guided',references:[r],steps:[...sections.map(n=>({title:n.title,text:n.body,points:['Read the source and compare with your textbook.']})),{title:'Check your understanding',text:'Can you explain the main idea using a familiar example? Compare with the source. The reference may not cover your entire chapter.',points:['Explain, compare, verify'],check:{question:q,answer:r.excerpt},activitySeconds:90}],notes:{summary:'A public reference excerpt. Not an original full NOVA lecture or complete textbook chapter. Source: '+r.url+' · CC BY-SA 4.0',sections,practice:[{question:q,answer:r.excerpt}]}};
}
