import type {Answer} from './studio-engine';
const fmt=(n:number)=>String(Number(n.toPrecision(12)));
const close=(a:number,b:number)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
const normalize=(s:string)=>s.normalize('NFKC').replace(/[०-९]/g,c=>String(c.charCodeAt(0)-0x966)).replace(/[૦-૯]/g,c=>String(c.charCodeAt(0)-0xae6)).replace(/−|–/g,'-').replace(/[×✕]/g,'*').replace(/÷/g,'/').trim();
function reply(summary:string,steps:string[],example:string,followUp='अब इसी तरीके से एक नया example try करो।'):Answer{return {summary,steps,example,followUp,source:'NOVA'};}
/** Infer a simple rule, check EVERY known term, then fill EVERY requested blank. */
export function sequenceAnswer(raw:string):Answer|undefined{
 let text=normalize(raw).toLowerCase().replace(/^(?:find|complete|continue|solve|predict|what(?: are| is)?|give|next|the|missing|numbers?|terms?|sequence|series|pattern|fill|in|blanks?|[: ]|अगले|अगला|संख्या|बताओ|क्रम|पूरा)+\s*/u,'').replace(/\s*(?:what comes next|what next|next(?: two| three)?(?: numbers?| terms?)?|find the missing numbers?|आगे क्या|अगला क्या|aage kya|next kya|kya aayega|ke baad)\s*\??$/iu,'').trim();
 const requested=/next\s+(two|three|\d+)/i.exec(raw);const requestedN=requested?(requested[1]==='two'?2:requested[1]==='three'?3:Number(requested[1])):1;
 text=text.replace(/[.…]{2,}|…/g,'?').replace(/_+/g,'?').replace(/\?\s*\?/g,'?,?').replace(/\s*[,;]\s*/g,',').replace(/\s+→\s+|\s*→\s*/g,',').replace(/,$/,'');
 // A trailing question immediately adjacent to a number is punctuation, not a term.
 text=text.replace(/(\d)\?$/,'$1');
 if(!/^-?\d+(?:\.\d+)?(?:,(?:-?\d+(?:\.\d+)?|\?)){2,19}$/.test(text))return;
 const vals=text.split(',').map(t=>t==='?'?null:Number(t));const known=vals.map((v,i)=>({i,v})).filter((x):x is {i:number;v:number}=>x.v!==null);
 if(known.length<3||known.some(x=>!Number.isFinite(x.v)||Math.abs(x.v)>1e9))return;
 if(!vals.includes(null))for(let j=0;j<Math.max(1,Math.min(5,requestedN));j++)vals.push(null);
 const missing=vals.flatMap((v,i)=>v===null?[i]:[]);if(missing.length>8)return;
 const [a,b]=known,delta=(b.v-a.v)/(b.i-a.i);
 let rule:string='',explanation='',steps:string[]=[],calc:((i:number)=>number)|undefined;
 const accept=(fn:(i:number)=>number)=>known.every(({i,v})=>close(fn(i),v))&&missing.every(i=>Number.isFinite(fn(i))&&Math.abs(fn(i))<1e12);
 const ar=(i:number)=>a.v+(i-a.i)*delta;
 if(accept(ar)){
  calc=ar;rule=delta>=0?'हर बार '+fmt(delta)+' जोड़ो।':'हर बार '+fmt(-delta)+' घटाओ।';
  explanation='पड़ोसी numbers के बीच बराबर difference है। '+rule;
  steps=known.slice(1,Math.min(known.length,4)).map(({i,v},j)=>{const prev=known[j];return fmt(v)+' − '+fmt(prev.v)+' = '+fmt(v-prev.v)+(i-prev.i>1?' (for '+(i-prev.i)+' steps)':'');});
 }else{
 const ratio=a.v&&b.i-a.i===1?b.v/a.v:NaN;const geo=(i:number)=>a.v*ratio**(i-a.i);
 if(Number.isFinite(ratio)&&ratio!==0&&accept(geo)){calc=geo;rule='हर बार '+fmt(ratio)+' से multiply करो।';explanation='यहाँ difference बराबर नहीं, लेकिन ratio बराबर है। '+rule;steps=known.slice(1,4).filter(({i},j)=>i-known[j].i===1&&known[j].v!==0).map(({v},j)=>fmt(v)+' ÷ '+fmt(known[j].v)+' = '+fmt(ratio));}
 else if(known.every(({i,v},j)=>j===0||i===known[j-1].i+1)&&known[0].i===0&&missing.every(i=>i>=known.length)){
  const arr=known.map(x=>x.v);const diffs=arr.slice(1).map((x,i)=>x-arr[i]);const second=diffs.slice(1).map((x,i)=>x-diffs[i]);const extend=(next:(ar:number[])=>number)=>{const out=[...arr];while(out.length<vals.length)out.push(next(out));return (i:number)=>out[i];};
  if(arr.length>=4&&arr.slice(2).every((v,i)=>close(v,arr[i]+arr[i+1]))){calc=extend(s=>s.at(-1)!+s.at(-2)!);rule='पिछले दो numbers को जोड़ो।';explanation='यह Fibonacci जैसा pattern है। '+rule;steps=arr.slice(2).map((v,i)=>fmt(arr[i])+' + '+fmt(arr[i+1])+' = '+fmt(v));}
  else if(arr.length>=4&&second.every(v=>close(v,second[0]))){calc=extend(s=>s.at(-1)!+(s.at(-1)!-s.at(-2)!)+second[0]);rule='हर बार difference में '+fmt(second[0])+' का बदलाव है।';explanation='पहले differences निकालो, फिर देखो differences कैसे बदलते हैं। '+rule;steps=['Differences: '+diffs.map(fmt).join(', '),'Second difference: '+fmt(second[0])];}
  else if(arr.length>=5&&diffs.every((v,i)=>close(v,diffs[i%2]))){calc=extend(s=>s.at(-1)!+diffs[(s.length-1)%2]);rule='बारी-बारी से '+fmt(diffs[0])+' और '+fmt(diffs[1])+' जोड़ो।';explanation='दो अलग steps बार-बार repeat हो रहे हैं। '+rule;steps=['Differences: '+diffs.map(fmt).join(', ')];}
  else if(arr.length>=4&&arr.every((v,i)=>Number.isInteger(Math.cbrt(v))&&(i===0||Math.cbrt(v)===Math.cbrt(arr[i-1])+1))){const root=Math.cbrt(arr[0]);calc=i=>(root+i)**3;rule='अगली संख्या का cube निकालो।';explanation='यह लगातार cube numbers का क्रम है। '+rule;steps=arr.map((v,i)=>(root+i)+'³ = '+fmt(v));}
 }
 }
 if(!calc||!accept(calc))return;
 const filled=vals.map((v,i)=>v===null?calc!(i):v),answers=missing.map(i=>fmt(filled[i]));
 for(const i of missing){if(i>0&&calc===ar)steps.push(fmt(filled[i-1])+(delta>=0?' + ':' − ')+fmt(Math.abs(delta))+' = '+fmt(filled[i]));else steps.push('Term '+(i+1)+' = '+fmt(filled[i]));}
 const r=reply('Answer: '+answers.join(', ')+'. '+explanation+' हमने एक सरल rule चुना है जो सभी दिए गए numbers पर सही है।',steps.slice(0,12),filled.map(fmt).join(', '),'इसी rule से अगला number खुद निकालकर देखो।');
 if(filled.length<=10)r.visual={kind:'pattern',values:filled};
 return r;
}
type Rat={n:bigint;d:bigint};
const abs=(a:bigint)=>a<BigInt(0)?-a:a;
function gcd(a:bigint,b:bigint):bigint{a=abs(a);b=abs(b);while(b){const t=a%b;a=b;b=t;}return a||BigInt(1);}
function rat(n:bigint,d=BigInt(1)):Rat{if(d===BigInt(0))throw Error('zero');if(abs(n)>BigInt(10)**BigInt(30)||abs(d)>BigInt(10)**BigInt(30))throw Error('large');const k=gcd(n,d)*(d<BigInt(0)?-BigInt(1):BigInt(1));return {n:n/k,d:d/k};}
const show=(r:Rat)=>r.d===BigInt(1)?String(r.n):r.n+'/'+r.d;
function decimal(s:string){const [a,b='']=s.split('.');return rat(BigInt((a||'0')+b),BigInt(10)**BigInt(b.length));}
export function expressionAnswer(raw:string):Answer|undefined{
 const q=normalize(raw).toLowerCase().replace(/^(?:what is|calculate|evaluate|simplify|solve|find(?: the answer)?|हल करो)\s*[: ]*/i,'').replace(/\s*(?:=\s*\?|=|\?)\s*$/,'').replace(/\s+/g,'');
 if(q.length>120||!/[+*/^()-]/.test(q.slice(1))||!/^[-+.\d*/^()]+$/.test(q))return;
 const tokens=q.match(/\d+(?:\.\d{1,8})?|\.\d{1,8}|[+*/^()-]/g);if(!tokens||tokens.join('')!==q||tokens.length>60||tokens.some(x=>x.length>14))return;
 let p=0;const steps:string[]=[];
 function op(a:Rat,b:Rat,s:string):Rat{let r:Rat;if(s==='+')r=rat(a.n*b.d+b.n*a.d,a.d*b.d);else if(s==='-')r=rat(a.n*b.d-b.n*a.d,a.d*b.d);else if(s==='*')r=rat(a.n*b.n,a.d*b.d);else if(s==='/')r=rat(a.n*b.d,a.d*b.n);else{if(b.d!==BigInt(1)||abs(b.n)>BigInt(12))throw Error('exponent');if(a.n===BigInt(0)&&b.n===BigInt(0))throw Error('zero-power');r=b.n<BigInt(0)?rat(a.d**(-b.n),a.n**(-b.n)):rat(a.n**b.n,a.d**b.n);}steps.push(show(a)+' '+(s==='*'?'×':s==='/'?'÷':s)+' '+show(b)+' = '+show(r));return r;}
 function atom():Rat{const t=tokens![p++];if(t==='('){const a=add();if(tokens![p++]!==')')throw Error('bracket');return a;}if(!t||!/^\d+(?:\.\d+)?$|^\.\d+$/.test(t))throw Error('token');return decimal(t);}
 function power():Rat{const a=atom();if(tokens![p]==='^'){p++;return op(a,unary(),'^');}return a;}
 function unary():Rat{if(tokens![p]==='-'){p++;const r=unary();return rat(-r.n,r.d);}if(tokens![p]==='+'){p++;return unary();}return power();}
 function mul():Rat{let a=unary();while(tokens![p]==='*'||tokens![p]==='/'){const s=tokens![p++];a=op(a,unary(),s);}return a;}
 function add():Rat{let a=mul();while(tokens![p]==='+'||tokens![p]==='-'){const s=tokens![p++];a=op(a,mul(),s);}return a;}
 try{const result=add();if(p!==tokens.length)return;const answer=show(result);return reply('Answer: '+answer+'. पहले brackets और powers, फिर multiplication/division, फिर addition/subtraction। समान priority में left से right solve करो।',steps.slice(0,12),q+' = '+answer);}
 catch(e){if(e instanceof Error&&(e.message==='zero'||e.message==='zero-power'))return reply(e.message==='zero'?'Zero से divide करना defined नहीं है।':'इस school exercise में zero की power zero defined नहीं है।',[], 'Undefined');return;}
}
export function extraMath(raw:string):Answer|undefined{
 const q=normalize(raw).toLowerCase().replace(/\?+$/,'').trim();let m:RegExpMatchArray|null;
 if((m=q.match(/^(?:find |calculate |what is )?(median|mode|range) (?:of )?(-?\d+(?:\.\d+)?(?:\s*[,;]\s*-?\d+(?:\.\d+)?){1,29})$/))){const a=m[2].split(/[,;]/).map(Number).sort((a,b)=>a-b);if(a.some(n=>Math.abs(n)>1e9))return;const sorted='Sorted: '+a.join(', ');if(m[1]==='median'){const i=Math.floor(a.length/2),n=a.length%2?a[i]:(a[i-1]+a[i])/2;return reply('Median = '+fmt(n)+'. Numbers को छोटे से बड़े क्रम में रखो।', [sorted,a.length%2?'Middle value = '+fmt(n):'Average of the middle two: ('+a[i-1]+' + '+a[i]+') / 2 = '+fmt(n)],fmt(n));}if(m[1]==='range'){const n=a.at(-1)!-a[0];return reply('Range = '+fmt(n)+'. सबसे बड़े number में से सबसे छोटा number घटाओ।',[sorted,a.at(-1)+' − '+a[0]+' = '+fmt(n)],fmt(n));}const counts=new Map<number,number>();for(const n of a)counts.set(n,(counts.get(n)||0)+1);const max=Math.max(...counts.values());const modes=[...counts].filter(([,v])=>v===max).map(([n])=>n);return reply(max===1?'कोई number repeat नहीं हुआ, इसलिए normally no mode.':'Mode = '+modes.join(', ')+'. सबसे अधिक बार आने वाले numbers ही mode हैं।',[sorted,'Highest frequency: '+max],max===1?'No mode':modes.join(', '));}
 if((m=q.match(/^(?:simplify |reduce |ratio |find ratio )?(\d{1,8})\s*:\s*(\d{1,8})$/))){const a=BigInt(m[1]),b=BigInt(m[2]);if(a===BigInt(0)&&b===BigInt(0))return;const g=gcd(a,b),ans=(a/g)+':'+(b/g);return reply('Simplest ratio = '+ans+'. दोनों quantities को उनके highest common factor से divide करो।',['HCF = '+g,a+' ÷ '+g+' = '+(a/g),b+' ÷ '+g+' = '+(b/g)],ans);}
 if((m=q.match(/^(?:convert )?(\d+(?:\.\d+)?)\s*(km|cm|mm|m|kg|g|ml|l)\s*(?:to|in|into|में)\s*(km|cm|mm|m|kg|g|ml|l)$/))){const units:Record<string,[string,number]>={km:['length',1000],m:['length',1],cm:['length',.01],mm:['length',.001],kg:['mass',1000],g:['mass',1],l:['volume',1000],ml:['volume',1]};const a=units[m[2]],b=units[m[3]],v=Number(m[1]);if(a[0]!==b[0]||v>1e9)return;const k=a[1]/b[1],ans=fmt(v*k)+' '+m[3];return reply('Answer: '+ans+'. पहले दोनों units का relation देखो।',['1 '+m[2]+' = '+fmt(k)+' '+m[3],m[1]+' × '+fmt(k)+' = '+ans],ans);}
 if((m=q.match(/^(?:find |calculate )?area of (?:a )?triangle(?: with)?\s+base\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(cm|m)?[, ]+(?:and )?height\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(cm|m)?$/))){const a=Number(m[1]),b=Number(m[3]);if(a<=0||b<=0||m[2]&&m[4]&&m[2]!==m[4])return;const ans=fmt(a*b/2)+' '+(m[2]||m[4]||'units')+'²';return reply('Area = '+ans+'. Triangle का area उसी base और perpendicular height वाले rectangle का आधा होता है।',['Area = ½ × base × height','½ × '+a+' × '+b+' = '+ans],ans);}
 return;
}
export function quickMath(q:string):Answer|undefined{return sequenceAnswer(q)||extraMath(q)||expressionAnswer(q);}
