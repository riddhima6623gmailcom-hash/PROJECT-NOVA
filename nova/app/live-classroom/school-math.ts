import type {Answer} from './studio-engine';
const fmt=(n:number)=>String(Number(n.toPrecision(10)));
const make=(summary:string,steps:string[],example?:string):Answer=>({summary,steps,example,followUp:'Want to try a similar question? Change one number and check the method.',source:'NOVA'});
/** Exact bounded arithmetic patterns. Reject ambiguous units and questions rather than guess. */
export function schoolMath(raw:string):Answer|undefined{
 const q=raw.toLowerCase().replace(/[०-९]/g,c=>String(c.charCodeAt(0)-0x966)).replace(/−|–/g,'-').replace(/×/g,'*').trim().replace(/[?!。]+$/,'');
 const n='(-?\\d{1,8}(?:\\.\\d{1,5})?)';let m:RegExpMatchArray|null;
 const match=(s:string)=>q.match(new RegExp(s,'i'));
 const f=(v:string)=>Number(v);
 if((m=match('^(?:what is |calculate |find )?'+n+'\\s*(?:%|percent)\\s*(?:of|ka|का)\\s*'+n+'$'))){const a=f(m[1]),b=f(m[2]);return make('Percent means out of 100. First convert '+a+'% into a fraction, then multiply by '+b+'.',[''+a+'% = '+a+'/100','('+a+'/100) × '+b+' = '+fmt(a*b/100)],fmt(a*b/100));}
 if((m=match('^(?:find |calculate )?(?:square root of |sqrt\\s*\\(?)'+n+'\\)?$'))){const a=f(m[1]);if(a<0)return make('A negative number has no real square root.',['A real number squared cannot be negative.']);const r=Math.sqrt(a);return make('Square root asks which non-negative number, when multiplied by itself, gives '+a+'.',[Number.isInteger(r)?r+' × '+r+' = '+a:'√'+a+' ≈ '+fmt(r)],'√'+a+' = '+fmt(r));}
 if((m=match('^(?:find |calculate )?(square|cube) of '+n+'$'))){const a=f(m[2]),p=m[1]==='square'?2:3,r=a**p;return make('A '+m[1]+' is repeated multiplication.',[Array(p).fill(a).join(' × ')+' = '+fmt(r)],a+'^'+p+' = '+fmt(r));}
 if((m=match('^(?:solve |calculate |evaluate )?'+n+'\\s*\\^\\s*(\\d{1,2})$'))){const a=f(m[1]),b=f(m[2]);if(b>12||!Number.isFinite(a**b))return;if(a===0&&b===0)return make('Zero raised to zero is not defined in this school exercise.',['The zero-exponent rule assumes a nonzero base.']);return make('An exponent tells us how many times to multiply the base by itself.',[b===0?'Any nonzero base raised to 0 is 1.':Array(b).fill(a).join(' × '),a+'^'+b+' = '+fmt(a**b)],a===0&&b===0?'0^0 is not defined in this school exercise.':fmt(a**b));}
 // Linear equations with one x term and one constant on each side, or a single constant.
 const eq=q.replace(/^(?:solve(?: for x)?|find x|find)\s*[: ]*/,'').replace(/\s+/g,'');
 if(/^[\d.x+=-]+$/.test(eq)&&eq.includes('x')&&eq.split('=').length===2){
  function side(s:string):[number,number]|undefined{const terms=s.match(/[+-]?[^+-]+/g);if(!terms||terms.join('')!==s||terms.length>4)return;let a=0,b=0;
   for(const t of terms){if(/^[+-]?(?:\d+(?:\.\d+)?)?x$/.test(t)){const c=t.slice(0,-1);a+=c===''||c==='+'?1:c==='-'?-1:Number(c);}else if(/^[+-]?\d+(?:\.\d+)?$/.test(t))b+=Number(t);else return;}
   return [a,b];}
  const [left,right]=eq.split('='),l=side(left),r=side(right);if(l&&r&&[...l,...r].every(v=>Number.isFinite(v)&&Math.abs(v)<1e9)){const a=l[0]-r[0],b=r[1]-l[1];
   if(a===0)return make(b===0?'Both sides are identical. Every real x is a solution.':'The x terms cancel but the constants disagree. No solution.',['Collect x terms: 0x = '+fmt(b)]);
   const x=b/a;return make('We want x alone. Do the same operation on both sides so the equation stays balanced.',[left+' = '+right,'Collect x terms on the left and constants on the right: '+fmt(a)+'x = '+fmt(b),'Divide both sides by '+fmt(a)+': x = '+fmt(x),'Check: left = '+fmt(l[0]*x+l[1])+'; right = '+fmt(r[0]*x+r[1])],'x = '+fmt(x));
  }
 }
 if((m=match('^(?:find |calculate )?(?:mean|average)(?: of)?\\s+([-\\d., ]+)$'))){const vals=m[1].split(/[, ]+/).filter(Boolean).map(Number);if(vals.length<2||vals.length>30||vals.some(v=>!Number.isFinite(v)||Math.abs(v)>1e9))return;const sum=vals.reduce((a,b)=>a+b,0);return make('Mean is the total divided by how many values we have.',[vals.join(' + ')+' = '+fmt(sum),'There are '+vals.length+' values.',fmt(sum)+' ÷ '+vals.length+' = '+fmt(sum/vals.length)],fmt(sum/vals.length));}
 if((m=match('^(?:find |calculate )?(area|perimeter) of (?:a )?rectangle(?: with)?(?: length)?[ :=]*'+n+'(?:\\s*(?:cm|m))?[, ]+(?:and )?(?:width|breadth)?[ :=]*'+n+'(?:\\s*(?:cm|m))?$'))){
  const a=f(m[2]),b=f(m[3]);if(a<=0||b<=0)return;const usesCM=/\bcm\b/.test(q),usesM=/\bm\b/.test(q);if(usesCM&&usesM)return;const unit=usesCM?' cm':usesM?' m':' units';const isArea=m[1]==='area';return make(isArea?'Area measures the space inside a rectangle.':'Perimeter is the distance around its edge.',[isArea?'Area = length × width':'Perimeter = 2 × (length + width)',isArea? a+' × '+b+' = '+fmt(a*b):'2 × ('+a+' + '+b+') = '+fmt(2*(a+b))],fmt(isArea?a*b:2*(a+b))+unit+(isArea?' squared':''));
 }
 if((m=match('^(?:find |calculate )?(area|perimeter) of (?:a )?square(?: with)?(?: side)?[ :=]*'+n+'(?:\\s*(cm|m))?$'))){const a=f(m[2]);if(a<=0)return;const area=m[1]==='area',unit=m[3]||'units';return make(area?'All sides of a square are equal. Its area is side multiplied by side.':'A square has four equal sides.',[area?'Area = side × side':'Perimeter = 4 × side',area?a+' × '+a+' = '+fmt(a*a):'4 × '+a+' = '+fmt(4*a)],fmt(area?a*a:4*a)+' '+unit+(area?' squared':''));}
 return;
}
