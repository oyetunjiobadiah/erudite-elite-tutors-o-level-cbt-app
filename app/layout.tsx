import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Figtree } from 'next/font/google'
import { AuthProvider } from '@/components/auth'
import { BRAND } from '@/lib/brand'
import './globals.css'

const body = Figtree({ variable: '--font-body', subsets: ['latin'] })
const heading = Bricolage_Grotesque({ variable: '--font-heading', subsets: ['latin'] })

export const metadata: Metadata = {
  title: { default: `${BRAND.name} | ${BRAND.owner}`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
}
export const viewport: Viewport = { themeColor: '#0a2463' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable} antialiased`}>
      <body className="min-h-dvh font-sans"><AuthProvider>{children}</AuthProvider></body>
    </html>
  )
}
