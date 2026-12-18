import story from './full-beyond-earth.json' with {type:'json'};
/** The first full lesson's approved female audio is pre-synthesized locally.
 * Match exact narration text, so edited lessons never accidentally reuse an old voice.
 */
const paths=new Map(story.scenes.map((s,i)=>[s.narration,'/cinema/full-beyond-earth/scene-'+String(i).padStart(2,'0')+'.mp3']));
export async function prebuiltHindi(text:string):Promise<ArrayBuffer|undefined>{
 const path=paths.get(text);if(!path)return;
 const response=await fetch(path,{signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error('Pre-generated narration could not be downloaded. Retry; no model download is needed for this lesson.');
 return response.arrayBuffer();
}
