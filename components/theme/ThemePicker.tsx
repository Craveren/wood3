'use client'

import * as React from 'react'
import { THEMES, applyTheme, type ThemePalette } from '@/lib/themes/theme-system'
import { useUser } from '@clerk/nextjs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@woodpecker/ui'
import { Button, Badge } from '@woodpecker/ui'
import { Icon } from '@iconify/react'
import { useToast } from '@/lib/hooks'
import { cn } from '@woodpecker/utils'
import { motion } from 'framer-motion'

interface ThemePickerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ThemePicker({ open, onOpenChange }: ThemePickerProps) {
  const { user } = useUser()
  const { toast } = useToast()
  const [selectedTheme, setSelectedTheme] = React.useState<string | null>(null)
  const [previewTheme, setPreviewTheme] = React.useState<ThemePalette | null>(null)

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`theme-${user?.id}`) || localStorage.getItem('current-theme')
      setSelectedTheme(saved || 'default')
      if (saved) {
        const theme = THEMES.find(t => t.id === saved)
        if (theme) setPreviewTheme(theme)
      }
    }
  }, [user?.id])

  const handleThemeSelect = (theme: ThemePalette) => {
    setSelectedTheme(theme.id)
    setPreviewTheme(theme)
    applyTheme(theme, user?.id)
    toast.success('Theme applied', `${theme.name} theme has been applied`)
  }

  const handlePreview = (theme: ThemePalette) => {
    setPreviewTheme(theme)
    applyTheme(theme, user?.id)
  }

  const handleReset = () => {
    if (selectedTheme) {
      const theme = THEMES.find(t => t.id === selectedTheme)
      if (theme) {
        applyTheme(theme, user?.id)
        setPreviewTheme(theme)
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Choose Your Theme</DialogTitle>
          <DialogDescription>
            Select a color theme for your account. Your preference will be saved and applied across all pages.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
          {/* Theme Grid */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {THEMES.map((theme, index) => (
              <motion.button
                key={theme.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleThemeSelect(theme)}
                onMouseEnter={() => handlePreview(theme)}
                onMouseLeave={handleReset}
                className={cn(
                  "relative p-4 rounded-xl border-2 transition-all hover:scale-105 hover:shadow-lg",
                  selectedTheme === theme.id
                    ? 'border-foreground ring-2 ring-foreground/30 shadow-md'
                    : 'border-border/60 hover:border-border'
                )}
                style={{
                  background: `linear-gradient(135deg, ${theme.colors.background} 0%, ${theme.colors.card} 100%)`,
                }}
              >
                <div className="space-y-3">
                  {/* Color Swatches */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <div
                      className="h-5 w-5 rounded-full border-2 shadow-sm"
                      style={{ 
                        backgroundColor: theme.colors.primary,
                        borderColor: theme.colors.border,
                      }}
                      title="Primary"
                    />
                    <div
                      className="h-5 w-5 rounded-full border-2 shadow-sm"
                      style={{ 
                        backgroundColor: theme.colors.secondary,
                        borderColor: theme.colors.border,
                      }}
                      title="Secondary"
                    />
                    <div
                      className="h-5 w-5 rounded-full border-2 shadow-sm"
                      style={{ 
                        backgroundColor: theme.colors.accent,
                        borderColor: theme.colors.border,
                      }}
                      title="Accent"
                    />
                  </div>
                  {/* Theme Name */}
                  <p
                    className="text-sm font-semibold text-left leading-tight"
                    style={{ color: theme.colors.foreground }}
                  >
                    {theme.name}
                  </p>
                  {/* Preview Badge */}
                  {previewTheme?.id === theme.id && previewTheme.id !== selectedTheme && (
                    <Badge 
                      variant="outline" 
                      className="absolute top-2 right-2 text-xs"
                      style={{
                        backgroundColor: theme.colors.card,
                        borderColor: theme.colors.border,
                        color: theme.colors.foreground,
                      }}
                    >
                      Preview
                    </Badge>
                  )}
                </div>
                {/* Selected Indicator */}
                {selectedTheme === theme.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2"
                  >
                    <Icon
                      icon="solar:check-circle-bold"
                      className="h-6 w-6"
                      style={{ color: theme.colors.foreground }}
                    />
                  </motion.div>
                )}
              </motion.button>
            ))}
          </div>

          {/* Preview Info */}
          {previewTheme && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-lg border border-border/60 bg-muted/30"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">
                    {previewTheme.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {selectedTheme === previewTheme.id ? 'Currently active' : 'Hover to preview'}
                  </p>
                </div>
                {selectedTheme !== previewTheme.id && (
                  <Button
                    size="sm"
                    onClick={() => handleThemeSelect(previewTheme)}
                  >
                    Apply Theme
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </div>
        <div className="flex justify-between items-center pt-4 border-t border-border/60">
          <p className="text-xs text-muted-foreground">
            Themes are account-specific and apply to all pages, including modals and popups
          </p>
          <Button onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}


