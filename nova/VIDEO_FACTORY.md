# NOVA Automatic Bulk Video Factory

The existing Founder Studio remains available. Open **Founder Studio → NOVA Automatic Bulk Video Factory** after founder login. Select a class/subject or all visible lessons. Select video rows, then Generate & render selected videos. The queue records one scene at a time in a desktop browser, and stores completed videos, lesson drafts and reusable scene audio in IndexedDB. Pause stops after the current request/scene. Keep the tab visible during rendering.

## Content coverage
- Class 6 has 81 starter topics across eight subject areas and two imported Fractions storyboards.
- This is a starter catalog, not a verified complete NCERT/CBSE or other board syllabus. Class 1–12 catalog import and custom chapter entries are supported. Review chapter lists against the specific board/textbook before producing or approving a lesson.
- For missing scripts, the existing configured Gemini API is used only when the founder confirms use of free quota. The new bulk script prompt targets about 8–9 minutes, not a guaranteed exact duration. The original single lesson API response is unchanged.
- The default bulk narrator uses the local server-side eSpeak-NG WASM synthesizer (synthetic Hindi voice; no paid TTS API/key required). Existing optional AI voice consumes existing provider quota. No paid plan is activated; existing hosting and storage limits still apply. The eSpeak-NG package is GPL-3.0-or-later; its source/license are available at https://github.com/ianmarmour/espeak-ng.js and via the package. Do not remove dependency license notices.
- Video recording produces browser-supported WebM or MP4. Actual duration depends on the narration. Prepared storyboards are drafts, not automatically approved.

## Student publishing
A migration is provided at `supabase/migrations/20261218_nova_video_academy.sql`. Apply it only to the existing NOVA project after confirming `nova_founder_stats()` rejects non-founders. It creates a dedicated storage bucket and public approved-video index with founder-only mutations. It changes no existing table. Existing Supabase credentials are reused. No new project is required. Verify RLS with an ordinary account before real publishing. Approved videos up to 45 MiB can be uploaded after explicit founder approval; students see the library at /video-academy (also linked from NOVA Academy). Do not publish private or unverified content.

## Verification
`npm ci`, `npm run build`, and tests with Node 22+ via `node --test tests/bulk-engine.test.mjs`. A production build and catalog validation tests were run. Live deployment, real founder authorization, voice quota and Supabase RLS/publishing remain environment-specific checks.


## Enhanced Hindi teacher voice and lesson notes
The default bulk voice is now an experimental browser-local neural Hindi voice (Kokoro-82M-v1.0 ONNX, Apache 2.0; model source: https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX). The existing authenticated free-voice endpoint prepares Hindi phonemes; the downloaded neural model creates audio in the browser. The first download requires internet and may take several minutes, and synthesis is device-dependent. No paid TTS service is used. The basic robotic voice and existing optional AI provider remain available. Preview the voice before rendering; if an existing video is unsatisfactory, review it and select Re-render with selected voice. A successful replacement invalidates the local approval; a failed replacement retains the old video.
The two saved Fractions scripts now use Devanagari Hindi and have original, structured study notes and practice questions. New draft generation requests matching notes and questions in the same response; older drafts without a structured study object show a storyboard-derived revision outline. The founder can download printable HTML notes and save as PDF using the browser print dialog. Student-facing note publication still requires the existing NOVA database integration to be configured and verified. Subject headings group topics, with per-subject selection.

## Class 1–12 catalog update (2026–27)
The preloaded index now includes 1,495 entries across Classes 1–12. Subjects are grouped with book headings, grade, search, ready-only filter and Science/Commerce/Humanities/Common filters for grades 11–12. It is a broad core-book and common-elective catalog, **not certification that every possible CBSE language, skill subject, advanced option, school-specific elective or textbook passage is covered**. The included reference list identifies chapter indexes and official curriculum starting points. Compare the specific school edition and examinable portions:
- NCERT textbook publication list: https://www.ncert.nic.in/list-publication.php?ln=en
- NCERT transition advisory: https://www.ncert.nic.in/pdf/announcement/notices/Advisory_ncertbooks.pdf
- CBSE 2026–27: https://cbseacademic.nic.in/curriculum_2027.html
- Chapter metadata cross-references for grades 1–9: https://bemahan.com/blog/class-1-ncert-syllabus-2026-27 (same pattern for grades 2–9); Class 8 English pieces: https://philoid.com/ncert/book/hepr1

