'use client'

import * as React from 'react'
import { RoleBasedSidebar } from '@/components/sidebar/RoleBasedSidebar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@woodpecker/ui'
import { Button, Badge } from '@woodpecker/ui'
import { Icon } from '@iconify/react'
import { useDashboardData } from '@/lib/hooks/use-dashboard-data'
import { cn } from '@woodpecker/utils'
import { motion } from 'framer-motion'
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid,
  Tooltip, 
  Legend,
  BarChart,
  Bar,
  LineChart,
  Line,
} from 'recharts'

export default function EstateOverviewPage() {
  const dashboard = useDashboardData({ autoFetch: true })

  // Calculate estate value from real financial data
  const estateValue = React.useMemo(() => {
    return dashboard.financial.metrics.totalBalance || 0
  }, [dashboard.financial.metrics.totalBalance])

  // Asset distribution from real accounts
  const assetDistribution = React.useMemo(() => {
    const accounts = dashboard.financial.accounts
    const distribution = {
      'Bank Accounts': accounts
        .filter(a => ['cheque', 'savings'].includes(a.accountType || ''))
        .reduce((sum, a) => sum + (a.currentBalance || 0), 0),
      'Investments': accounts
        .filter(a => a.accountType === 'investment')
        .reduce((sum, a) => sum + (a.currentBalance || 0), 0),
      'Credit Cards': accounts
        .filter(a => a.accountType === 'credit_card')
        .reduce((sum, a) => sum + Math.abs(a.currentBalance || 0), 0),
    }
    return Object.entries(distribution)
      .filter(([_, value]) => value > 0)
      .map(([name, value]) => ({
        name,
        value: Math.abs(value),
        percentage: estateValue > 0 ? (Math.abs(value) / estateValue) * 100 : 0,
      }))
  }, [dashboard.financial.accounts, estateValue])

  // Estate value trend over time (last 6 months)
  const estateTrend = React.useMemo(() => {
    return dashboard.charts.data.map((month, index) => ({
      month: month.month,
      value: month.total,
      income: month.income,
      expenses: month.expenses,
    }))
  }, [dashboard.charts.data])

  // Monthly income vs expenses
  const incomeExpensesData = React.useMemo(() => {
    return dashboard.charts.data.map(month => ({
      month: month.month,
      Income: month.income,
      Expenses: month.expenses,
      Net: month.income - month.expenses,
    }))
  }, [dashboard.charts.data])

  // Account type breakdown
  const accountBreakdown = React.useMemo(() => {
    const accounts = dashboard.financial.accounts
    return {
      savings: accounts.filter(a => a.accountType === 'savings').length,
      cheque: accounts.filter(a => a.accountType === 'cheque').length,
      investment: accounts.filter(a => a.accountType === 'investment').length,
      credit: accounts.filter(a => a.accountType === 'credit_card').length,
    }
  }, [dashboard.financial.accounts])

  const COLORS = ['hsl(var(--foreground))', 'hsl(var(--primary))', 'hsl(var(--accent))', 'hsl(var(--muted-foreground))']

  const completionPercentage = React.useMemo(() => {
    const stats = dashboard.legacy.stats
    const total = stats.stories.total + stats.documents.total + stats.family.total + stats.tasks.total
    const completed = stats.stories.completed + stats.documents.completed + stats.family.completed + stats.tasks.completed
    return total > 0 ? Math.round((completed / total) * 100) : 0
  }, [dashboard.legacy.stats])

  return (
    <div className="flex h-screen bg-background">
      <RoleBasedSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Estate Overview
            </h1>
            <p className="text-muted-foreground">
              Comprehensive view of your estate value, assets, and financial health
            </p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="border border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Estate Value</p>
                    <p className="text-2xl font-bold text-foreground">
                      R{estateValue.toLocaleString('en-ZA', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                    </p>
                  </div>
                  <Icon icon="solar:wallet-bold-duotone" className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Monthly Income</p>
                    <p className="text-2xl font-bold text-green-600">
                      R{dashboard.financial.metrics.monthlyIncome.toLocaleString('en-ZA')}
                    </p>
                  </div>
                  <Icon icon="solar:chart-2-bold-duotone" className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Monthly Expenses</p>
                    <p className="text-2xl font-bold text-red-600">
                      R{dashboard.financial.metrics.monthlyExpenses.toLocaleString('en-ZA')}
                    </p>
                  </div>
                  <Icon icon="solar:chart-bold-duotone" className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/60">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Estate Completion</p>
                    <p className="text-2xl font-bold text-foreground">
                      {completionPercentage}%
                    </p>
                  </div>
                  <Icon icon="solar:check-circle-bold-duotone" className="h-8 w-8 text-foreground" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Estate Value Trend */}
            <Card className="border border-border/60">
              <CardHeader>
                <CardTitle>Estate Value Trend</CardTitle>
                <CardDescription>Total estate value over the past 6 months</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={estateTrend}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--foreground))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--foreground))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => `R${value.toLocaleString('en-ZA')}`}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke="hsl(var(--foreground))" 
                      fillOpacity={1} 
                      fill="url(#colorValue)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Asset Distribution */}
            <Card className="border border-border/60">
              <CardHeader>
                <CardTitle>Asset Distribution</CardTitle>
                <CardDescription>Breakdown of your estate by asset type</CardDescription>
              </CardHeader>
              <CardContent>
                {assetDistribution.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={assetDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}
                          outerRadius={80}
                          fill="hsl(var(--foreground))"
                          dataKey="value"
                        >
                          {assetDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value: number) => `R${value.toLocaleString('en-ZA')}`}
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--background))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-4 space-y-2">
                      {assetDistribution.map((asset, index) => (
                        <div key={asset.name} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div 
                              className="h-3 w-3 rounded-full" 
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            <span className="text-muted-foreground">{asset.name}</span>
                          </div>
                          <span className="font-semibold">
                            R{asset.value.toLocaleString('en-ZA')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-[250px] text-center">
                    <Icon icon="solar:chart-2-bold-duotone" className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground">No asset data available</p>
                    <p className="text-xs text-muted-foreground mt-1">Add financial accounts to see distribution</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Income vs Expenses */}
          <Card className="border border-border/60 mb-6">
            <CardHeader>
              <CardTitle>Income vs Expenses</CardTitle>
              <CardDescription>Monthly income and expenses comparison</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={incomeExpensesData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => `R${value.toLocaleString('en-ZA')}`}
                  />
                  <Legend />
                  <Bar dataKey="Income" fill="hsl(var(--chart-1))" />
                  <Bar dataKey="Expenses" fill="hsl(var(--chart-2))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Account Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border border-border/60">
              <CardHeader>
                <CardTitle>Account Summary</CardTitle>
                <CardDescription>Breakdown by account type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border border-border/40 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Icon icon="solar:wallet-money-bold-duotone" className="h-5 w-5 text-foreground" />
                      <span className="text-sm font-medium">Savings Accounts</span>
                    </div>
                    <Badge variant="outline">{accountBreakdown.savings}</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border border-border/40 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Icon icon="solar:card-bold-duotone" className="h-5 w-5 text-foreground" />
                      <span className="text-sm font-medium">Cheque Accounts</span>
                    </div>
                    <Badge variant="outline">{accountBreakdown.cheque}</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border border-border/40 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Icon icon="solar:chart-2-bold-duotone" className="h-5 w-5 text-foreground" />
                      <span className="text-sm font-medium">Investment Accounts</span>
                    </div>
                    <Badge variant="outline">{accountBreakdown.investment}</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border border-border/40 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Icon icon="solar:card-send-bold-duotone" className="h-5 w-5 text-foreground" />
                      <span className="text-sm font-medium">Credit Cards</span>
                    </div>
                    <Badge variant="outline">{accountBreakdown.credit}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/60">
              <CardHeader>
                <CardTitle>Financial Health</CardTitle>
                <CardDescription>Overall financial wellness score</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Health Score</span>
                      <span className="text-2xl font-bold">
                        {Math.round(dashboard.financial.metrics.financialHealth)}/100
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-3">
                      <div 
                        className="bg-foreground h-3 rounded-full transition-all"
                        style={{ width: `${dashboard.financial.metrics.financialHealth}%` }}
                      />
                    </div>
                  </div>
                  <div className="space-y-2 pt-4 border-t border-border/40">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Savings Rate</span>
                      <span className="font-semibold">
                        {dashboard.financial.metrics.savingsRate.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Net Worth</span>
                      <span className="font-semibold">
                        R{dashboard.financial.metrics.netWorth.toLocaleString('en-ZA')}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

