import type { Metadata } from 'next'
import { Suspense } from 'react'
import { loadCatalog } from '@/lib/server/bank'
import { Practice } from './view'

export const metadata: Metadata = { title: 'Practise' }
// Built once with the topic list inside, so opening it never loads the question banks.
export default async function PracticePage() { return <Suspense><Practice catalog={await loadCatalog()} /></Suspense> }
