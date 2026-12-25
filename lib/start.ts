'use client'
import { api } from './api'
import type { ExamId } from './exams'
import { read, write } from './store'
import type { Mode, Paper } from './types'

export type StartOptions = { exam: ExamId; subject: string; mode: Mode; topic?: string | null; count?: number; minutes?: number | null }

// Gets a new paper and saves it on the device. Returns false if the student chose to keep the paper already open.
export async function startPaper(options: StartOptions): Promise<boolean> {
  if (read('session') && !confirm('You have an unfinished paper. Start a new one and discard it?')) return false
  const paper = await api<Paper>('paper/start', options)
  const deadline = paper.minutes ? Date.now() + paper.minutes * 60_000 : null
  if (!write('session', { ...paper, deadline, answers: {}, marked: [], index: 0, checked: {} })) {
    write('reviews', [])   // make room, then try once more
    if (!write('session', { ...paper, deadline, answers: {}, marked: [], index: 0, checked: {} })) throw new Error('This device has no storage space left for the paper.')
  }
  return true
}
