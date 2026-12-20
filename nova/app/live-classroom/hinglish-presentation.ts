import type {Answer,Step} from './studio-engine.ts';
import type {Row} from '../founder/bulk-engine';
import {hinglishConcepts} from './hinglish-knowledge.ts';
import {knowledgeTopics} from './school-knowledge.ts';
export type TeachingLanguage='hinglish'|'english';
const hi=/[\u0900-\u097f]/u,gu=/[\u0a80-\u0aff]/u;
const norm=(s:string)=>s.normalize('NFKC').trim().toLowerCase().replace(/[?!.।]+$/u,'');
/** Replace only safe, standalone formal vocabulary. Technical Hindi grammar and
 * Gujarati/Sanskrit source material are deliberately left untouched. */
export function conversationalHindi(text:string,row?:Row):string {
 if(!hi.test(text)||gu.test(text)||row&&/^(Hindi|Gujarati|Sanskrit)$/.test(row.subject))return text;
 const pairs:[string,string][]=[
 ['यदि','अगर'],['किन्तु','लेकिन'],['किंतु','लेकिन'],['अतः','इसलिए'],['प्रत्येक','हर'],['तत्पश्चात','उसके बाद'],['उदाहरण के लिए','example के लिए'],['उदाहरण','example'],['परिणाम','result'],['प्रश्न','question'],['उत्तर','answer'],['निष्कर्ष','conclusion'],['अवधारणा','concept'],['अवलोकन','observation'],['प्रयोग','experiment'],['वैज्ञानिक','scientific'],['मानक इकाई','standard unit'],['इकाई','unit'],['मापन','measurement'],['माप','measurement'],['परिमाप','perimeter'],['क्षेत्रफल','area'],['औसत','average'],['प्रतिशत','percentage'],['दशमलव','decimal'],['अनुपात','ratio'],['समीकरण','equation'],['अभाज्य संख्या','prime number'],['भाज्य संख्या','composite number'],['गुणनखंड','factor'],['गुणज','multiple'],['त्रिभुज','triangle'],['आयत','rectangle'],['वृत्त','circle'],['कोण','angle'],['भिन्न','fraction'],['अंश','numerator'],['हर (denominator)','denominator'],['प्रकाश संश्लेषण','photosynthesis'],['वाष्पीकरण','evaporation'],['संघनन','condensation'],['चुंबक','magnet'],['चुम्बक','magnet'],['पदार्थ','matter'],['तापमान','temperature'],['द्रव्यमान','mass'],['गति','motion'],['विद्युत धारा','electric current'],['विद्युत परिपथ','circuit'],['गुरुत्वाकर्षण','gravity'],['घर्षण','friction'],['ऊर्जा','energy'],['प्रकाश','light'],['परावर्तन','reflection'],['अपवर्तन','refraction'],['कोशिका','cell'],['सूक्ष्मजीव','microorganisms']
 ];
 return pairs.reduce((s,[a,b])=>s.replace(new RegExp('(?<![\\p{L}\\p{M}])'+a.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}\\p{M}])','gu'),b),text);
}
const why:Record<string,string>={
 chlorophyll:'Leaves ज़्यादातर green इसलिए दिखती हैं क्योंकि chlorophyll red और blue light को ज्यादा absorb करता है, और green light का कुछ बड़ा हिस्सा वापस reflect या transmit होता है।',
 photosynthesis:'Plants को light से energy मिलती है। Photosynthesis में plant इसी energy की मदद से water और carbon dioxide से sugars बनाता है। इसी से उसे growth और food storage के लिए material तथा energy मिलती है।',
 root:'Roots plant को soil में anchor करती हैं और water तथा dissolved minerals absorb करती हैं। Root hairs absorption का surface area बढ़ाते हैं।',
 stem:'Stem plant को support देती है और transport का रास्ता बनाती है। Xylem water और minerals ले जाता है, phloem sugars को ज़रूरत वाले parts तक ले जाता है।',
 leaf:'Leaves light capture करके photosynthesis करती हैं। Stomata gas exchange और water vapour loss में मदद करते हैं।',
 germination:'Seed को आमतौर पर water, oxygen और सही temperature चाहिए। पानी मिलने पर metabolism active होता है और embryo से root तथा shoot grow हो सकते हैं।',
 respiration:'Body की cells को energy चाहिए। Aerobic respiration में oxygen की मदद से food से usable energy release होती है। Breathing lungs में gases का exchange करती है।',
 gravity:'Earth की gravity objects को अपने centre की तरफ खींचती है। जब support हट जाता है तो object net force के कारण नीचे accelerate कर सकता है।',
 evaporation:'Liquid के high energy particles surface से निकलकर vapour बनते हैं। Heat और airflow से evaporation बढ़ सकती है। Sweat evaporate होने पर skin से energy लेता है, इसलिए cooling हो सकती है।',
 refraction:'Air और water में light की speed अलग होती है। Boundary पर ray bend हो सकती है। Eye आने वाली rays को straight line में trace करती है, इसलिए पानी के अंदर pencil का हिस्सा shifted दिखता है।',
 circuit:'Switch open होने पर circuit का conducting path टूट जाता है। Lamp में current flow नहीं होती, इसलिए वह off हो जाती है।',
 prime:'One का सिर्फ एक positive factor है। Prime number के exactly दो अलग positive factors होने चाहिए, one और number itself। इसलिए one prime नहीं है।',
 fraction:'Zero से divide करना defined नहीं है। Division में ऐसा number चाहिए जिसे divisor से multiply करने पर numerator मिले। Zero से किसी भी finite number को multiply करने पर zero ही आता है; unique quotient नहीं मिलता।',
 constitution:'Constitution government की powers और limits तय करती है। Citizens के rights और common legal rules protect करने में मदद मिलती है।',
 pronoun:'Pronouns noun की जगह use होते हैं, जिससे बार बार वही name नहीं बोलना पड़ता। बस यह clear होना चाहिए कि pronoun किसके लिए है।',
 loop:'Loop से एक ही instructions बार बार लिखने की ज़रूरत नहीं पड़ती। वे repeat होती हैं और code छोटा तथा manageable रहता है।'
};
export function presentAnswer(q:string,a:Answer,language:TeachingLanguage):Answer{
 if(language==='english'||a.source==='Public reference')return a;
 if(a.source==='No verified answer')return {...a,summary:'इस specific question का reliable answer अभी नहीं मिला। Exact question या textbook का relevant part भेजो, फिर हम सही method से try करेंगे।',followUp:'मैं guess करके गलत answer नहीं दूंगी। Definition, calculation या concept पूछ सकते हो।'};
 if(a.source==='Device AI')return {...a,summary:conversationalHindi(a.summary),steps:a.steps.map(s=>conversationalHindi(s))};
 const c=a.conceptId&&hinglishConcepts[a.conceptId],original=a.conceptId&&knowledgeTopics.find(t=>t.id===a.conceptId);
 if(c&&original){
  const k=norm(q);
  if(a.summary===original.check)return {...a,summary:'चलो एक quick practice करते हैं: '+original.check,followUp:'पहले खुद try करो, फिर Show answer दबाओ।'};
  if(a.summary===original.answer)return {...a,summary:'Correct answer: '+original.answer,steps:[c.explanation],example:c.example,followUp:'अब अपनी language में reason बताओ।'};
  if(a.summary.startsWith('Let’s use this example:')||/^(?:another example|give another example|more examples|example|examples|give example)$/.test(k))return {...a,summary:c.example,steps:[c.explanation],example:undefined,followUp:'अब इसी तरह एक नया example सोचो।'};
  if(a.summary===original.definition)return {...a,summary:c.definition,steps:[c.explanation],example:c.example,followUp:original.check};
  if(a.summary===original.explain)return {...a,summary:c.explanation,steps:[c.definition],example:c.example,followUp:original.check};
  if(a.steps.includes(original.explain)&&why[original.id])return {...a,summary:why[original.id],steps:[c.explanation],example:c.example,followUp:original.check};
  return {...a,summary:'चलो इसे समझते हैं। '+a.summary,steps:[c.explanation,...a.steps.filter(s=>s!==original.explain)],example:c.example};
 }
 if(a.summary.startsWith('Let’s compare ')){
  const ids=a.steps.map(s=>knowledgeTopics.find(t=>s.startsWith(t.name+': '))?.id);
  if(ids.length===2&&ids.every(id=>id&&hinglishConcepts[id]))return {...a,summary:'चलो दोनों concepts का difference समझते हैं।',steps:ids.map(id=>hinglishConcepts[id!].definition),example:ids.map(id=>hinglishConcepts[id!].example).join(' '),followUp:'अब खुद एक difference बताओ।'};
 }
 if(a.source==='NOVA'&&a.example&&/\d/.test(a.example)&&a.steps.length&&/(?:answer:|=|HCF|LCM|Factorised|Volume|Area|Discount|sequence|pattern|correct|simplified)/i.test(a.summary)){
  // Retain the solver's original exact reasoning. Do not re-translate or alter numbers/formulas.
  return {...a,summary:'चलो step by step solve करते हैं। Final answer: '+a.example,steps:a.steps.map((s,i)=>'Step '+(i+1)+': '+conversationalHindi(s)),followUp:'Method समझ आया? चाहो तो एक और example try करते हैं।'};
 }
 return {...a,summary:conversationalHindi(a.summary),steps:a.steps.map(s=>conversationalHindi(s)),example:a.example&&conversationalHindi(a.example),followUp:conversationalHindi(a.followUp)};
}
export function containsHinglish(text:string){return hi.test(text)&&/[A-Za-z]{2,}/.test(text);}
export function lessonNarration(s:Step,row:Row,language:TeachingLanguage):string{
 if(language==='english')return s.text;
 if(/^(Gujarati|Hindi|Sanskrit)$/.test(row.subject))return s.text;
 if(hi.test(s.text))return conversationalHindi(s.text,row);
 // Exact concept-only scenes may be taught with the authored Hinglish equivalent.
 const c=knowledgeTopics.find(c=>c.name===s.title&&s.text.includes(c.definition)&&s.text.includes(c.explain));
 if(c&&hinglishConcepts[c.id]){const v=hinglishConcepts[c.id];return v.definition+' '+v.explanation+' '+v.example;}
 // Generic independent activities have known exact intent, not chapter content.
 if(s.title==='Independent practice')return 'अब बिना notes देखे खुद question try करो। अपनी reasoning लिखो, फिर model answer से compare करो। अगर अटक जाओ तो teacher से hint मांग सकते हो।';
 if(s.title==='Connect the ideas')return 'चलो एक mini revision sheet बनाते हैं। Chapter के दो main concepts चुनो। हर concept की definition, एक example और एक common mistake लिखो। फिर दोनों concepts का connection समझाओ और notes से check करो।';
 if(s.title==='Recall and explain')return 'अब जो सीखा है उसे अपनी language में explain करो। Notes देखने से पहले याद करने की कोशिश करो। फिर model explanation से compare करो।';
 return s.text;
}
