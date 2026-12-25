import type { Metadata } from 'next'
import { ResultView } from './view'

export const metadata: Metadata = { title: 'Result' }
export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) { return <ResultView id={(await params).id} /> }
