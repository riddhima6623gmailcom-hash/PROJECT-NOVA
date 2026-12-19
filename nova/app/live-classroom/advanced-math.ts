import type {Answer} from './studio-engine.ts';
const fmt=(x:number)=>String(Number(x.toPrecision(11)));
const out=(summary:string,steps:string[],example:string,followUp='Try a similar example by changing one value.'):Answer=>({summary,steps,example,followUp,source:'NOVA'});
const normal=(s:string)=>s.replace(/²/g,'^2').replace(/³/g,'^3').normalize('NFKC').toLowerCase().replace(/[०-९]/g,c=>String(c.charCodeAt(0)-0x966)).replace(/[૦-૯]/g,c=>String(c.charCodeAt(0)-0xae6)).replace(/[−–]/g,'-').replace(/×/g,'*').replace(/÷/g,'/').replace(/²/g,'^2').replace(/³/g,'^3').replace(/[?।!]+$/,'').trim();
const gcd=(a:number,b:number)=>{a=Math.abs(a);b=Math.abs(b);while(b){const r=a%b;a=b;b=r;}return a;};
// A bounded parser for real polynomials of degree at most two, in x. No eval.
type Poly=[number,number,number];
export function parsePolynomial(s:string):Poly|undefined{
 const t=s.replace(/\s+/g,'').replace(/(\d|\))(?=x|\()/g,'$1*').replace(/x(?=\()/g,'x*');
 if(t.length>150||!/^[-+\d.x*/^()]+$/.test(t))return;
 const tokens=t.match(/\d+(?:\.\d+)?|\.\d+|x|[-+*/^()]/g);if(!tokens||tokens.join('')!==t||tokens.length>60)return;
 const ts=tokens;let i=0;
 const add=(a:Poly,b:Poly,sign=1):Poly=>[a[0]+sign*b[0],a[1]+sign*b[1],a[2]+sign*b[2]];
 function mul(a:Poly,b:Poly):Poly{if(a[2]*b[1]+a[1]*b[2]!==0||a[2]*b[2]!==0)throw Error();return [a[0]*b[0],a[0]*b[1]+a[1]*b[0],a[0]*b[2]+a[1]*b[1]+a[2]*b[0]];}
 function atom():Poly{const tok=ts[i++];let r:Poly;if(tok==='('){r=sum();if(ts[i++]!==')')throw Error();}else if(tok==='x')r=[0,1,0];else if(tok&&/^\d+(?:\.\d+)?$|^\.\d+$/.test(tok))r=[Number(tok),0,0];else throw Error();if(ts[i]==='^'){i++;const p=Number(ts[i++]);if(!Number.isInteger(p)||p<0||p>2)throw Error();if(p===0){if(r.every(n=>n===0))throw Error();r=[1,0,0];}else if(p===2)r=mul(r,r);}return r;}
 function signed():Poly{if(ts[i]==='+'||ts[i]==='-'){const sign=ts[i++]==='+'?1:-1;return signed().map(n=>n*sign) as Poly;}return atom();}
 function product():Poly{let a=signed();while(ts[i]==='*'||ts[i]==='/'){const op=ts[i++],b=signed();if(op==='*')a=mul(a,b);else{if(b[1]||b[2]||b[0]===0)throw Error();a=a.map(n=>n/b[0]) as Poly;}}return a;}
 function sum():Poly{let a=product();while(ts[i]==='+'||ts[i]==='-'){const sign=ts[i++]==='+'?1:-1;a=add(a,product(),sign);}return a;}
 try{const a=sum();if(i!==ts.length||a.some(n=>!Number.isFinite(n)||Math.abs(n)>1e9))return;return a;}catch{return;}
}
const polyText=(p:Poly)=>{let s='';for(const i of [2,1,0]){const a=p[i];if(!a)continue;const sign=a<0?' - ':s?' + ':'',term=i===0?fmt(Math.abs(a)):(Math.abs(a)===1?'':fmt(Math.abs(a)))+(i===2?'x²':'x');s+=sign+term;}return s.trim()||'0';};
function equation(q:string):Answer|undefined{
 const clean=q.replace(/^(?:solve(?: for x)?|find x|find the roots of|find roots of|find zeros of|find the zeros of|find)\s*[: ]*/,'');
 const [left,right,...rest]=clean.split('=');if(rest.length||!left?.includes('x')&&!right?.includes('x'))return;
 const a=parsePolynomial(left),b=parsePolynomial(right||'0');if(!a||!b)return;
 // Without "=" only explicit roots/zeros requests imply an equation.
 if(right===undefined&&!/roots|zeros/.test(q))return;
 const p=a.map((x,i)=>x-b[i]) as Poly,[c,d,e]=p;const steps=['Move all terms to one side: '+polyText(p)+' = 0'];
 if(Math.abs(e)<1e-12){if(Math.abs(d)<1e-12)return out(Math.abs(c)<1e-12?'Both sides are identical. Every real x is a solution.':'No solution. The x terms cancel and the constants disagree.',steps,Math.abs(c)<1e-12?'All real x':'No solution');const x=-c/d;steps.push(fmt(d)+'x = '+fmt(-c),'Divide by '+fmt(d)+': x = '+fmt(x));return out('Answer: x = '+fmt(x)+'. Keep both sides balanced, then isolate x.',steps,'x = '+fmt(x));}
 const D=d*d-4*e*c;steps.push('a = '+fmt(e)+', b = '+fmt(d)+', c = '+fmt(c),'Discriminant b² − 4ac = '+fmt(D));if(D<0)return out('No real roots because the discriminant is negative. A quadratic can have complex roots.',[''+steps[0],steps[1],steps[2]],'No real roots');
 const r1=(-d+Math.sqrt(D))/(2*e),r2=(-d-Math.sqrt(D))/(2*e);steps.push('x = (−b ± √D)/(2a)','x = ('+fmt(-d)+' ± √'+fmt(D)+') / '+fmt(2*e));
 const roots=D===0?'x = '+fmt(r1):'x = '+[r1,r2].sort((a,b)=>a-b).map(fmt).join(' or ');steps.push(D===0?'Repeated root: '+fmt(r1):'Check both roots in the original equation.');
 return out('Answer: '+roots+(D>0&&!Number.isInteger(Math.sqrt(D))?' (approximate)':'')+'. We use the quadratic formula after putting the equation in standard form.',steps,roots);
}
export function advancedMath(raw:string):Answer|undefined{
 const q=normal(raw);let m:RegExpMatchArray|null;
 if(q.length>250)return;
 // Run only when the query actually contains an equation or an explicit roots/zeros request.
 if(q.includes('=')&&q.includes('x')||/^(?:find (?:the )?(?:roots|zeros) of)/.test(q)){const r=equation(q);if(r)return r;}
 if((m=q.match(/^(?:expand|simplify|factorise|factorize|factor) (.+)$/))&&m[1].includes('x')){
  const p=parsePolynomial(m[1]);if(p&&!/^(?:factorise|factorize|factor)/.test(q))return out('Simplified expression: '+polyText(p)+'. Use distributive multiplication and combine like terms.',['Expand brackets one factor at a time.','Collect x², x and constant terms.'],polyText(p));
  if(p&&/^(?:factorise|factorize|factor)/.test(q)&&p[2]===1){const D=p[1]**2-4*p[0];if(D>=0&&Number.isInteger(Math.sqrt(D))){const a=(-p[1]+Math.sqrt(D))/2,b=(-p[1]-Math.sqrt(D))/2;if(Number.isInteger(a)&&Number.isInteger(b)){const fac=(r:number)=>r===0?'x':'(x '+(r>0?'−':'+')+' '+Math.abs(r)+')',ans=fac(a)+fac(b);return out('Factorised: '+ans, ['Find two integers with sum '+fmt(p[1])+' and product '+fmt(p[0])+'.','Choose '+fmt(-a)+' and '+fmt(-b)+'.','Multiply the factors to check.'],ans);}}}
 }
 if((m=q.match(/^(?:find |calculate |what is )?(hcf|gcd|highest common factor|lcm|least common multiple) (?:of )?(\d+(?:\s*(?:,|and|&)\s*\d+){1,5})$/))){
  const values=m[2].split(/\s*(?:,|and|&)\s*/).map(Number);if(values.some(n=>n<1||n>1000000))return;const hcf=/hcf|gcd|highest/.test(m[1]);let ans=values[0];const steps:string[]=[];for(const b of values.slice(1)){const a=ans,h=gcd(a,b);if(hcf){let x=a,y=b;while(y){steps.push(x+' = '+y+' × '+Math.floor(x/y)+' + '+(x%y));[x,y]=[y,x%y];}ans=h;}else{ans=a/h*b;if(!Number.isSafeInteger(ans)||ans>1e12)return;steps.push('LCM('+a+', '+b+') = '+a+' × '+b+' / '+h+' = '+ans);}}return out((hcf?'HCF':'LCM')+' = '+ans+'. '+(hcf?'Use Euclid’s division method.':'Divide the product by the HCF.'),steps.slice(0,12),String(ans));
 }
 if((m=q.match(/^(?:is )?(\d{1,8}) (?:a )?prime(?: number)?$/))){const n=Number(m[1]);if(n<2)return out(n+' is not prime. A prime must have exactly two positive factors.',[n===1?'1 has only one factor.':'0 is divisible by every nonzero integer.'],'Not prime');let div=0;for(let i=2;i*i<=n;i++)if(n%i===0){div=i;break;}return out(div?n+' is composite (not prime).':n+' is prime.',div?[n+' = '+div+' × '+n/div]:['No integer factor from 2 to '+Math.floor(Math.sqrt(n))+' divides it exactly.'],div?'Composite':'Prime');}
 if((m=q.match(/^(?:find |list |what are (?:the )?)?factors of (\d{1,7})$/))){const n=Number(m[1]);if(n<1)return;const vals:number[]=[],pairs:string[]=[];for(let i=1;i*i<=n;i++)if(n%i===0){vals.push(i);if(i!==n/i)vals.push(n/i);pairs.push(i+' × '+n/i+' = '+n);}return out('Factors of '+n+' are '+vals.sort((a,b)=>a-b).join(', ')+'.',pairs.slice(0,12),vals.join(', '));}
 if((m=q.match(/^(?:find |calculate |what is )?(sin|cos|tan)\s*\(?\s*(0|30|45|60|90)\s*(?:°|degrees?)?\s*\)?$/))){const angle=Number(m[2]),idx=[0,30,45,60,90].indexOf(angle),table:Record<string,string[]>={sin:['0','1/2','√2/2','√3/2','1'],cos:['1','√3/2','√2/2','1/2','0'],tan:['0','√3/3','1','√3','undefined']};const a=table[m[1]][idx];return out(m[1]+' '+angle+'° = '+a+'. This is a standard exact trigonometric value.',['Use a right triangle for 30°,45°,60° or the unit circle definition.',m[1]==='tan'?'tan θ = sin θ/cos θ.':'Use opposite/hypotenuse for sin and adjacent/hypotenuse for cos in right triangles.'],a);}
 if((m=q.match(/^(?:find |calculate )?(?:area|circumference|perimeter) of (?:a )?circle(?: with)?\s+(radius|diameter)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?$/))){const r=Number(m[2])/(m[1]==='diameter'?2:1);if(!r||r>1e7)return;const isArea=q.includes('area'),exact=isArea?r*r:2*r,unit=m[3]||'units';const a=fmt(exact)+'π '+unit+(isArea?'²':'');return out((isArea?'Area':'Circumference')+' = '+a+' (approximately '+fmt(exact*Math.PI)+').',['Radius = '+fmt(r)+' '+unit,isArea?'Area = πr²':'Circumference = 2πr',a],a);}
 if((m=q.match(/^(?:find |calculate )?volume of (?:a )?(cube|cuboid|cylinder|sphere)(?: with)?\s+(?:side|radius|length)?\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?(?:[, ]+(?:and )?(?:width|height)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?)?(?:[, ]+(?:and )?height\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?)?$/))){
  const a=Number(m[2]),b=m[4]?Number(m[4]):undefined,c=m[6]?Number(m[6]):undefined,units=[m[3],m[5],m[7]].filter(Boolean);if(a<=0||a>1e5||new Set(units).size>1)return;const u=(units[0]||'units')+'³';let formula='',v=0,pi=false;
  if(m[1]==='cube'&&b===undefined){formula='side³';v=a**3;}else if(m[1]==='cuboid'&&b&&c){formula='length × width × height';v=a*b*c;}else if(m[1]==='cylinder'&&b&&c===undefined){formula='πr²h';v=a*a*b;pi=true;}else if(m[1]==='sphere'&&b===undefined){formula='4πr³/3';v=4*a**3/3;pi=true;}else return;
  const result=fmt(v)+(pi?'π':'')+' '+u;return out('Volume = '+result+'. Use cubic units.',['Volume formula: '+formula,'Substitute the given dimensions: '+[a,b,c].filter(x=>x!==undefined).join(', '),result],result);
 }
 if((m=q.match(/^(?:find |calculate )?(?:the )?(?:speed|average speed)(?: of (?:a )?[a-z ]+)?\s*(?:when|if|:)?\s*distance\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(km|m)[, ]+(?:and )?time\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(hours?|h|minutes?|min|seconds?|s)$/))){const distance=Number(m[1]),time=Number(m[3]);if(!time||distance>1e9)return;const unit=m[2]+'/'+(m[4].startsWith('h')?'h':m[4].startsWith('m')?'min':'s'),ans=fmt(distance/time)+' '+unit;return out('Average speed = '+ans+'. Total distance divided by total time.',['Speed = distance / time',m[1]+' / '+m[3]+' = '+ans],ans);}
 if((m=q.match(/^(?:find |calculate )?(?:the )?simple interest\s*(?:on|:)?\s*(?:principal\s*[:=]?\s*)?(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*(?:at|,?\s*rate\s*[:=]?)\s*(\d+(?:\.\d+)?)\s*%\s*(?:per annum\s*)?(?:for|,?\s*time\s*[:=]?)\s*(\d+(?:\.\d+)?)\s*years?$/))){const p=Number(m[1]),r=Number(m[2]),t=Number(m[3]),si=p*r*t/100;if(!Number.isFinite(si)||si>1e12)return;return out('Simple interest = '+fmt(si)+'. This is a school calculation assuming the stated annual rate.',['SI = P × R × T / 100',p+' × '+r+' × '+t+' / 100 = '+fmt(si),'Final amount = '+fmt(p+si)],fmt(si));}
 // Common word problems whose mathematical operation is explicit, not guessed from arbitrary prose.
 if((m=q.match(/^(?:(?:a|one|the)\s+)?(?:[a-z]+ )?(?:costs?|is priced at)\s*(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)\s*(?:each)?[,. ]+(?:what is |find |calculate )?(?:the )?(?:cost|price) of (\d+)\b(?: [a-z ]+)?$/))){const a=Number(m[1]),b=Number(m[2]);if(a*b>1e12)return;return out('Total cost = '+fmt(a*b)+'. Multiply cost of one item by number of identical items.',[fmt(a)+' × '+b+' = '+fmt(a*b)],fmt(a*b));}
 if((m=q.match(/^(?:find |calculate )?(?:the )?(?:discount(?:ed price)?|sale price|price after discount)\s*(?:on|:)?\s*(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)\s*(?:with|at|,)?\s*(\d+(?:\.\d+)?)\s*%\s*(?:off|discount)?$/))){const p=Number(m[1]),r=Number(m[2]);if(p<0||r>100||p>1e9)return;const off=p*r/100;return out('Discount = '+fmt(off)+'; final price = '+fmt(p-off)+'.',['Discount = '+p+' × '+r+'/100 = '+fmt(off),'Final price = '+p+' − '+fmt(off)+' = '+fmt(p-off)],fmt(p-off));}
 return;
}
