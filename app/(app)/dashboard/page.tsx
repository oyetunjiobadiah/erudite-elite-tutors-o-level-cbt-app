import type { Metadata } from 'next'
import { loadCatalog } from '@/lib/server/bank'
import { Dashboard } from './view'

export const metadata: Metadata = { title: 'Result slip' }
export default async function DashboardPage() { return <Dashboard catalog={await loadCatalog()} /> }
