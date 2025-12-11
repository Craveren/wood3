import './globals.css'
import { ClerkProvider } from '@clerk/nextjs'
import { Inter } from 'next/font/google'
import React from 'react'
import { SessionProvider } from '@/components/providers/SessionProvider'
import { ThemeInitializer } from '@/components/theme/ThemeInitializer'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Woodpecker',
  description: 'Lawyers and clients portal',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  
  // If no Clerk key, render without ClerkProvider (development mode)
  // But still render children so the app works
  if (!publishableKey) {
    console.warn('⚠️  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY not found - running without authentication')
  }
  
  const content = (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <SessionProvider>
          <ThemeInitializer>
            {children}
          </ThemeInitializer>
        </SessionProvider>
      </body>
    </html>
  )

  if (!publishableKey) {
    return content
  }

  return (
    <ClerkProvider publishableKey={publishableKey}>
      {content}
    </ClerkProvider>
  )
}



