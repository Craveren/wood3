'use client'

import * as React from 'react'
import { RoleBasedSidebar } from '@/components/sidebar/RoleBasedSidebar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@woodpecker/ui'
import { Button, Badge } from '@woodpecker/ui'
import { Icon } from '@iconify/react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@woodpecker/ui'
import { Input, Label } from '@woodpecker/ui'
import { useToast } from '@/lib/hooks'
import { useLocalStorage } from '@/lib/hooks/use-local-storage'

interface Directive {
  id: string
  name: string
  type: 'living-will' | 'healthcare-proxy' | 'power-of-attorney'
  status: 'draft' | 'completed' | 'signed'
  createdDate: string
}

export default function HealthcareDirectivesPage() {
  const { toast } = useToast()
  const [directives, setDirectives] = useLocalStorage<Directive[]>('healthcare-directives', [])
  const [isAddOpen, setIsAddOpen] = React.useState(false)
  const [formData, setFormData] = React.useState({
    name: '',
    type: 'living-will' as Directive['type'],
  })

  const handleAdd = () => {
    if (!formData.name) {
      toast.error('Name required', 'Please enter a directive name')
      return
    }

    const newDirective: Directive = {
      id: Date.now().toString(),
      ...formData,
      status: 'draft',
      createdDate: new Date().toISOString(),
    }

    setDirectives([...directives, newDirective])
    setFormData({ name: '', type: 'living-will' })
    setIsAddOpen(false)
    toast.success('Directive created', `${newDirective.name} has been created`)
  }

  return (
    <div className="flex h-screen bg-background">
      <RoleBasedSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-foreground mb-1.5">
                Healthcare Directives
              </h1>
              <p className="text-sm text-muted-foreground">
                Manage your living will, healthcare proxy, and power of attorney documents
              </p>
            </div>
            <Button onClick={() => setIsAddOpen(true)}>
              <Icon icon="solar:document-text-bold-duotone" className="h-4 w-4 mr-2" />
              Create Directive
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {directives.map((directive) => (
              <Card key={directive.id} className="border border-border/60 hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">{directive.name}</CardTitle>
                      <CardDescription className="capitalize">{directive.type.replace('-', ' ')}</CardDescription>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {directive.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    Created {new Date(directive.createdDate).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {directives.length === 0 && (
            <Card className="border border-dashed border-border/60">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Icon icon="solar:document-text-bold-duotone" className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground mb-4">No healthcare directives created</p>
                <Button onClick={() => setIsAddOpen(true)}>
                  Create First Directive
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Add Directive Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Healthcare Directive</DialogTitle>
            <DialogDescription>
              Create a new healthcare directive document
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="name">Directive Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Living Will 2024"
              />
            </div>
            <div>
              <Label htmlFor="type">Directive Type</Label>
              <select
                id="type"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as Directive['type'] })}
                className="w-full px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="living-will">Living Will</option>
                <option value="healthcare-proxy">Healthcare Proxy</option>
                <option value="power-of-attorney">Power of Attorney</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd}>
              Create Directive
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}


