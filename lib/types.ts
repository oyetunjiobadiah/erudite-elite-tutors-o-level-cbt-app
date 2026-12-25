import type { ExamId } from './exams.ts'

export type Mode = 'exam' | 'practice' | 'study'
export const MODE_LABEL: Record<Mode, string> = { exam: 'Full paper', practice: 'Practice', study: 'Study' }

export type Diagram = { type: string; [key: string]: unknown }

// One entry in content/questions/<subject>.json. `correct` is the position of the answer: 0 = A.
export type BankQuestion = {
  id: string
  topic: string
  question: string
  options: string[]
  correct: number
  explanation: string
  diagram?: Diagram
  exams?: ExamId[] // leave out when the question suits every exam body
}

// What the browser gets while the student is writing: no answer, no explanation.
export type PaperQuestion = Pick<BankQuestion, 'id' | 'topic' | 'question' | 'options' | 'diagram'>
export type ReviewItem = PaperQuestion & { correct: number; explanation: string; picked: number | null }

export type Result = {
  id: string
  exam: ExamId
  subject: string
  mode: Mode
  topic: string | null
  score: number
  total: number
  late: boolean
  topics: Record<string, { score: number; total: number }>
  finishedAt: string
}

export type Paper = {
  token: string
  id: string
  exam: ExamId
  subject: string
  mode: Mode
  topic: string | null
  minutes: number | null
  questions: PaperQuestion[]
}
export type Session = Paper & { deadline: number | null; answers: Record<string, number>; marked: string[]; index: number; checked: Record<string, { correct: number; explanation: string }> }
