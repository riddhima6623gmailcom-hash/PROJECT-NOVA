import manifest from './full-film-manifest.json' with {type:'json'};
export const fullFilmDuration=manifest.durationSeconds;
/** Split only for repository transport; rejoin the byte-identical, already encoded MP4.
 * There is no re-render, transcoding or voice generation when opening this movie.
 */
export async function loadFilm(manifest:import('./starter-library').FilmManifest,note:(s:string)=>void,stop=()=>false):Promise<Blob>{
 let done=0;
 const digest=async(b:ArrayBuffer)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
 const parts=await Promise.all(manifest.parts.map(async part=>{
  if(stop())throw Error('Paused.');
  const res=await fetch(part.path,{signal:AbortSignal.timeout(60000)});
  if(!res.ok)throw Error('Full film download failed ('+res.status+'). Try again.');
  const bytes=await res.arrayBuffer();
  if(bytes.byteLength!==part.bytes||await digest(bytes)!==part.sha256)throw Error('Film part integrity check failed. Please retry.');
  if(stop())throw Error('Paused.');
  done+=part.bytes;note('Downloading completed movie · '+Math.round(done*100/manifest.bytes)+'%');
  return bytes;
 }));
 const blob=new Blob(parts,{type:'video/mp4'});
 if(blob.size!==manifest.bytes||await digest(await blob.arrayBuffer())!==manifest.sha256)throw Error('Incomplete film download.');
 return blob;
}

export function loadFullFilm(note:(s:string)=>void,stop=()=>false){return loadFilm(manifest,note,stop);}
