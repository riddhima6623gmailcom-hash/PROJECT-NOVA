import test from 'node:test';
import assert from 'node:assert/strict';
import {afterTeacherAudio,thinkingTimeMs,questionNarration,answerNarration,wavEnvelope,envelopeAt,mouthFromCue} from '../app/live-classroom/classroom-playback.ts';
import {hindiSpeakerId,wavPCM} from '../app/founder/indic-hindi.ts';
import {preferredVoice,voiceGender} from '../app/live-classroom/voice-plan.ts';
import {teachers} from '../app/live-classroom/lesson-engine.ts';

test('All four teachers select their true trained Hindi voice ID, founder default stays female',()=>{
 assert.equal(hindiSpeakerId(),2);
 for(const t of teachers)assert.equal(hindiSpeakerId(t.gender),t.gender==='male'?3:2,t.name);
 assert.notEqual(hindiSpeakerId('female'),hindiSpeakerId('male'));
});
test('Gender-matched installed voices win over opposite gender and unknown voices',()=>{
 const voices=[{name:'Microsoft Swara Natural',lang:'hi-IN'},{name:'Microsoft Hemant',lang:'hi-IN'},{name:'Google हिन्दी',lang:'hi-IN'}];
 assert.equal(preferredVoice(voices,'hi-IN','male').name,'Microsoft Hemant');
 assert.equal(preferredVoice(voices,'hi-IN','female').name,'Microsoft Swara Natural');
 assert.equal(preferredVoice([voices[0]],'hi-IN','male'),undefined);
 assert.equal(voiceGender('Google हिन्दी'),undefined);
});
test('Single play can traverse all sections, including practice, and finish without next clicks',()=>{
 const practice={question:'What is 2 + 3?',answer:'5',options:['4','5','6']};
 const steps=[undefined,practice,undefined,practice];let index=0,stage='lesson',events=[];
 for(let count=0;count<20;count++){
  const action=afterTeacherAudio(stage,steps[index],index===steps.length-1);events.push(action);
  if(action==='question')stage='question';
  else if(action==='think'){assert.ok(thinkingTimeMs(steps[index])>0);stage='answer';}
  else if(action==='next'){index++;stage='lesson';}
  else if(action==='finish')break;
 }
 assert.deepEqual(events,['next','question','think','next','next','question','think','finish']);
 assert.match(questionNarration(practice),/What is 2 \+ 3/);assert.match(answerNarration(practice),/5/);
 assert.equal(afterTeacherAudio('thinking',practice,false),'wait');
});
test('WAV lip movement follows speech amplitude and closes during the real silence',()=>{
 const loud=new Float32Array(2400).map((_,i)=>.25*Math.sin(i*.2));
 const silence=new Float32Array(2400);
 const e=wavEnvelope(wavPCM([loud,silence]));assert.ok(e);
 assert.ok(envelopeAt(e,.04)>.15);assert.equal(envelopeAt(e,.31),0);
 assert.equal(wavEnvelope(new ArrayBuffer(44)),null);
 assert.equal(mouthFromCue({started:0,at:100,duration:250,boundary:true},600),0);
 assert.ok(mouthFromCue({started:0,at:100,duration:250,boundary:true},200)>0);
});
