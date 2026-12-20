import {schoolKnowledge} from '../live-classroom/school-knowledge.ts';
import {advancedMath} from '../live-classroom/advanced-math.ts';
import {schoolMath} from '../live-classroom/school-math.ts';
import {quickMath} from '../live-classroom/quick-math.ts';
import {conceptAnswer} from '../live-classroom/concept-answer.ts';
import {noAnswer,type Answer} from '../live-classroom/studio-engine.ts';
export function answerAcademicQuestion(raw:string,grade:number,subject:string,previous?:Answer):Answer{
 const q=raw.trim().slice(0,1600);
 if(!q)return noAnswer();
 const known=schoolKnowledge(q,subject,grade,previous);
 if(known)return known;
 if(/\d/.test(q)){const exact=advancedMath(q)||quickMath(q)||schoolMath(q);if(exact)return exact;}
 return conceptAnswer(q,subject)||noAnswer();
}