The original Class 6 row identifiers are preserved, including the seven Fractions parts. The previous 2 detailed Fractions scripts and additional original free **short concept revision drafts** cover all core Class 6 mathematics entries and at least one topic in every other grade. They contain Hindi narration, notes and practice questions; they are not all full 8–9 minute chapter scripts. Diagrams are concept illustrations/examples, not a guarantee of custom animation for every scene. New renders show actual narration duration. With free-provider consent off, the queue renders only existing drafts and reports skipped unprepared topics; it never requests the existing AI script API for them. The optional provider remains available for missing scripts, subject to actual free quota. No videos are pre-rendered for all grades.
Founder can attach a replacement MP4/WebM to a ready lesson, review and explicitly approve it for publishing. To store notes alongside public student videos, apply 20261218_nova_video_study_notes.sql after the existing video academy migration **on NOVA's actual database only**. Neither migration is automatically applied. The student library still reads previous video-only rows. Unpublish removes the index row, then attempts to clean up its storage object, retaining the local lesson. Verify live role authorization and storage policy before student publishing. No new paid services or plans.

## Fast export and resume
Pause the active queue before refreshing. Choose **Resume unfinished** to select ready lessons without a saved video; completed videos and scene audio remain in this browser's existing IndexedDB. The default fast export uses WebCodecs (VP8/Opus WebM), 720p at 6 fps for teaching diagrams, and the complete original narration. It does not use a real-time recording clock. For smoother animation or browsers without WebCodecs support, select compatibility mode (the original recording path). Fast export and neural inference speed remain device dependent. Neural narration attempts WebGPU when supported, falls back to local CPU if necessary, and can use up to four WASM threads on the isolated founder page. No new paid service is used. Preview, review, notes, download and explicit founder approval remain available.

## Cinematic preview and subject revision notes
The new founder-only Cinematic Studio contains a ready-to-play original Class 6 Science preview, **Beyond Earth — A Journey into Space** (about 42 seconds, 720p/15 fps with Hindi Kokoro neural narration, camera animation on original AI-generated astronomy artwork, a quiet original synthesized music bed, and a recap). It is a style trial, **not** a full Beyond Earth chapter or a fully generated 3D film. Download and preview without rendering or import it as its own supplemental draft for explicit founder approval. The existing chapter catalog, browser cache and old video workflows remain unchanged. No student publishes automatically.

The preview can be rebuilt locally with `scripts/synthesize-cinematic-pilot.mjs` (cached Apache-2.0 Kokoro model and the source Hindi voice file) and `scripts/build-cinematic-pilot.mjs` (FFmpeg and DejaVu fonts). The artwork atlas was created for NOVA with built-in image generation: four equal wide panels of a stargazing girl, Earth from space, an artistic Sun/planet view, and the lunar landscape, without text or external logos. The Sun/planets scene is illustrative, not to scale. The prebuilt MP4 is served from `public/cinema/beyond-earth-preview.mp4` so playback requires no neural model download or render queue.

Each subject now has a combined printable revision booklet after its chapter list, from the lesson notes currently available. Founder booklets list missing topics; student booklets use published notes only. The existing per-lesson notes and founder approval controls remain. Subject booklets can be printed or saved as PDF. This does not generate missing syllabus material automatically.

