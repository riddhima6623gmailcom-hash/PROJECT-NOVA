import type {Story,Row,Draft} from './bulk-engine';
export type LessonLength='full'|'revision';
export const FULL_MIN=420,FULL_MAX=480;
export const spokenWords=(story:Story)=>story.scenes.reduce((n,s)=>n+s.narration.trim().split(/\s+/).length,0);
// A readiness hint only; actual decoded narration duration is checked before exporting.
export const likelyFull=(story:Story)=>spokenWords(story)>=820 && spokenWords(story)<=1450;
export const isFullDuration=(seconds:number)=>Number.isFinite(seconds)&&seconds>=FULL_MIN&&seconds<=FULL_MAX;
export const durationLabel=(seconds:number)=>Math.floor(Math.round(seconds)/60)+'m '+Math.round(seconds)%60+'s';
export class LessonLengthError extends Error { seconds:number;constructor(seconds:number){super('Narration is '+durationLabel(seconds)+', outside the required 7–8 minutes. Prepare a revised full script; your original draft and cached narration remain saved. Short revision export is a separate option.');this.name='LessonLengthError';this.seconds=seconds;} }
export function checkLength(seconds:number,length:LessonLength){if(length==='full'&&!isFullDuration(seconds))throw new LessonLengthError(seconds);}

/** Built-in full scripts can be ready before IndexedDB has restored any draft. */
export function pendingReadyRows(rows:Row[],drafts:Record<string,Draft|undefined>):Row[]{
 return rows.filter(row=>!drafts[row.id]?.video);
}
