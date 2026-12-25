// Every subject the app knows. `slug` is the file name in content/questions/<slug>.json.
export type Subject = { slug: string; name: string; group: 'Core' | 'Science' | 'Humanities' | 'Business'; compulsory?: boolean }

export const SUBJECTS: Subject[] = [
  { slug: 'english', name: 'English Language', group: 'Core', compulsory: true },
  { slug: 'mathematics', name: 'Mathematics', group: 'Core', compulsory: true },
  { slug: 'biology', name: 'Biology', group: 'Science' },
  { slug: 'chemistry', name: 'Chemistry', group: 'Science' },
  { slug: 'physics', name: 'Physics', group: 'Science' },
  { slug: 'further-mathematics', name: 'Further Mathematics', group: 'Science' },
  { slug: 'agricultural-science', name: 'Agricultural Science', group: 'Science' },
  { slug: 'geography', name: 'Geography', group: 'Science' },
  { slug: 'government', name: 'Government', group: 'Humanities' },
  { slug: 'literature', name: 'Literature in English', group: 'Humanities' },
  { slug: 'crs', name: 'Christian Religious Studies', group: 'Humanities' },
  { slug: 'irs', name: 'Islamic Studies', group: 'Humanities' },
  { slug: 'economics', name: 'Economics', group: 'Business' },
  { slug: 'commerce', name: 'Commerce', group: 'Business' },
  { slug: 'accounting', name: 'Financial Accounting', group: 'Business' },
]

export const MAX_SUBJECTS = 9
export const COMPULSORY = SUBJECTS.filter((s) => s.compulsory).map((s) => s.slug)
export const subjectBySlug = (slug: string) => SUBJECTS.find((s) => s.slug === slug)
export const subjectName = (slug: string) => subjectBySlug(slug)?.name ?? slug

// Cleans a saved list: known subjects only, no repeats, compulsory ones first, never more than the limit.
export function normaliseSubjects(list: unknown): string[] {
  const given = Array.isArray(list) ? list.map(String) : []
  const rest = given.filter((s) => subjectBySlug(s) && !COMPULSORY.includes(s))
  return [...COMPULSORY, ...new Set(rest)].slice(0, MAX_SUBJECTS)
}
