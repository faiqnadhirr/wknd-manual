import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Manual Weekend Planner',
  description: 'Curated Jakarta weekend itineraries — cafes, restaurants, bars.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
