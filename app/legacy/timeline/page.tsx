'use client'

import * as React from 'react'
import { RoleBasedSidebar } from '@/components/sidebar/RoleBasedSidebar'
import { Card, CardContent } from '@woodpecker/ui'
import { Icon } from '@iconify/react'

const timelineEvents = [
  { id: '1', year: '2024', title: 'Started Estate Planning', description: 'Began organizing estate documents' },
  { id: '2', year: '2023', title: 'Created Will', description: 'Drafted initial will document' },
]

export default function LifeTimelinePage() {
  return (
    <div className="flex h-screen bg-background">
      <RoleBasedSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-foreground mb-1.5">
              Life Timeline
            </h1>
            <p className="text-sm text-muted-foreground">
              Your estate planning journey over time
            </p>
          </div>

          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border/60" />
            <div className="space-y-8">
              {timelineEvents.map((event, index) => (
                <div key={event.id} className="relative flex gap-4">
                  <div className="relative z-10 flex-shrink-0">
                    <div className="h-8 w-8 rounded-full bg-foreground flex items-center justify-center border-4 border-background">
                      <Icon icon="solar:calendar-bold-duotone" className="h-4 w-4 text-background" />
                    </div>
                  </div>
                  <Card className="flex-1 border border-border/60">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">{event.year}</p>
                          <h3 className="font-semibold text-foreground mb-1">{event.title}</h3>
                          <p className="text-sm text-muted-foreground">{event.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}


