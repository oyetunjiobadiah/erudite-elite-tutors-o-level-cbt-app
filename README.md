# Erudite O'Level

WAEC and NECO objective practice for Nigerian students, by Erudite Elite Tutors. Separate from Erudite TestHub (JAMB): its own code, database and accounts.

## Run it on your computer

```bash
npm install
```
```bash
npm run dev
```

Open http://localhost:3000. Without a database the app runs in **preview mode**: everything works, but results stay on that device.

## Connect the database

1. Create a **new** Supabase project. Do not reuse the TestHub one.
2. In Supabase, open **SQL Editor > New query**, paste all of `supabase/migrations/0001_foundation.sql` and press **Run**.
3. Copy `.env.example` to `.env.local` and fill it in. Add the same names on your host.
4. In **Authentication > URL Configuration**, set your site address.

Never put `.env.local` or a secret key on GitHub.

## Where things are

| Path | What it holds |
|---|---|
| `lib/brand.ts` | App name and slogan |
| `lib/exams.ts` | Questions and minutes for each WAEC and NECO paper |
| `lib/subjects.ts` | Subject list and the limit of nine |
| `lib/grading.ts` | A1 to F9 bands and the five-credit check |
| `content/questions/` | Question banks, one file per subject. **Never move these into `public/`** |
| `app/api/paper/` | Sets, checks and marks papers on the server |
| `app/(app)/` | Result slip, practice, progress and subjects screens |
| `app/exam/` | The exam screen |
| `supabase/migrations/` | Database setup |

## Before you push

```bash
npm test
```
```bash
npm run check:questions
```
```bash
npm run build
```

More: [writing questions](docs/QUESTIONS.md), [paper formats](docs/PAPER-FORMATS.md), [what comes next](docs/ROADMAP.md).
