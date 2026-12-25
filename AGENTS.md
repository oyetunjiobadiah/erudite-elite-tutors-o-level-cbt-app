# Rules for working on this project

- This is Next.js 16. Read the guide in `node_modules/next/dist/docs/` before using a Next.js feature.
- Question banks stay in `content/`, never `public/`. No API may send `correct` or `explanation` before a paper is submitted, except `paper/check` in study mode.
- Scores are worked out on the server and saved with the service key. The browser never writes to `exam_results`.
- Device storage goes through `lib/store.ts`, which keeps each account separate.
- Database changes are new numbered files in `supabase/migrations/`. Never edit one that has already been run.
- Grades are always called an estimate: they come from objective questions only.
- Follow `docs/QUESTIONS.md` when writing questions.
- Before finishing: `npm run lint`, `npm run typecheck`, `npm test`, `npm run check:questions`, `npm run build`.
