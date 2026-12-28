import { Gelasio, PT_Sans, Source_Code_Pro } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import { Metadata } from "next"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/toast"

const gelasio = Gelasio({
  variable: "--font-gelasio",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
})

const ptSans = PT_Sans({
  variable: "--font-pt-sans",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
})

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code-pro",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "Monograph - Block Editor",
  description:
    "A focused block editor, media library, and live publishing workspace.",
  openGraph: {
    title: "Monograph - Block Editor",
    description:
      "A focused block editor, media library, and live publishing workspace.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Monograph - Block Editor",
    description:
      "A focused block editor, media library, and live publishing workspace.",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        gelasio.variable,
        ptSans.variable,
        sourceCodePro.variable,
        "font-sans"
      )}
    >
      <body
        suppressHydrationWarning
        className="bg-light-surface font-body text-light-on-surface antialiased selection:bg-light-surface-variant selection:text-light-on-surface"
      >
        <ThemeProvider>
          <TooltipProvider delay={250}>
            {children}
            <Toaster timeout={3600} />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
