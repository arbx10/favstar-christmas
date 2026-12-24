import type { Metadata } from 'next'
import '@fontsource/ubuntu/400.css'
import '@fontsource/ubuntu/700.css'
import '@/styles/tokens.css'
import './globals.css'
import { SiteFooter, SiteHeader } from '@/components/Chrome'

export const metadata: Metadata = {
  metadataBase: new URL('https://www.favstar.casa'),
  title: { default: 'CASA: homes and offices in Mumbai', template: '%s | CASA' },
  description: 'Find your space. Know who is behind it. Homes and offices in Mumbai.',
  // Safari before 26 shows no SVG icon, and iPhone home screens need a PNG.
  icons: {
    icon: [
      { url: '/icon-48.png', type: 'image/png', sizes: '48x48' },
      { url: '/star.svg', type: 'image/svg+xml', sizes: 'any' },
    ],
    apple: '/apple-touch-icon.png',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
