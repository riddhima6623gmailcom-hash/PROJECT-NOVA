import type {Story} from './bulk-engine';
import lessons from './starter-lessons.json';
import films from './starter-films.json';
import full from './full-film-manifest.json';
export type FilmManifest={durationSeconds:number;bytes:number;sha256:string;parts:{path:string;bytes:number;sha256:string}[]};
export const readyFilms:Record<string,FilmManifest>={'class6-Science-Beyond Earth':full,...films};
export const originalScripts:Record<string,Story>=Object.fromEntries(lessons.map(l=>[l.id,l.story as Story]));
