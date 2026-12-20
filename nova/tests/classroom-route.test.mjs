import test from 'node:test';
import assert from 'node:assert/strict';
import {classroomPath,readClassroomRoute} from '../app/live-classroom/classroom-route.ts';
test('home classroom link selects grade 1–12 and cannot become an external URL',()=>{
 for(let grade=1;grade<=12;grade++){const path=classroomPath(String(grade));assert.match(path,/^\/live-classroom\?grade=/);assert.equal(readClassroomRoute(path.split('?')[1]).grade,grade)}
 assert.equal(classroomPath('College'),'/live-classroom?grade=6');assert.equal(classroomPath('https://evil.example'),'/live-classroom?grade=6');
});
test('lesson and notes share same-site deep links, including Gujarati and punctuation',()=>{
 for(const mode of ['class','video','notes']){const path=classroomPath(6,'ગુજરાતી & fractions / 1',mode);const route=readClassroomRoute(path.split('?')[1]);assert.deepEqual(route,{grade:6,topic:'ગુજરાતી & fractions / 1',mode});}
 assert.equal(readClassroomRoute('?grade=13&mode=hacked').grade,6);
 assert.equal(readClassroomRoute('?grade=13&mode=hacked').mode,'class');
});
