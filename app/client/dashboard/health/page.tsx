'use client'

import * as React from 'react'
import { RoleBasedSidebar } from '@/components/sidebar/RoleBasedSidebar'
import { Card, CardContent, CardHeader, CardTitle } from '@woodpecker/ui'
import { Progress } from '@woodpecker/ui'
import { Icon } from '@iconify/react'

export default function EstateHealthPage() {
  const healthScore = 65
  const categories = [
    { name: 'Documents', score: 80, color: 'bg-green-500' },
    { name: 'Beneficiaries', score: 60, color: 'bg-yellow-500' },
    { name: 'Financial Planning', score: 70, color: 'bg-blue-500' },
    { name: 'Legal Documents', score: 50, color: 'bg-orange-500' },
  ]

  return (
    <div className="flex h-screen bg-background">
      <RoleBasedSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-foreground mb-1.5">
              Estate Health
            </h1>
            <p className="text-sm text-muted-foreground">
              Overall health score of your estate planning
            </p>
          </div>

          <Card className="border border-border/60 mb-6">
            <CardHeader>
              <CardTitle className="text-base">Overall Health Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-5xl font-bold text-foreground mb-2">{healthScore}%</div>
                <Progress value={healthScore} className="h-3 mb-4" />
                <p className="text-sm text-muted-foreground">
                  {healthScore >= 80 ? 'Excellent' : healthScore >= 60 ? 'Good' : 'Needs Improvement'}
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.map((category) => (
              <Card key={category.name} className="border border-border/60">
                <CardHeader>
                  <CardTitle className="text-base">{category.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold">{category.score}%</span>
                      <Icon icon="solar:heart-pulse-bold-duotone" className="h-5 w-5 text-foreground" />
                    </div>
                    <Progress value={category.score} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}


