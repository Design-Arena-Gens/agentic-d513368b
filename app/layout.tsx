import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Web APIfy - Convert Any Website to API',
  description: 'Transform any website into a fully functional API',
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
