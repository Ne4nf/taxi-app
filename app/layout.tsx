import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Taxi Booking App',
  description: 'Book a ride in seconds',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