### Native Hindi audition (cinematic preview v2)
A separate 31.7-second preview uses Indic Tiny TTS Hindi (Sulabh Katiyar: https://huggingface.co/sulabhkatiyar/indic-tiny-tts-hindi), trained on AI4Bharat Rasa (https://huggingface.co/datasets/ai4bharat/Rasa). The acoustic model is CC BY 4.0; the Vocos vocoder is MIT. See scripts/INDIC-HINDI-NOTICE.md. Both female and male samples use the same original Devanagari narration and can be played immediately without downloading model weights. This is an audition, not a change to the default bulk narrator. The original cinematic preview and locally saved videos remain available; only an explicitly approved replacement may be published. No paid API or plan is used.

To reproduce the local audition, obtain config.json, onnx/onnx_manifest.json and the three ONNX graph files from model revision 0ec944736087f6815201c3efc6403e58b24ae091. With Python, numpy and onnxruntime installed, run `python scripts/synthesize-indic-hindi.py MODEL_DIR OUTPUT_DIR`; then `node scripts/build-cinematic-pilot.mjs OUTPUT_DIR public/cinema/beyond-earth-preview-native.mp4`. The script uses the original model's native Hindi character input and checks downloaded graph hashes. The female and male audition WAVs can be encoded as MP3 by FFmpeg. It does not call a hosted TTS service.

## Approved female narration, full lessons and finished cinematic lesson
The default bulk voice is now the Hindi-specific Indic Tiny TTS female voice approved during the audition, with the earlier Kokoro, basic eSpeak and optional existing AI choices retained. The browser downloads the revision-pinned ~91 MB ONNX model once and caches it, verifies each graph's SHA-256, and synthesizes Devanagari locally using the installed ONNX Runtime Web WASM backend. The WASM binary comes from the matching version-pinned public package distribution; no hosted speech inference, paid API or new plan is used. The local CPU uses up to four WASM threads where browser isolation allows. Unsupported Roman letters/numerals must be written in spoken Hindi; this avoids silently skipping words. Audio uses a separate model version cache, so the approved voice does not mistakenly reuse old Kokoro audio.
   
Full mode checks actual decoded voice duration at 420–480 seconds before encoding. The script API's bulk-only full prompt targets about 1,040 spoken words and can adjust target words on retry based on measured duration if the founder explicitly enables existing free quota. A short concept revision is separately selectable; it is not advertised as a whole chapter. Existing short scripts are not automatically padded or silently converted. Other missing full scripts require verified teaching content or opted-in existing free provider quota. The 1–12 catalog is not 1,495 finished movies.
   
Class 6 Science Beyond Earth includes a completed original **7 min 8 sec** supplementary lesson using the approved female model, 11 scenes, original astronomy artwork with a slow camera push, educational diagrams and original recap/practice/notes. The 720p H.264/AAC 12 fps MP4 was rendered offline, and is stored as byte chunks solely for repository transport. Founder Studio verifies/reassembles the exact MP4 in the browser without re-encoding and saves it under the existing chapter identifier if no old video exists. Existing videos are preserved; explicit review and publishing remain mandatory. The 11 pre-generated scene MP3 files can also be reused for custom export without running speech synthesis. Rebuild offline using `scripts/build-beyond-earth-full.py` from the corresponding WAV files. Fast browser export now uses 12 fps, a slightly higher target video/audio bitrate, and subject-themed visual treatments; device/browser-dependent timing and free storage limits still apply. Only Beyond Earth has the complete pre-rendered cinematic lesson; other topics use original animated concept diagrams and structured teaching scenes. Founder publishing and subject notes remain unchanged.

## Completed library and offline production
The founder dashboard now shows actual completed MP4s in a single class-wise library;
the production catalog is collapsed by default. The old duplicate manual creator
is no longer mounted; its source and local drafts are retained. Existing published
videos are never silently replaced. Review, notes download, upload, approve, and
student publishing remain founder-only. Student publishing still requires the
existing Supabase policies and available storage.

The authored grade starter pack is **one original mathematics lesson per grade
except grade 6 (the existing full Beyond Earth science lesson)**, not the complete
1,495-entry syllabus. The factory never describes scripts or catalog entries
as completed movies. Guide questions have real thinking time and worked answers;
the renderer checks the actual 7–8 minute duration, audio/video streams, full
decode, checksums and per-film budget. The rendered math format consists of
topic-specific teaching diagrams, guided examples, countdowns and answer reveals,
not the space film's photographic animation.

The bounded GitHub Actions job uses a standard public-repository Linux runner;
no API bill, paid runner, external storage or artifacts are enabled. Successful
movies are committed as checked parts; any failed lesson is not marked complete.
Manual reruns skip films already verified. Only founder approval publishes to
the student catalog. Source: original NOVA authored lessons; native Hindi voice
model attribution in scripts/INDIC-HINDI-NOTICE.md.
