import type {Story} from './bulk-engine';
import lessons from './starter-lessons.json';
import films from './starter-films.json';
import grammar from './grammar-lessons.json';
import full from './full-film-manifest.json';
export type FilmManifest={revision?:string;durationSeconds:number;bytes:number;sha256:string;parts:{path:string;bytes:number;sha256:string}[]};
// Treat the generated catalog as data, not a giant inferred union of chapter-specific keys.
type StoredLesson={id:string;story:Story};
const filmCatalog=films as unknown as Record<string,FilmManifest>;
const lessonCatalog=lessons as unknown as StoredLesson[];
const grammarCatalog=grammar as unknown as StoredLesson[];
export const readyFilms:Record<string,FilmManifest>={'class6-Science-Beyond Earth':full,...filmCatalog};
export const originalScripts:Record<string,Story>=Object.fromEntries([...grammarCatalog,...lessonCatalog].map(l=>[l.id,l.story] as const));

