'use client'

import * as React from 'react'

interface Highlight {
  selector: string
  description: string
  position?: 'top' | 'bottom' | 'left' | 'right'
}

interface PageIntroProps {
  pageId: string
  pageName: string
  description?: string
  highlights?: Highlight[]
  children: React.ReactNode
}

/**
 * PageIntro Component
 * Provides a wrapper for pages with optional tour/intro functionality
 * Currently a simple wrapper - can be enhanced with intro.js or similar later
 */
export function PageIntro({ 
  pageId, 
  pageName, 
  description, 
  highlights = [], 
  children 
}: PageIntroProps) {
  // Store intro data for potential future use (intro.js, react-joyride, etc.)
  React.useEffect(() => {
    if (typeof window !== 'undefined' && highlights.length > 0) {
      // Store highlights in a data attribute for potential intro library
      const highlightsData = {
        pageId,
        pageName,
        description,
        highlights,
      }
      sessionStorage.setItem(`page-intro-${pageId}`, JSON.stringify(highlightsData))
    }
  }, [pageId, pageName, description, highlights])

  // Simple wrapper - just render children
  // Can be enhanced later with intro.js, react-joyride, or similar
  return <>{children}</>
}

