'use client'

import * as React from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@woodpecker/ui'
import { Button } from '@woodpecker/ui'
import { Icon } from '@iconify/react'

interface VideoCallModalProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  lawyerId?: string
  lawyerName?: string
}

export function VideoCallModal({ open = false, onOpenChange, lawyerId, lawyerName }: VideoCallModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Video Call</DialogTitle>
          <DialogDescription>
            {lawyerName ? `Calling ${lawyerName}` : 'Starting video call...'}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center justify-center py-8 space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center">
            <Icon icon="solar:phone-calling-bold-duotone" className="h-10 w-10 text-foreground" />
          </div>
          <p className="text-sm text-muted-foreground text-center">
            Video call functionality coming soon
          </p>
          <Button variant="outline" onClick={() => onOpenChange?.(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}


