import base from './bulk-catalog.json';
import data from './syllabus-data.json';
import grammar from './grammar-catalog.json';
import { mergeRows, type Row } from './bulk-engine';
type Group=[number,string,string,string,[string|null,string,string|null,number][]];
const old=new Map((base.rows as Row[]).map(r=>[r.id,r]));
const expanded=(data.groups as Group[]).flatMap(([grade,subject,book,board,topics])=>topics.map(([savedId,chapter,title,order])=>{
  const topic=title||chapter;
  const id=savedId||'nova-'+grade+'-'+subject+'-'+book+'-'+topic;
  return {...old.get(id),id,grade,subject,book,board,chapter,topic,order,
    source:old.get(id)?.source||'Class '+grade+' '+subject+'; '+book+'; '+topic+'. Create an original accurate age-appropriate lesson with worked examples and practice. Verify the actual textbook edition. Do not reproduce textbook prose or invent literary details.'};
}));
export const builtInRows=mergeRows(mergeRows([],expanded),grammar);
export const scope=data.coverage.scope;
export const references=data.coverage.references;
const groups:Record<string,string[]>={
  Science:['Mathematics','Physics','Chemistry','Biology','Computer Science','Informatics Practices'],
  Commerce:['Accountancy','Business Studies','Economics','Mathematics','Applied Mathematics','Entrepreneurship','Informatics Practices'],
  Humanities:['History','Geography','Political Science','Economics','Psychology','Sociology','Applied Mathematics'],
  Common:['English','Hindi','Gujarati','Sanskrit','Physical Education']
};
export function streamSubjects(stream:string){return groups[stream]||[];}
/** Preserve imported data, but promote built-in chapter metadata for known ids. */
export function restoreRows(saved:Row[]){const built=new Set(builtInRows.map(r=>r.id.toLowerCase()));return mergeRows(builtInRows,saved.filter(r=>!built.has(r.id.toLowerCase())));}

