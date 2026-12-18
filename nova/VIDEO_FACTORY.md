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
