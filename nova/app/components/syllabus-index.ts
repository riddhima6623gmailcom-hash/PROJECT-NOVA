import type { Row } from '../founder/bulk-engine';

const languageLabels:Record<string,string>={Hindi:'Hindi · हिंदी',Gujarati:'Gujarati · ગુજરાતી',Sanskrit:'Sanskrit · संस्कृत',English:'English'};
const priority=['Hindi','Gujarati','Sanskrit','English','Mathematics','Science','Social Science'];
export function subjectLabel(subject:string){return languageLabels[subject]||subject;}
export function subjectIndex(rows:readonly Row[],grade:number){
 const result=new Map<string,Row[]>();
 for(const row of rows)if(row.grade===grade){const values=result.get(row.subject)||[];values.push(row);result.set(row.subject,values);}
 const rank=(s:string)=>{const n=priority.indexOf(s);return n<0?priority.length:n;};
 return [...result.entries()].sort(([a],[b])=>rank(a)-rank(b)||a.localeCompare(b)).map(([name,topics])=>({name,topics}));
}
export function bookIndex(rows:readonly Row[]){
 const result=new Map<string,Row[]>();
 for(const r of rows){const key=r.book||'Additional topics';const values=result.get(key)||[];values.push(r);result.set(key,values);}
 return [...result.entries()].map(([name,topics])=>({name,topics:[...topics].sort((a,b)=>(a.order??Number.MAX_SAFE_INTEGER)-(b.order??Number.MAX_SAFE_INTEGER))}));
}
