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
export function preferredVoice<T extends {name:string;lang:string;localService?:boolean}>(voices:T[],target:string,gender:'female'|'male'):T|undefined{
 const lang=target.slice(0,2).toLowerCase();
 const score=(v:T)=>{const name=v.name.toLowerCase();const female=/female|woman|heera|kalpana|swar|neerja|aditi|zira|aria|jenny|susan|sara/.test(name);const male=!female&&/\bmale\b|ravi|hemant|madhur|prabhat|david|guy|ryan/.test(name);return (v.lang.toLowerCase()===target.toLowerCase()?12:0)+(/natural|neural|enhanced|premium/.test(name)?10:0)+(/google|microsoft/.test(name)?4:0)+((gender==='female'?female:male)?2:0);};
 return voices.filter(v=>v.lang.toLowerCase().startsWith(lang)).sort((a,b)=>score(b)-score(a))[0];
}
