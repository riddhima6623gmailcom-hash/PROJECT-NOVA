import {hindiWord} from './spoken-hindi.ts';
export type SpeechPart={text:string;lang:'hi-IN'|'gu-IN'|'en-IN'};
/** Preserve the script of real words. Never send Gujarati or Hindi to an English voice. */
export function speechPlan(raw:string):SpeechPart[]{
 const cleaned=raw.replace(/\*\*|#/g,'').replace(/(\d)\s*\*\s*(?=\d)/g,'$1 × ').replace(/\s+/g,' ').trim();
 const chunks=cleaned.match(/[^।!?]+(?:[।!?]+|$)/gu)||[cleaned];
 const result:SpeechPart[]=[];
 for(let chunk of chunks){
  const hindi=/[\u0900-\u097f]/u.test(chunk),gujarati=/[\u0a80-\u0aff]/u.test(chunk);
  if(hindi&&!gujarati){
   // One or two common classroom words can be pronounced naturally by the Hindi
   // voice. Longer English passages and unfamiliar technical words stay English.
   chunk=chunk.replace(/[A-Za-z]+(?:[ -][A-Za-z]+)*/g,phrase=>{
    const words=phrase.split(/[ -]/);if(words.length>2)return phrase;
    const native=words.map(hindiWord);return native.every(Boolean)?native.join(' '):phrase;
   });
   chunk=chunk.replace(/(\d)\s*\+\s*(?=\d)/g,'$1 प्लस ').replace(/(\d)\s*[-−]\s*(?=\d)/g,'$1 माइनस ').replace(/(\d)\s*[×*]\s*(?=\d)/g,'$1 गुणा ').replace(/(\d)\s*[÷/]\s*(?=\d)/g,'$1 डिवाइडेड बाय ').replace(/=/g,' बराबर ');
  }
  let active:SpeechPart['lang']=gujarati?'gu-IN':hindi?'hi-IN':'en-IN',buffer='';
  const commit=()=>{if(buffer.trim())result.push({text:buffer.trim(),lang:active});buffer='';};
  for(const token of chunk.match(/[A-Za-z]+(?:'[A-Za-z]+)?|[\u0900-\u097f]+|[\u0a80-\u0aff]+|[^A-Za-z\u0900-\u097f\u0a80-\u0aff]+/gu)||[]){
   const next=/^[A-Za-z]/.test(token)?'en-IN':/^[\u0900-\u097f]/u.test(token)?'hi-IN':/^[\u0a80-\u0aff]/u.test(token)?'gu-IN':active;
   if (/^[A-Za-z\u0900-\u097f\u0a80-\u0aff]/u.test(token)&&next!==active){commit();active=next;}
   buffer+=token;
  }commit();
 }
 // Merge adjacent chunks in the same language but keep utterances bounded.
 const out:SpeechPart[]=[];for(const p of result){const last=out.at(-1);if(last&&last.lang===p.lang&&last.text.length+p.text.length<280)last.text+=' '+p.text;else out.push({...p});}
 return out;
}
export function voiceGender(name:string):'female'|'male'|undefined{
 const n=name.toLowerCase();
 if(/female|woman|heera|kalpana|swara|neerja|aditi|zira|aria|jenny|susan|sara|priya|shruti|ananya|kajal|veena|leena|anushka|shreya|samantha|moira|tessa|karen|fiona|linda|hazel|sonia|meera/.test(n))return 'female';
 if(/\bmale\b|ravi|hemant|madhur|prabhat|david|guy|ryan|rishi|arjun|rohan|anil|rajiv|amit|kumar|thomas|daniel|alex|james|mark|george|lewis/.test(n))return 'male';
}
export function preferredVoice<T extends {name:string;lang:string;localService?:boolean}>(voices:T[],target:string,gender:'female'|'male'):T|undefined{
 const lang=target.slice(0,2).toLowerCase();
 const score=(v:T)=>(voiceGender(v.name)===gender?100:0)+(v.lang.toLowerCase()===target.toLowerCase()?12:0)+(isNaturalVoice(v.name)?10:0)+(/google|microsoft/i.test(v.name)?4:0);
 return voices.filter(v=>v.lang.toLowerCase().startsWith(lang)&&voiceGender(v.name)!==(gender==='female'?'male':'female')).sort((a,b)=>score(b)-score(a))[0];
}

/** Classroom Hinglish uses one voice for whole sentences, never a new English
 * speaker for each technical word. Pure English and Gujarati stay their own language.
 * A natural Hindi voice receives known English terms in phonetic Devanagari.
 */
export function continuousTeacherSpeech(raw:string):SpeechPart[]{
 const cleaned=raw.replace(/\*\*|#/g,'').replace(/\s+/g,' ').trim();
 const sentences=cleaned.match(/[^।!?]+(?:[।!?]+|$)/gu)||[cleaned];
 const out:SpeechPart[]=[];
 for(let text of sentences){
  text=text.trim();if(!text)continue;
  const lang:SpeechPart['lang']=/[\u0a80-\u0aff]/u.test(text)?'gu-IN':/[\u0900-\u097f]/u.test(text)?'hi-IN':'en-IN';
  if(lang==='hi-IN')text=text.replace(/[A-Za-z]+/g,w=>hindiWord(w)||w).replace(/(\d)\s*\+\s*(?=\d)/g,'$1 प्लस ').replace(/(\d)\s*[×*]\s*(?=\d)/g,'$1 टाइम्स ').replace(/=/g,' बराबर ');
  const last=out.at(-1);if(last&&last.lang===lang&&last.text.length+text.length<310)last.text+=' '+text;
  else out.push({text,lang});
 }
 return out;
}
export function isNaturalVoice(name:string){return /natural|neural|enhanced|premium/i.test(name);}

/** Short natural passages make playback start promptly and allow a single
 * unsupported sentence to use device speech instead of downgrading the
 * whole explanation. Avoid splitting decimals or changing the actual words. */
export function classroomSpeechChunks(raw:string,max=280):string[]{
 const clean=raw.replace(/\*\*|#/g,'').replace(/\s+/g,' ').trim();
 if(!clean)return [];
 const sentences=clean.match(/.*?(?:[।!?]+(?:\s+|$)|\.(?:\s+|$)|$)/gu)?.map(s=>s.trim()).filter(Boolean)||[clean];
 const out:string[]=[];let pending='';
 const flush=()=>{if(pending){out.push(pending);pending='';}};
 for(const sentence of sentences){
  if(sentence.length>max){flush();for(const word of sentence.split(' ')){if(pending&&(pending+' '+word).length>max)flush();pending+=(pending?' ':'')+word;}flush();continue;}
  if(pending&&(pending+' '+sentence).length>max)flush();
  pending+=(pending?' ':'')+sentence;
 }
 flush();return out;
}
