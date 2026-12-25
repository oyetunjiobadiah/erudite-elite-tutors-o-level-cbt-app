// Checks every question bank. Run it after adding questions:  npm run check:questions
import { readdirSync, readFileSync } from 'node:fs'

const dir = 'content/questions'
const reviewed = JSON.parse(readFileSync('content/reviewed-topics.json', 'utf8'))
let problems = 0, total = 0
for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  const slug = file.replace('.json', '')
  const bad = (msg) => { problems++; if (problems <= 40) console.error(`  PROBLEM ${file}: ${msg}`) }
  let list
  try { list = JSON.parse(readFileSync(`${dir}/${file}`, 'utf8')) } catch (e) { bad(`not valid JSON (${e.message})`); continue }
  const ids = new Set()
  const topics = new Set()
  for (const q of list) {
    const name = q.id ?? String(q.question).slice(0, 50)
    if (!q.id || ids.has(q.id)) bad(`missing or repeated id: ${name}`)
    ids.add(q.id); topics.add(q.topic)
    if (!q.topic || !q.question || !q.explanation) bad(`topic, question or explanation is empty: ${name}`)
    if (!Array.isArray(q.options) || q.options.length < 4 || q.options.length > 5) bad(`needs 4 or 5 options: ${name}`)
    else {
      if (new Set(q.options.map((o) => String(o).trim())).size !== q.options.length) bad(`two options are the same: ${name}`)
      if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= q.options.length) bad(`wrong answer position: ${name}`)
    }
  }
  for (const t of reviewed[slug] ?? []) if (!topics.has(t)) bad(`reviewed topic "${t}" has no questions`)
  total += list.length
  console.log(`${slug}: ${list.length} questions, ${topics.size} topics, ${(reviewed[slug] ?? []).length} checked against the O'level syllabus`)
}
console.log(`\n${total} questions, ${problems} problem(s)`)
process.exit(problems ? 1 : 0)
