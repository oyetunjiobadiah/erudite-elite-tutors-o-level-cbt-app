import type { Metadata } from 'next'
import { LoginForm } from './form'

export const metadata: Metadata = { title: 'Log in' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  return <LoginForm startNew={(await searchParams).new === '1'} />
}
