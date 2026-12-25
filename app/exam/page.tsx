import type { Metadata } from 'next'
import { ExamRoom } from './room'

export const metadata: Metadata = { title: 'Exam' }
export default function ExamPage() { return <ExamRoom /> }
