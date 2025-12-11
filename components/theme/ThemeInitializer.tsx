'use client'

import * as React from 'react'
import { useUser } from '@clerk/nextjs'
import { getSavedTheme, applyTheme, THEMES } from '@/lib/themes/theme-system'

export function ThemeInitializer({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser()
  const [mounted, setMounted] = React.useState(false)
  
  React.useEffect(() => {
    setMounted(true)
  }, [])
  
  React.useEffect(() => {
    if (!mounted || !isLoaded) return
    
    // Try to get saved theme for user, fallback to general saved theme
    const savedTheme = getSavedTheme(user?.id)
    if (savedTheme) {
      applyTheme(savedTheme, user?.id)
    } else {
      // Check for general saved theme
      const generalTheme = getSavedTheme()
      if (generalTheme) {
        applyTheme(generalTheme)
      }
    }
  }, [mounted, isLoaded, user?.id])
  
  // Apply theme immediately on mount (before user loads) to prevent flash
  React.useEffect(() => {
    if (!mounted) return
    
    if (typeof window !== 'undefined') {
      const themeId = localStorage.getItem('current-theme')
      if (themeId) {
        const theme = THEMES.find(t => t.id === themeId)
        if (theme) {
          applyTheme(theme)
        }
      }
    }
  }, [mounted])
  
  return <>{children}</>
}


