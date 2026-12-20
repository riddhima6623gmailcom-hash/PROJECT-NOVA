import type {Row} from '../founder/bulk-engine';
import {readyPack} from '../founder/lesson-packs';
import {originalScripts} from '../founder/starter-library';
import {fractionMasterclass} from '../live-classroom/fraction-masterclass';
import {mathFor,fromStory} from '../live-classroom/studio-engine';
import {plantMasterclass} from '../live-classroom/plant-masterclass';
import {miniGrammar} from '../live-classroom/grammar-studio';
import {grammarExtension} from '../live-classroom/grammar-extension';
import {grammarComplete} from '../live-classroom/grammar-complete';
import {miniScience} from '../live-classroom/science-studio';
import {chapterPack} from '../live-classroom/chapter-packs';
import {socialPack} from '../live-classroom/social-studio';
import {mathExpansion} from '../live-classroom/math-expansion';
import {curriculumExtension} from '../live-classroom/curriculum-extension';
import {authoredQuestions,mathQuestions,questionsFromLesson,combineQuestions,type QuizQuestion} from './quiz-engine';
const cache=new Map<string,QuizQuestion[]>();
export function chapterQuestions(row:Row):QuizQuestion[]{
 const cached=cache.get(row.id);if(cached)return cached;
 const math=fractionMasterclass(row)||mathFor(row);
 const story=math?undefined:plantMasterclass(row)||originalScripts[row.id]||readyPack(row)||miniGrammar(row)||grammarExtension(row)||grammarComplete(row)||miniScience(row)||chapterPack(row)||socialPack(row)||mathExpansion(row)||curriculumExtension(row);
 const lesson=math||(story?fromStory(story):undefined);
 const result=combineQuestions(mathQuestions(row),authoredQuestions(row),lesson?questionsFromLesson(row,lesson):[]);
 cache.set(row.id,result);return result;
}
