// Objective paper formats for each exam body: number of questions and minutes.
// `confirmed: true` = taken from a published source (see docs/PAPER-FORMATS.md). Anything else is a sensible stand-in
// that must be checked against the current syllabus before launch. Students are told when a format is not confirmed.
export type ExamId = 'waec' | 'neco'
export type PaperFormat = { questions: number; minutes: number; confirmed?: boolean }

export const EXAMS: { id: ExamId; name: string; full: string }[] = [
  { id: 'waec', name: 'WAEC', full: 'WASSCE' },
  { id: 'neco', name: 'NECO', full: 'SSCE' },
]

const DEFAULT: Record<ExamId, PaperFormat> = {
  waec: { questions: 50, minutes: 60 },
  neco: { questions: 60, minutes: 60 },
}

const FORMATS: Record<ExamId, Record<string, PaperFormat>> = {
  waec: {
    english: { questions: 80, minutes: 60 },
    mathematics: { questions: 50, minutes: 90 },
    biology: { questions: 50, minutes: 50 },
  },
  neco: {
    english: { questions: 80, minutes: 50 },
  },
}

export const isExam = (v: unknown): v is ExamId => EXAMS.some((e) => e.id === v)
export const examName = (id: ExamId) => EXAMS.find((e) => e.id === id)?.name ?? id
export const paperFormat = (exam: ExamId, subject: string): PaperFormat => FORMATS[exam][subject] ?? DEFAULT[exam]
