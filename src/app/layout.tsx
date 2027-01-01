import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import { asset } from "@/lib/utils"
import "@/styles/main.scss"

// Self-hosted (all OFL, see fonts/OFL.txt) so builds never depend on a font service.
// Mona Sans is the voice of the site. Newsreader is reserved for the artist's side of it.
const sans = localFont({
  src: "./fonts/MonaSans-latin.woff2",
  variable: "--font-sans",
  weight: "200 900",
  display: "swap",
})

const serif = localFont({
  src: [
    { path: "./fonts/Newsreader-normal-latin.woff2", style: "normal", weight: "300 500" },
    { path: "./fonts/Newsreader-italic-latin.woff2", style: "italic", weight: "300 500" },
  ],
  variable: "--font-serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
})

const SITE_URL = "https://karthik-manche.netlify.app"
const isVercel = process.env.NEXT_PUBLIC_DEPLOY_TARGET === "vercel"

const TITLE = "Karthik Manche | Full Stack Developer"
const DESCRIPTION =
  "Portfolio of Karthik Manche, a Navi Mumbai based full stack developer building web applications, backend systems, AI tools and automation."

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["Karthik Manche", "Full Stack Developer", "Next.js", "Python", "Power BI", "SQL", "Mumbai"],
  authors: [{ name: "Karthik Manche", url: SITE_URL }],
  creator: "Karthik Manche",
  icons: { icon: { url: asset("/favicon.svg"), type: "image/svg+xml" } },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "Karthik Manche Portfolio",
    locale: "en_IN",
    type: "website",
  },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
  alternates: { canonical: SITE_URL },
}

export const viewport: Viewport = {
  themeColor: "#0c0d0f",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The inline script adds a class before React runs, which React must not treat as a mismatch.
    <html lang="en" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        {children}
        {isVercel && <Analytics />}
      </body>
    </html>
  )
}
