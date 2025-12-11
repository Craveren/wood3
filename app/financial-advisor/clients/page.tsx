'use client'

import * as React from 'react'
import { RoleBasedSidebar } from '@/components/sidebar/RoleBasedSidebar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@woodpecker/ui'
import { Button } from '@woodpecker/ui'
import { Badge } from '@woodpecker/ui'
import { Input, Label } from '@woodpecker/ui'
import { Avatar, AvatarFallback } from '@woodpecker/ui'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@woodpecker/ui'
import { Icon } from '@iconify/react'
import { useLocalStorage } from '@/lib/hooks/use-local-storage'
import { formatDate } from '@woodpecker/utils'
import { motion } from 'framer-motion'
import { cn } from '@woodpecker/utils'
import Link from 'next/link'

interface FinancialClient {
  id: string
  name: string
  email: string
  phone?: string
  portfolioValue: number
  status: 'active' | 'pending' | 'inactive'
  lastContact?: string
  plansCount: number
  revenue: number
  joinedAt: string
  riskProfile?: 'conservative' | 'moderate' | 'aggressive'
}

export default function FinancialAdvisorClientsPage() {
  const [clients, setClients] = useLocalStorage<FinancialClient[]>('financial-advisor-clients', [
    {
      id: '1',
      name: 'John Smith',
      email: 'john.smith@example.com',
      phone: '+27 82 123 4567',
      portfolioValue: 2500000,
      status: 'active',
      lastContact: '2024-01-15',
      plansCount: 3,
      revenue: 2500,
      joinedAt: '2023-06-01',
      riskProfile: 'moderate',
    },
    {
      id: '2',
      name: 'Sarah Williams',
      email: 'sarah.w@example.com',
      portfolioValue: 1800000,
      status: 'active',
      lastContact: '2024-01-10',
      plansCount: 2,
      revenue: 1500,
      joinedAt: '2023-08-15',
      riskProfile: 'conservative',
    },
    {
      id: '3',
      name: 'Michael Brown',
      email: 'michael.b@example.com',
      portfolioValue: 4500000,
      status: 'active',
      lastContact: '2024-01-18',
      plansCount: 5,
      revenue: 4500,
      joinedAt: '2023-04-10',
      riskProfile: 'aggressive',
    },
  ])

  const [searchQuery, setSearchQuery] = React.useState('')
  const [filterStatus, setFilterStatus] = React.useState<'all' | 'active' | 'pending' | 'inactive'>('all')
  const [isAddClientOpen, setIsAddClientOpen] = React.useState(false)

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         client.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterStatus === 'all' || client.status === filterStatus
    return matchesSearch && matchesFilter
  })

  const stats = React.useMemo(() => ({
    total: clients.length,
    active: clients.filter(c => c.status === 'active').length,
    totalPortfolio: clients.reduce((sum, c) => sum + c.portfolioValue, 0),
    monthlyRevenue: clients.reduce((sum, c) => sum + c.revenue, 0),
  }), [clients])

  return (
    <div className="flex h-screen bg-background">
      <RoleBasedSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  Client Portfolio Management
                </h1>
                <p className="text-muted-foreground">
                  Manage your financial planning clients and their investment portfolios
                </p>
              </div>
              <Dialog open={isAddClientOpen} onOpenChange={setIsAddClientOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-foreground text-background hover:bg-foreground/90">
                    <Icon icon="solar:user-plus-bold-duotone" className="h-4 w-4 mr-2" />
                    Add Client
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add New Client</DialogTitle>
                    <DialogDescription>
                      Add a new client to your financial planning portfolio
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="client-name">Client Name *</Label>
                      <Input id="client-name" placeholder="Enter client name" />
                    </div>
                    <div>
                      <Label htmlFor="client-email">Email *</Label>
                      <Input id="client-email" type="email" placeholder="client@example.com" />
                    </div>
                    <div>
                      <Label htmlFor="client-phone">Phone</Label>
                      <Input id="client-phone" type="tel" placeholder="+27 12 345 6789" />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddClientOpen(false)}>Cancel</Button>
                    <Button onClick={() => setIsAddClientOpen(false)}>Add Client</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Card className="border border-border/40 hover:border-border/60 transition-all">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Total Clients</p>
                      <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                    </div>
                    <div className="h-12 w-12 rounded-xl bg-foreground/5 flex items-center justify-center border border-border/40">
                      <Icon icon="solar:users-group-two-rounded-bold-duotone" className="h-6 w-6 text-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-border/60 hover:border-border hover:shadow-lg transition-all">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Active Clients</p>
                      <p className="text-2xl font-bold text-foreground">{stats.active}</p>
                    </div>
                    <div className="h-12 w-12 rounded-xl bg-foreground/5 flex items-center justify-center border border-border/40">
                      <Icon icon="solar:check-circle-bold-duotone" className="h-6 w-6 text-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-border/60 hover:border-border hover:shadow-lg transition-all">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Total Portfolio Value</p>
                      <p className="text-2xl font-bold text-foreground">
                        R{(stats.totalPortfolio / 1000000).toFixed(1)}M
                      </p>
                    </div>
                    <div className="h-12 w-12 rounded-xl bg-foreground/5 flex items-center justify-center border border-border/40">
                      <Icon icon="solar:wallet-bold-duotone" className="h-6 w-6 text-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-border/60 hover:border-border hover:shadow-lg transition-all">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Monthly Revenue</p>
                      <p className="text-2xl font-bold text-foreground">
                        R{stats.monthlyRevenue.toLocaleString()}
                      </p>
                    </div>
                    <div className="h-12 w-12 rounded-xl bg-foreground/5 flex items-center justify-center border border-border/40">
                      <Icon icon="solar:chart-bold-duotone" className="h-6 w-6 text-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Icon icon="solar:magnifer-bold" className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search clients by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 border-border/60"
              />
            </div>
            <div className="flex gap-2">
              {(['all', 'active', 'pending', 'inactive'] as const).map((status) => (
                <Button
                  key={status}
                  variant={filterStatus === status ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus(status)}
                  className={cn(
                    filterStatus === status 
                      ? 'bg-foreground text-background' 
                      : 'border-border/60'
                  )}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Clients Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredClients.map((client) => (
              <motion.div
                key={client.id}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="border border-border/60 hover:border-border hover:shadow-lg transition-all h-full">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12 border-2 border-border/60">
                          <AvatarFallback className="bg-foreground/5 text-foreground font-semibold">
                            {client.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <CardTitle className="text-base font-semibold">{client.name}</CardTitle>
                          <CardDescription className="text-xs mt-0.5">
                            {client.plansCount} {client.plansCount === 1 ? 'Plan' : 'Plans'}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge
                        variant={client.status === 'active' ? 'default' : 'secondary'}
                        className={cn(
                          'text-[10px] capitalize',
                          client.status === 'active' && 'bg-foreground/5 text-foreground border-border/60'
                        )}
                      >
                        {client.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Icon icon="solar:letter-bold-duotone" className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground truncate">{client.email}</span>
                      </div>
                      {client.phone && (
                        <div className="flex items-center gap-2 text-sm">
                          <Icon icon="solar:phone-bold-duotone" className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">{client.phone}</span>
                        </div>
                      )}
                    </div>

                    <div className="p-3 bg-muted/30 rounded-lg space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Portfolio Value</span>
                        <span className="font-bold text-foreground">
                          R{client.portfolioValue.toLocaleString('en-ZA')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Monthly Fee</span>
                        <span className="font-semibold text-foreground">
                          R{client.revenue.toLocaleString('en-ZA')}
                        </span>
                      </div>
                      {client.riskProfile && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Risk Profile</span>
                          <Badge variant="outline" className="text-xs capitalize">
                            {client.riskProfile}
                          </Badge>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 pt-3 border-t border-border/40">
                      <Link href={`/financial-advisor/clients/${client.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full border-border/60 hover:bg-muted/50">
                          <Icon icon="solar:document-text-bold-duotone" className="h-3.5 w-3.5 mr-1.5" />
                          View Details
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="icon"
                        className="border-border/60 hover:bg-muted/50"
                      >
                        <Icon icon="solar:chat-round-dots-bold-duotone" className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Empty State */}
          {filteredClients.length === 0 && (
            <Card className="border border-border/60">
              <CardContent className="py-16 text-center">
                <Icon icon="solar:users-group-two-rounded-bold-duotone" className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {searchQuery || filterStatus !== 'all' ? 'No clients found' : 'No clients yet'}
                </h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  {searchQuery || filterStatus !== 'all'
                    ? 'Try adjusting your search or filters.'
                    : 'Clients will appear here when they sign up for your financial planning services.'}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}

