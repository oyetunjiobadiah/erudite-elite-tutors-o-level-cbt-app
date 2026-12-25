// O'level grades. These are the percentage bands commonly used in Nigerian schools. WAEC and NECO set their own
// boundaries for each exam, and real grades include theory and practicals, so the app always calls this an estimate.
export const GRADES = [
  { grade: 'A1', from: 75, remark: 'Excellent' },
  { grade: 'B2', from: 70, remark: 'Very good' },
  { grade: 'B3', from: 65, remark: 'Good' },
  { grade: 'C4', from: 60, remark: 'Credit' },
  { grade: 'C5', from: 55, remark: 'Credit' },
  { grade: 'C6', from: 50, remark: 'Credit' },
  { grade: 'D7', from: 45, remark: 'Pass' },
  { grade: 'E8', from: 40, remark: 'Pass' },
  { grade: 'F9', from: 0, remark: 'Fail' },
] as const

export type Grade = (typeof GRADES)[number]['grade']
export const CREDIT_FROM = 50

export const percent = (score: number, total: number) => (total > 0 ? Math.round((score / total) * 100) : 0)
export const gradeFor = (pct: number) => GRADES.find((g) => pct >= g.from) ?? GRADES[GRADES.length - 1]
export const isCredit = (pct: number) => pct >= CREDIT_FROM

// The usual university requirement: 5 credits including English and Mathematics.
export function creditCheck(pctBySubject: Record<string, number>) {
  const credits = Object.keys(pctBySubject).filter((s) => isCredit(pctBySubject[s]))
  const english = credits.includes('english')
  const maths = credits.includes('mathematics')
  return { credits: credits.length, english, maths, met: credits.length >= 5 && english && maths }
}
