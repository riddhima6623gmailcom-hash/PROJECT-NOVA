import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {subjectIndex,bookIndex,subjectLabel} from '../app/components/syllabus-index.ts';
const data=JSON.parse(fs.readFileSync(new URL('../app/founder/syllabus-data.json',import.meta.url),'utf8'));
const grammar=JSON.parse(fs.readFileSync(new URL('../app/founder/grammar-catalog.json',import.meta.url),'utf8'));
const rows=data.groups.flatMap(([grade,subject,book,board,items])=>items.map(([id,chapter,topic,order])=>({id:id||'nova-'+grade+'-'+subject+'-'+book+'-'+(topic||chapter),grade,subject,book,board,chapter,topic:topic||chapter,order,source:''}))).concat(grammar);
test('All grade/language pairs show the full configured syllabus, including pending grammar topics',()=>{
 for(let grade=1;grade<=12;grade++){
  const subjects=subjectIndex(rows,grade);
  for(const lang of ['Hindi','Gujarati','Sanskrit']){
   const list=subjects.find(x=>x.name===lang);
   const expected=rows.filter(r=>r.grade===grade&&r.subject===lang);
   assert.ok(list);
   assert.equal(list.topics.length,expected.length);
   assert.ok(list.topics.some(r=>r.id.startsWith('grammar-')));
   assert.equal(bookIndex(list.topics).flatMap(b=>b.topics).length,expected.length);
  }
 }
});
test('Subject index is independent of video readiness and book ordering is stable',()=>{
 const classSix=subjectIndex(rows,6);
 assert.ok(classSix.find(x=>x.name==='Hindi').topics.length>12);
 assert.equal(classSix[0].name,'Hindi');
 assert.equal(subjectLabel('Gujarati'),'Gujarati · ગુજરાતી');
 const books=bookIndex(classSix.find(x=>x.name==='Gujarati').topics);
 for(const b of books)for(let i=1;i<b.topics.length;i++)assert.ok((b.topics[i-1].order??Infinity)<=(b.topics[i].order??Infinity));
});
