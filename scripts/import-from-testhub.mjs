// Brings question banks over from the TestHub (JAMB) project as a starting point.
//   node scripts/import-from-testhub.mjs <path to the TestHub project>
// It writes only subjects that have no file here yet, so your edits are never overwritten.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const from = process.argv[2]
if (!from) { console.error('Give the path to the TestHub project.'); process.exit(1) }
const SUBJECTS = ['english', 'mathematics', 'biology', 'chemistry', 'physics', 'geography', 'government', 'literature', 'crs', 'irs', 'economics', 'commerce', 'accounting']
const idOf = (q) => createHash('sha256').update(JSON.stringify([q.question, q.options, q.diagram ?? null])).digest('hex').slice(0, 12)

for (const slug of SUBJECTS) {
  const to = path.join('content', 'questions', `${slug}.json`)
  if (existsSync(to)) { console.log(`${slug}: already here, left alone`); continue }
  const all = JSON.parse(readFileSync(path.join(from, 'public', 'questions', `${slug}.json`), 'utf8'))
  const seen = new Set()
  const keep = []
  for (const q of all) {
    if (/\b(jamb|utme)\b/i.test(JSON.stringify(q))) continue   // written about JAMB itself
    const id = idOf(q)
    if (seen.has(id)) continue
    seen.add(id)
    keep.push({ id, topic: q.topic, question: q.question, options: q.options, correct: q.correct, explanation: q.explanation ?? '', ...(q.diagram ? { diagram: q.diagram } : {}) })
  }
  // one question per line: small files, and Git shows exactly which question changed
  writeFileSync(to, '[\n' + keep.map((q) => JSON.stringify(q)).join(',\n') + '\n]\n')
  console.log(`${slug}: ${keep.length} questions (${all.length - keep.length} left out)`)
}
