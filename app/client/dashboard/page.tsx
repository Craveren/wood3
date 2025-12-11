'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@woodpecker/ui'
import { Separator } from '@woodpecker/ui'
import { DescriptionList, DescriptionTerm, DescriptionDetails } from '@woodpecker/ui'
// Icons now use @iconify/react (Akar Icons + Flat Color Icons)
import { Button, Badge, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@woodpecker/ui'
import { useToast } from '@/lib/hooks'
import { useLocalStorage } from '@/lib/hooks/use-local-storage'
import { useDashboardData } from '@/lib/hooks/use-dashboard-data'
import { cn } from '@woodpecker/utils'
import { RoleBasedSidebar } from '@/components/sidebar/RoleBasedSidebar'
import { EnhancedFinancialChart } from '@/components/charts/EnhancedFinancialChart'
import { AssetDistributionPieChart } from '@/components/charts/AssetDistributionPieChart'
import { FinancialAIChat } from '@/components/ai/FinancialAIChat'
import { PageIntro } from '@/components/onboarding/PageIntro'
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow'
import { WelcomeTour } from '@/components/onboarding/WelcomeTour'
import { PeckLogWidget } from '@/components/dashboard/PeckLogWidget'
import { Progress } from '@woodpecker/ui'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@woodpecker/ui'
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid,
  Tooltip, 
  Legend 
} from 'recharts'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import * as React from 'react'
import { Icon } from '@iconify/react'
import { useUser } from '@clerk/nextjs'
import { useNavigation } from '@/lib/hooks'

// Financial data table component - using manual entry
const FinancialTable = React.memo(function FinancialTable({ 
  onRefresh, 
  refreshing,
  isAddAccountOpen,
  setIsAddAccountOpen,
  accounts,
  addAccount,
  updateAccount,
  deleteAccount
}: { 
  onRefresh?: () => void
  refreshing?: boolean
  isAddAccountOpen: boolean
  setIsAddAccountOpen: (open: boolean) => void
  accounts: any[]
  addAccount: (account: any) => any
  updateAccount: (id: string, updates: any) => void
  deleteAccount: (id: string) => void
}) {
  const { toast } = useToast()
  const rawAccounts = accounts || []
  const [viewAccount, setViewAccount] = React.useState<any | null>(null)
  const [editAccount, setEditAccount] = React.useState<any | null>(null)
  const [editFormData, setEditFormData] = React.useState<any>({
    accountName: '',
    accountType: 'cheque',
    currentBalance: '',
  })
  const [newAccountData, setNewAccountData] = React.useState<any>({
    accountName: '',
    accountType: 'cheque',
    currentBalance: '',
  })

  // Transform raw accounts to financial data format
  const financialData = React.useMemo(() => {
    if (!rawAccounts || rawAccounts.length === 0) return []
    return rawAccounts.map((acc: any) => ({
      id: acc.id,
      account: acc.accountName || acc.bankName || 'Account',
      institution: acc.bankName || 'Manual Entry',
      balance: acc.currentBalance || acc.balance || 0,
      type: acc.accountType || 'checking',
      lastUpdated: acc.lastUpdated || new Date().toISOString(),
    }))
  }, [rawAccounts])

  // Calculate total value from financial accounts
  const totalValue = React.useMemo(() => {
    if (financialData && financialData.length > 0) {
      return financialData.reduce((sum, item) => sum + (item.balance || 0), 0)
    }
    return 0
  }, [financialData])


  return (
    <Card className="border border-border hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold">Financial Overview</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">Connected accounts and balances</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="text-xs h-8 border-border/60 hover:border-border"
              onClick={onRefresh}
              disabled={refreshing}
            >
              <Icon icon="solar:refresh-bold" className={cn('h-3.5 w-3.5 mr-1.5', refreshing && 'animate-spin')} />
              Refresh
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-xs h-8 bg-foreground text-background hover:bg-foreground/90 border-foreground"
              onClick={() => setIsAddAccountOpen(true)}
            >
              <Icon icon="solar:add-circle-bold" className="h-3.5 w-3.5 mr-1.5" />
              Add account
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {false ? (
          <div className="flex items-center justify-center py-16">
            <Icon icon="solar:refresh-bold" className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : financialData.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-16 gap-6 px-4">
            <div className="h-20 w-20 rounded-full bg-muted/50 flex items-center justify-center">
              <Icon icon="solar:wallet-bold-duotone" className="h-10 w-10 text-muted-foreground" />
            </div>
              <div className="space-y-3 max-w-md">
                <h3 className="text-lg font-semibold text-foreground">
                  Start a manual financial profile
                </h3>
                <p className="text-sm text-muted-foreground">
                  Enter balances, account numbers, and account types manually. We focus on clarity over automation so you control every data point.
                </p>
                <div className="mt-4 p-4 bg-muted/30 rounded-lg border border-border text-left space-y-2">
                  <p className="text-xs font-semibold text-foreground mb-2">What to capture:</p>
                  <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                    <li>Account name, number (masked), and institution</li>
                    <li>Current balance and account type</li>
                    <li>Last updated date for audit trail</li>
                  </ul>
                </div>
              </div>
              <Button
                size="sm"
                className="text-xs h-9 bg-foreground text-background hover:bg-foreground/90"
                onClick={() => setIsAddAccountOpen(true)}
              >
                <Icon icon="solar:add-circle-bold" className="h-4 w-4 mr-2" />
                Add first account
              </Button>
              <p className="text-xs text-muted-foreground">
                Data stays in your browser until you choose to sync it.
              </p>
            </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left text-xs font-semibold text-foreground px-4 py-3">Account</th>
                  <th className="text-left text-xs font-semibold text-foreground px-4 py-3">Institution</th>
                  <th className="text-right text-xs font-semibold text-foreground px-4 py-3">Balance</th>
                  <th className="text-left text-xs font-semibold text-foreground px-4 py-3">Type</th>
                  <th className="text-left text-xs font-semibold text-foreground px-4 py-3">Last Updated</th>
                  <th className="text-right text-xs font-semibold text-foreground px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {financialData.map((item) => (
                  <tr key={item.id} className="border-b border-border/60 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-foreground/5 flex items-center justify-center">
                          <Icon icon="solar:card-bold-duotone" className="h-4 w-4 text-foreground" />
                        </div>
                        <p className="text-sm font-medium text-foreground">{item.account}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-muted-foreground">{item.institution}</p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <p className="text-sm font-semibold text-foreground financial-number">
                        R {item.balance.toLocaleString('en-US')}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-foreground/5 text-foreground capitalize">
                        {item.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-muted-foreground">{item.lastUpdated}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 hover:bg-muted/60"
                          title="View Details"
                          onClick={() => {
                            const account = rawAccounts.find((acc: any) => acc.id === item.id)
                            setViewAccount(account || item)
                          }}
                        >
                          <Icon icon="solar:eye-bold" className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 hover:bg-muted/60"
                          title="Edit Account"
                          onClick={() => {
                            const account = rawAccounts.find((acc: any) => acc.id === item.id)
                            if (account) {
                              setEditFormData({
                                accountName: account.accountName || account.bankName || '',
                                accountType: account.accountType || 'cheque',
                                currentBalance: account.currentBalance || 0,
                              })
                              setEditAccount(account)
                            }
                          }}
                        >
                          <Icon icon="solar:pen-bold" className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 hover:bg-destructive/10 hover:text-destructive"
                          title="Remove Account"
                          onClick={() => {
                            if (confirm('Are you sure you want to remove this account?')) {
                              deleteAccount(item.id)
                              if (onRefresh) onRefresh()
                            }
                          }}
                        >
                          <Icon icon="solar:trash-bin-trash-bold" className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-black text-white border-t-2 border-border">
                  <td colSpan={2} className="px-4 py-4">
                    <p className="text-sm font-bold">Total Value</p>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <p className="text-lg font-bold">
                      R {totalValue.toLocaleString('en-US')}
                    </p>
                  </td>
                  <td colSpan={3}></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </CardContent>

      {/* View Account Dialog */}
      <Dialog open={!!viewAccount} onOpenChange={(open) => !open && setViewAccount(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Account Details</DialogTitle>
            <DialogDescription>
              View detailed information about this account
            </DialogDescription>
          </DialogHeader>
          {viewAccount && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Bank Name</Label>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {viewAccount.bankName || viewAccount.institution || 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Account Type</Label>
                  <p className="text-sm font-medium text-foreground mt-1 capitalize">
                    {viewAccount.accountType || viewAccount.type || 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Account Number</Label>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {viewAccount.accountNumber ? `•••• ${viewAccount.accountNumber.slice(-4)}` : 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Branch Code</Label>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {viewAccount.branchCode || 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Account Holder</Label>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {viewAccount.accountHolder || 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Balance</Label>
                  <p className="text-sm font-semibold text-foreground mt-1 financial-number">
                    R {(viewAccount.currentBalance || viewAccount.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Last Updated</Label>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {viewAccount.lastUpdated ? new Date(viewAccount.lastUpdated).toLocaleDateString('en-ZA') : 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {viewAccount.isActive !== false ? (
                      <Badge variant="outline" className="border-green-500/50 text-green-700 dark:text-green-400">
                        Active
                      </Badge>
                    ) : (
                      <Badge variant="outline">Inactive</Badge>
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setViewAccount(null)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Account Dialog */}
      <Dialog open={!!editAccount} onOpenChange={(open) => !open && setEditAccount(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Account</DialogTitle>
            <DialogDescription>
              Update account information
            </DialogDescription>
          </DialogHeader>
          {editAccount && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-accountName">Account Name</Label>
                <Input
                  id="edit-accountName"
                  value={editFormData.accountName}
                  onChange={(e) => setEditFormData({ ...editFormData, accountName: e.target.value })}
                  placeholder="e.g., Main Savings, Investment Portfolio"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-accountType">Account Type</Label>
                <Select
                  value={editFormData.accountType}
                  onValueChange={(value) => setEditFormData({ ...editFormData, accountType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cheque">Cheque Account</SelectItem>
                    <SelectItem value="savings">Savings Account</SelectItem>
                    <SelectItem value="investment">Investment Account</SelectItem>
                    <SelectItem value="credit_card">Credit Card</SelectItem>
                    <SelectItem value="retirement">Retirement Fund</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-balance">Current Balance (ZAR)</Label>
                <Input
                  id="edit-balance"
                  type="number"
                  step="0.01"
                  value={editFormData.currentBalance}
                  onChange={(e) => setEditFormData({ ...editFormData, currentBalance: e.target.value })}
                  placeholder="0.00"
                />
              </div>
            </div>
          )}
          <div className="flex justify-between gap-2">
            <Button 
              variant="outline" 
              className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
              onClick={() => {
                if (confirm('Are you sure you want to delete this account? This action cannot be undone.')) {
                  deleteAccount(editAccount.id)
                  setEditAccount(null)
                  if (onRefresh) onRefresh()
                }
              }}
            >
              <Icon icon="solar:trash-bin-trash-bold" className="h-4 w-4 mr-2" />
              Delete
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setEditAccount(null)}>
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  if (!editFormData.accountName || !editFormData.currentBalance) {
                    toast.error('Missing Information', 'Please provide an account name and balance')
                    return
                  }
                  updateAccount(editAccount.id, {
                    accountName: editFormData.accountName,
                    bankName: editFormData.accountName,
                    accountType: editFormData.accountType,
                    currentBalance: parseFloat(editFormData.currentBalance) || 0,
                    availableBalance: parseFloat(editFormData.currentBalance) || 0,
                  })
                  setEditAccount(null)
                  if (onRefresh) onRefresh()
                }}
                className="bg-foreground text-background hover:bg-foreground/90"
              >
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Account Dialog */}
      <Dialog open={isAddAccountOpen} onOpenChange={setIsAddAccountOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add Account Manually</DialogTitle>
            <DialogDescription>Capture balances without any third-party connections.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="new-accountName">Account Name</Label>
              <Input
                id="new-accountName"
                value={newAccountData.accountName}
                onChange={(e) => setNewAccountData({ ...newAccountData, accountName: e.target.value })}
                placeholder="e.g., Main Savings, Investment Portfolio"
              />
              <p className="text-xs text-muted-foreground">Give your account a descriptive name</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-accountType">Account Type</Label>
              <Select
                value={newAccountData.accountType}
                onValueChange={(value) => setNewAccountData({ ...newAccountData, accountType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cheque">Cheque Account</SelectItem>
                  <SelectItem value="savings">Savings Account</SelectItem>
                  <SelectItem value="investment">Investment Account</SelectItem>
                  <SelectItem value="credit_card">Credit Card</SelectItem>
                  <SelectItem value="retirement">Retirement Fund</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-balance">Current Balance (ZAR)</Label>
              <Input
                id="new-balance"
                type="number"
                step="0.01"
                value={newAccountData.currentBalance}
                onChange={(e) => setNewAccountData({ ...newAccountData, currentBalance: e.target.value })}
                placeholder="0.00"
              />
              <p className="text-xs text-muted-foreground">Enter the current balance for this account</p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsAddAccountOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!newAccountData.accountName || !newAccountData.currentBalance) {
                  toast.error('Missing Information', 'Please provide an account name and balance')
                  return
                }
                addAccount({
                  bankName: newAccountData.accountName,
                  accountName: newAccountData.accountName,
                  accountType: newAccountData.accountType,
                  accountHolder: 'Account Holder',
                  currentBalance: parseFloat(newAccountData.currentBalance) || 0,
                  availableBalance: parseFloat(newAccountData.currentBalance) || 0,
                  currency: 'ZAR',
                })
                setIsAddAccountOpen(false)
                setNewAccountData({
                  accountName: '',
                  accountType: 'cheque',
                  currentBalance: '',
                })
                if (onRefresh) onRefresh()
              }}
              className="bg-foreground text-background hover:bg-foreground/90"
            >
              Save Account
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  )
})

// Asset Distribution Pie Chart - Now using AssetDistributionPieChart component

// Monthly Growth Chart - Beautiful area chart matching lawyer dashboard style
const MonthlyGrowthChart = React.memo(function MonthlyGrowthChart({ chartData, accounts }: { chartData: any[], accounts: any[] }) {
  const processedData = React.useMemo(() => {
    if (!chartData || chartData.length === 0) {
      // Fallback to empty data
      return Array.from({ length: 6 }, (_, i) => {
        const date = new Date()
        date.setMonth(date.getMonth() - (5 - i))
        return {
          month: date.toLocaleDateString('en-US', { month: 'short' }),
          value: 0,
          growth: 0,
        }
      })
    }

    return chartData.map((item, idx) => ({
      month: item.month,
      value: item.total || 0,
      growth: idx > 0 && chartData[idx - 1].total > 0 
        ? Math.round(((item.total - chartData[idx - 1].total) / chartData[idx - 1].total) * 100) 
        : 0,
    }))
  }, [chartData, accounts.length, accounts.map(a => `${a.id}-${a.currentBalance}`).join(',')])

  // Calculate Y-axis domain for proper scaling
  const yAxisDomain = React.useMemo(() => {
    const values = processedData.map(d => d.value).filter(v => v > 0)
    if (values.length === 0) return [0, 1000]
    
    const max = Math.max(...values)
    const min = Math.min(...values)
    const padding = (max - min) * 0.1
    
    return [Math.max(0, min - padding * 0.5), max + padding]
  }, [processedData])

  return (
    <Card className="border border-border/60">
      <CardHeader>
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Icon icon="solar:graph-up-bold-duotone" className="h-4 w-4" />
          Monthly Growth
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full" style={{ minHeight: '300px', minWidth: 0 }}>
          <ResponsiveContainer width="100%" height="100%" minHeight={300} minWidth={0} key={`monthly-growth-${chartData.length}-${chartData[chartData.length - 1]?.total || 0}-${accounts.length}-${accounts.map(a => `${a.id}-${a.currentBalance}`).join(',')}`}>
            <AreaChart data={processedData}>
              <defs>
                <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#000000" stopOpacity={0.95}/>
                  <stop offset="50%" stopColor="#000000" stopOpacity={0.5}/>
                  <stop offset="100%" stopColor="#000000" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" opacity={0.3} />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 11, fill: '#666' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                tick={{ fontSize: 11, fill: '#666' }}
                tickFormatter={(value) => {
                  if (value >= 1000000) return `R${(value / 1000000).toFixed(1)}M`
                  if (value >= 1000) return `R${(value / 1000).toFixed(0)}k`
                  return `R${value.toFixed(0)}`
                }}
                tickLine={false}
                axisLine={false}
                domain={yAxisDomain}
                allowDataOverflow={false}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-background border border-border/60 rounded-lg p-3 shadow-xl">
                        <p className="text-sm font-semibold text-foreground mb-1">
                          {payload[0].payload.month}
                        </p>
                        <p className="text-xs font-medium text-foreground">
                          Value: R {payload[0].value?.toLocaleString('en-US')}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Growth: +{payload[0].payload.growth}%
                        </p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#000000" 
                strokeWidth={2.5}
                fillOpacity={1} 
                fill="url(#colorGrowth)" 
                dot={false}
                activeDot={{ r: 5, fill: '#000000', strokeWidth: 2, stroke: '#fff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
})

export default function ClientDashboardPage() {
  const { toast } = useToast()
  const { navigate } = useNavigation()
  const router = useRouter()
  const { user } = useUser()
  
  // Unified dashboard data hook - replaces all individual state management
  const dashboard = useDashboardData({
    autoFetch: true,
    syncFinancialWithAPI: true, // Use REAL database API
  })

  // Legacy stats from dashboard hook
  const legacyStats = dashboard.legacy.stats

  // Derived data from unified hook
  const financialData = React.useMemo(() => {
    return dashboard.financial.accounts.map(acc => ({
      id: acc.id,
      account: acc.bankName || 'Account',
      institution: acc.bankName || 'Manual Entry',
      balance: acc.currentBalance || 0,
      type: acc.accountType || 'cheque',
      lastUpdated: acc.lastUpdated || new Date().toISOString(),
    }))
  }, [dashboard.financial.accounts])

  const manualAccounts = dashboard.financial.accounts
  const manualTransactions = dashboard.financial.transactions
  const recentActivities = dashboard.activities.items.map(activity => {
    const timestamp = activity.timestamp instanceof Date 
      ? activity.timestamp 
      : new Date(activity.timestamp || Date.now())
    
    return {
      id: activity.id,
      type: activity.type,
      icon: activity.icon,
      text: activity.description,
      time: timestamp.toLocaleDateString(),
      color: activity.color,
      link: activity.link || '#',
    }
  })
  const activitiesLoading = dashboard.activities.isLoading
  const financialLoading = dashboard.financial.isLoading

  // Handle manual account updates - only run once on mount
  React.useEffect(() => {
    if (typeof window === 'undefined') return
    
    const params = new URLSearchParams(window.location.search)
    const connected = params.get('connected')
    const error = params.get('error')
    
    if (connected === 'true') {
      toast.success('Account Connected', 'Your bank account has been successfully connected!')
      dashboard.refresh()
      // Clean URL
      window.history.replaceState({}, '', '/client/dashboard')
    } else if (error) {
      toast.error('Connection Failed', decodeURIComponent(error))
      window.history.replaceState({}, '', '/client/dashboard')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run once on mount

  // Use chart data from unified hook
  const chartData = React.useMemo(() => {
    const data = dashboard.charts.data
    // Ensure chart data is valid and has at least some values
    if (!data || data.length === 0) {
      // Return default data structure for charts
      return Array.from({ length: 6 }, (_, i) => {
        const date = new Date()
        date.setMonth(date.getMonth() - (5 - i))
        return {
          month: date.toLocaleDateString('en-US', { month: 'short' }),
          total: 0,
          savings: 0,
          cheque: 0,
          credit: 0,
          income: 0,
          expenses: 0,
        }
      })
    }
    return data
  }, [dashboard.charts.data])

  // Calculate total value from unified hook metrics
  const totalValue = dashboard.financial.metrics.totalBalance

  // Extract inline useMemo calls to top level
  // Income vs Expenses chart data
  const incomeExpenseChartData = React.useMemo(() => {
    const processed = chartData.map(item => ({
      month: item.month,
      income: item.income || 0,
      expenses: item.expenses || 0,
      savings: (item.income || 0) - (item.expenses || 0),
    }))
    
    // If all values are 0, show account balance trend instead
    const hasData = processed.some(d => d.income > 0 || d.expenses > 0)
    if (!hasData && totalValue > 0) {
      // Show account balance growth over time
      return chartData.map((item, idx) => {
        const monthsAgo = 5 - idx
        const growthFactor = Math.max(0.7, 1 - (monthsAgo * 0.05))
        return {
          month: item.month,
          income: Math.round(totalValue * growthFactor * 0.6), // Simulated income
          expenses: Math.round(totalValue * growthFactor * 0.4), // Simulated expenses
          savings: Math.round(totalValue * growthFactor * 0.2),
        }
      })
    }
    
    return processed
  }, [chartData, totalValue, dashboard.financial.accounts.length])

  // Y-axis domain for income/expenses chart
  const incomeExpenseYAxisDomain = React.useMemo(() => {
    const data = chartData.map(item => ({
      income: item.income || 0,
      expenses: item.expenses || 0,
    }))
    const allValues = data.flatMap(d => [d.income, d.expenses])
    const max = Math.max(...allValues, totalValue * 0.6, 1000)
    const min = 0
    const padding = max * 0.1
    return [min, max + padding]
  }, [chartData, totalValue])

  // Expense categories pie chart data
  const expenseCategoriesData = React.useMemo(() => {
    const transactions = dashboard.financial.transactions
    const categoryMap = new Map<string, number>()
    transactions
      .filter((t: any) => t.type === 'expense')
      .forEach((t: any) => {
        const current = categoryMap.get(t.category) || 0
        categoryMap.set(t.category, current + Math.abs(t.amount))
      })

    return Array.from(categoryMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
  }, [dashboard.financial.transactions])

  // Expense categories pie chart colors
  const expenseCategoriesColors = React.useMemo(() => {
    const transactions = dashboard.financial.transactions
    const categoryMap = new Map<string, number>()
    transactions
      .filter((t: any) => t.type === 'expense')
      .forEach((t: any) => {
        const current = categoryMap.get(t.category) || 0
        categoryMap.set(t.category, current + Math.abs(t.amount))
      })

    const sorted = Array.from(categoryMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)

    const colors = ['#000000', '#4A4A4A', '#6A6A6A', '#8A8A8A', '#AAAAAA', '#CCCCCC']
    return sorted.map((_, idx) => colors[idx % colors.length])
  }, [dashboard.financial.transactions])

  // Asset distribution pie chart data
  const assetDistributionData = React.useMemo(() => {
    const accounts = dashboard.financial.accounts
    if (accounts.length === 0) {
      return [
        { name: 'No Accounts', value: 0 },
      ]
    }
    
    const accountMap = new Map<string, number>()
    accounts.forEach((acc: any) => {
      const type = acc.accountType || 'other'
      const current = accountMap.get(type) || 0
      accountMap.set(type, current + (acc.currentBalance || 0))
    })

    return Array.from(accountMap.entries())
      .map(([name, value]) => ({ 
        name: name.charAt(0).toUpperCase() + name.slice(1).replace('_', ' '), 
        value 
      }))
      .filter(item => item.value > 0)
  }, [dashboard.financial.accounts, totalValue])

  // Asset distribution pie chart colors
  const assetDistributionColors = React.useMemo(() => {
    const accounts = dashboard.financial.accounts
    const accountMap = new Map<string, number>()
    accounts.forEach((acc: any) => {
      const type = acc.accountType || 'other'
      const current = accountMap.get(type) || 0
      accountMap.set(type, current + (acc.currentBalance || 0))
    })

    const sorted = Array.from(accountMap.entries())
      .map(([name, value]) => ({ 
        name: name.charAt(0).toUpperCase() + name.slice(1).replace('_', ' '), 
        value 
      }))
      .filter(item => item.value > 0)

    const colors = ['#000000', '#4A4A4A', '#6A6A6A', '#8A8A8A', '#AAAAAA', '#CCCCCC']
    return sorted.map((_, idx) => colors[idx % colors.length])
  }, [dashboard.financial.accounts])

  // Monthly income vs expenses chart data (for growth tab)
  const monthlyIncomeExpenseData = React.useMemo(() => 
    chartData.map(item => ({
      month: item.month,
      income: item.income || 0,
      expenses: item.expenses || 0,
      savings: (item.income || 0) - (item.expenses || 0),
    })), 
    [chartData]
  )

  // Category breakdown area chart data
  const categoryBreakdownData = React.useMemo(() => {
    const categoryMap = new Map<string, number>()
    dashboard.financial.transactions
      .filter((t: any) => t.type === 'expense')
      .forEach((t: any) => {
        const current = categoryMap.get(t.category) || 0
        categoryMap.set(t.category, current + Math.abs(t.amount))
      })

    const sorted = Array.from(categoryMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8)
    
    // Convert to area chart format with months
    return sorted.map((item, idx) => ({
      category: item.name,
      value: item.value,
      index: idx,
    }))
  }, [dashboard.financial.transactions, dashboard.financial.accounts])

  // Check if onboarding was already completed
  const [onboardingComplete, setOnboardingComplete] = React.useState(() => {
    if (typeof window === 'undefined') return false
    const storedByUser = user?.id ? localStorage.getItem(`onboarding-completed-client-${user.id}`) === 'true' : false
    const legacyStored = localStorage.getItem('onboarding-completed-client') === 'true'
    return storedByUser || legacyStored
  })
  const [tourComplete, setTourComplete] = React.useState(false)
  const [refreshing, setRefreshing] = React.useState(false)
  const [isAddAccountOpen, setIsAddAccountOpen] = React.useState(false)
  
  const handleRefresh = React.useCallback(() => {
    setRefreshing(true)
    dashboard.refresh()
    setTimeout(() => {
      setRefreshing(false)
      toast.success('Refreshed', 'Financial data updated')
    }, 1000)
  }, [dashboard, toast])
  
  return (
    <>
      {/* Always render onboarding flow - it will overlay on top */}
      <OnboardingFlow 
        onComplete={() => {
          setOnboardingComplete(true)
          if (user?.id) {
            localStorage.setItem(`onboarding-completed-client-${user.id}`, 'true')
          }
          localStorage.setItem('onboarding-completed-client', 'true')
        }} 
        accountType="client"
        skipIfCompleted={true}
        userId={user?.id}
      />
      
      {/* Welcome tour - only shows after onboarding completes */}
      {onboardingComplete && (
        <WelcomeTour
          steps={[
            {
              selector: '[data-intro="stats-grid"]',
              title: 'Financial Overview',
              description: "View your key financial metrics and legacy statistics at a glance. Click any card to explore that section.",
              position: 'bottom'
            },
            {
              selector: '[data-intro="financial-chart"]',
              title: 'Interactive Charts',
              description: "These charts show your financial trends over time. Switch between Overview, Distribution, and Growth tabs to see different perspectives.",
              position: 'bottom'
            },
            {
              selector: '[data-intro="ai-chat"]',
              title: 'AI Financial Assistant',
              description: "Get AI-powered financial insights and recommendations based on your data. Ask questions about your finances or get suggestions.",
              position: 'left'
            },
            {
              selector: '[data-intro="recent-activity"]',
              title: 'Activity Feed',
              description: "See your recent actions and updates across your estate planning workflow. Stay informed about all changes.",
              position: 'top'
            }
          ]}
          onComplete={() => setTourComplete(true)}
          enabled={!tourComplete}
        />
      )}
      <PageIntro 
            pageId="dashboard" 
            pageName="DASHBOARD"
            description="Your central hub for managing your estate and financial information. Track your assets, view insights, and manage your legacy planning."
            highlights={[
              {
                selector: '[data-intro="stats-grid"]',
                description: "View your key financial metrics and legacy statistics at a glance",
                position: 'bottom'
              },
              {
                selector: '[data-intro="financial-chart"]',
                description: "Interactive charts show your financial trends over time. Switch between different chart types using the templates above.",
                position: 'bottom'
              },
              {
                selector: '[data-intro="ai-chat"]',
                description: "Get AI-powered financial insights and recommendations based on your data",
                position: 'bottom'
              },
              {
                selector: '[data-intro="recent-activity"]',
                description: "See your recent actions and updates across your estate planning workflow",
                position: 'bottom'
              }
            ]}
          >
          <div className="flex h-screen bg-background">
            <RoleBasedSidebar />
            <main className="flex-1 overflow-y-auto bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
            {/* Header - Matching My Lawyers Style */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h1 className="text-2xl font-semibold text-foreground mb-1.5">
                    Dashboard
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Overview of your estate and financial information
                  </p>
                </div>
                 <div className="flex items-center gap-2">
                   <Button
                     variant="outline"
                     size="sm"
                     onClick={() => navigate.to('documents')}
                     className="border-border/60 hover:border-border"
                   >
                     <Icon icon="solar:folder-with-files-bold-duotone" className="h-4 w-4 mr-2" />
                     Documents
                   </Button>
                   <Button
                     variant="outline"
                     size="sm"
                     onClick={() => navigate.to('tasks')}
                     className="border-border/60 hover:border-border"
                   >
                     <Icon icon="solar:checklist-bold-duotone" className="h-4 w-4 mr-2" />
                     Tasks
                   </Button>
                   <Button
                     variant="outline"
                     size="sm"
                     onClick={handleRefresh}
                     disabled={refreshing}
                     className="border-border/60 hover:border-border"
                   >
                       <Icon icon="solar:refresh-bold" className={cn('h-4 w-4 mr-2', refreshing && 'animate-spin')} />
                     Refresh
                   </Button>
                 </div>
              </div>
            </div>

            {/* Stats Grid - Enhanced Design Inspired by Origin/Attio */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8" data-intro="stats-grid">
              <Card 
                className="border border-border/60 hover:border-border hover:shadow-lg transition-all duration-300 cursor-pointer"
                onClick={() => navigate.to('legacy')}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-12 w-12 rounded-xl bg-foreground/5 flex items-center justify-center border border-border/40">
                      <Icon icon="solar:book-bookmark-bold-duotone" className="h-6 w-6 text-foreground" />
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Stories</p>
                      <p className="text-2xl font-bold text-foreground">{legacyStats.stories.completed}/{legacyStats.stories.total}</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Progress value={legacyStats.stories.percentage} className="h-2" />
                    <p className="text-xs text-muted-foreground">{legacyStats.stories.percentage}% complete</p>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="border border-border/60 hover:border-border hover:shadow-lg transition-all duration-300 cursor-pointer"
                onClick={() => navigate.to('documents')}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-12 w-12 rounded-xl bg-foreground/5 flex items-center justify-center border border-border/40">
                      <Icon icon="solar:folder-with-files-bold-duotone" className="h-6 w-6 text-foreground" />
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Documents</p>
                      <p className="text-2xl font-bold text-foreground">{legacyStats.documents.completed}/{legacyStats.documents.total}</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Progress value={legacyStats.documents.percentage} className="h-2" />
                    <p className="text-xs text-muted-foreground">{legacyStats.documents.percentage}% complete</p>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="border border-border/60 hover:border-border hover:shadow-lg transition-all duration-300 cursor-pointer"
                onClick={() => navigate.toPath('/people')}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-12 w-12 rounded-xl bg-foreground/5 flex items-center justify-center border border-border/40">
                      <Icon icon="solar:users-group-two-rounded-bold-duotone" className="h-6 w-6 text-foreground" />
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Family</p>
                      <p className="text-2xl font-bold text-foreground">{legacyStats.family.completed}/{legacyStats.family.total}</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Progress value={legacyStats.family.percentage} className="h-2" />
                    <p className="text-xs text-muted-foreground">{legacyStats.family.percentage}% complete</p>
                  </div>
                </CardContent>
              </Card>

              {/* Financial Card - Debit/Credit Card Style (Credit Card Aspect Ratio) */}
              <Card className="border-0 bg-gradient-to-br from-foreground via-foreground to-foreground/95 hover:shadow-2xl transition-all duration-300 cursor-pointer group text-background relative overflow-hidden rounded-2xl aspect-[85.60/53.98] min-h-[200px]">
                {/* Card Pattern Overlay */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-background/20 rounded-full blur-3xl" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-background/10 rounded-full blur-2xl" />
                </div>
                <CardContent className="p-5 relative z-10 h-full flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-background/15 flex items-center justify-center backdrop-blur-sm">
                        <Icon icon="solar:wallet-bold-duotone" className="h-3.5 w-3.5 text-background" />
                      </div>
                      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-background/15 backdrop-blur-sm text-[10px] font-semibold border border-background/20">
                        <div className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                        <span>Live</span>
                      </div>
                    </div>
                    {/* EMV Chip - Far Right */}
                    <div className="w-12 h-10 flex-shrink-0">
                      <svg
                        viewBox="0 0 100 80"
                        className="w-full h-full"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        {/* Chip body - orange-brown */}
                        <rect
                          x="5"
                          y="5"
                          width="90"
                          height="70"
                          rx="4"
                          fill="#D4A574"
                          stroke="#8B6F47"
                          strokeWidth="2"
                        />
                        {/* Internal segments - dark brown lines */}
                        <rect x="15" y="15" width="30" height="30" rx="2" fill="#8B6F47" opacity="0.3" />
                        <rect x="15" y="50" width="20" height="15" rx="1" fill="#8B6F47" opacity="0.3" />
                        <rect x="40" y="50" width="20" height="15" rx="1" fill="#8B6F47" opacity="0.3" />
                        <path
                          d="M70 15 L85 15 L85 35 L70 35 Z"
                          fill="#8B6F47"
                          opacity="0.3"
                        />
                        <rect x="70" y="50" width="20" height="15" rx="1" fill="#8B6F47" opacity="0.3" />
                      </svg>
                    </div>
                  </div>
                  <div className="mb-3">
                    <div className="text-[10px] font-medium text-background/60 mb-1 tracking-wider uppercase">
                      Total Assets
                    </div>
                    <div className="text-2xl font-bold tracking-tight financial-number">
                      {false ? (
                        <Icon icon="solar:refresh-bold" className="h-5 w-5 animate-spin" />
                      ) : (
                        `R ${totalValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
                      )}
                    </div>
                  </div>
                  {manualAccounts.length > 0 && (
                    <div className="mt-auto pt-3 border-t border-background/15">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-background/60 font-medium">Available</span>
                        <span className="font-bold financial-number">R {manualAccounts.reduce((sum, acc) => sum + (acc.currentBalance || 0), 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Main Content: Charts with Tabs */}
            <Tabs defaultValue="overview" className="mb-6">
              <TabsList className="grid w-full grid-cols-3 bg-muted/50">
                <TabsTrigger value="overview" className="data-[state=active]:bg-background">
                  <Icon icon="solar:chart-bold-duotone" className="h-4 w-4 mr-2" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="distribution" className="data-[state=active]:bg-background">
                  <Icon icon="solar:pie-chart-2-bold-duotone" className="h-4 w-4 mr-2" />
                  Distribution
                </TabsTrigger>
                <TabsTrigger value="growth" className="data-[state=active]:bg-background">
                  <Icon icon="solar:graph-up-bold-duotone" className="h-4 w-4 mr-2" />
                  Growth
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Income vs Expenses Area Chart - 75% */}
                  <div className="lg:col-span-2" data-intro="financial-chart">
                    <Card className="border border-border/60">
                      <CardHeader>
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <Icon icon="solar:chart-bold-duotone" className="h-4 w-4" />
                          Income vs Expenses
                        </CardTitle>
                        <CardDescription>6-month trend</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%" key={`income-expense-${dashboard.financial.accounts.length}-${totalValue}-${chartData.length}-${dashboard.financial.accounts.map(a => `${a.id}-${a.currentBalance}`).join(',')}`}>
                          <AreaChart 
                            data={incomeExpenseChartData}
                            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                          >
                            <defs>
                              <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#000000" stopOpacity={0.95}/>
                                <stop offset="50%" stopColor="#000000" stopOpacity={0.5}/>
                                <stop offset="100%" stopColor="#000000" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#4A4A4A" stopOpacity={0.9}/>
                                <stop offset="50%" stopColor="#4A4A4A" stopOpacity={0.4}/>
                                <stop offset="100%" stopColor="#4A4A4A" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" opacity={0.3} />
                            <XAxis 
                              dataKey="month" 
                              tick={{ fontSize: 11, fill: '#666' }}
                              tickLine={false}
                              axisLine={false}
                            />
                            <YAxis 
                              tick={{ fontSize: 11, fill: '#666' }}
                              tickFormatter={(value) => {
                                if (value >= 1000000) return `R${(value / 1000000).toFixed(1)}M`
                                if (value >= 1000) return `R${(value / 1000).toFixed(0)}k`
                                return `R${value.toFixed(0)}`
                              }}
                              tickLine={false}
                              axisLine={false}
                              domain={incomeExpenseYAxisDomain}
                              allowDataOverflow={false}
                            />
                            <Tooltip 
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  return (
                                    <div className="bg-background border border-border/60 rounded-lg p-3 shadow-xl">
                                      <p className="text-sm font-semibold text-foreground mb-2">
                                        {payload[0].payload.month}
                                      </p>
                                      {payload.map((entry: any, idx: number) => (
                                        <p key={idx} className="text-xs font-medium text-foreground">
                                          {entry.name}: R {entry.value?.toLocaleString('en-US')}
                                        </p>
                                      ))}
                                    </div>
                                  )
                                }
                                return null
                              }}
                            />
                            <Legend 
                              wrapperStyle={{ paddingTop: '20px' }}
                              iconType="line"
                            />
                            <Area 
                              type="monotone" 
                              dataKey="income" 
                              stroke="#000000" 
                              strokeWidth={2.5}
                              fillOpacity={1} 
                              fill="url(#colorIncome)" 
                              name="Income"
                              dot={false}
                              activeDot={{ r: 5, fill: '#000000', strokeWidth: 2, stroke: '#fff' }}
                              onClick={(data: any) => {
                                if (data && data.payload) {
                                  toast.success('Income Data', `Month: ${data.payload.month}, Value: R ${data.payload.income?.toLocaleString('en-US')}`)
                                }
                              }}
                              style={{ cursor: 'pointer' }}
                            />
                            <Area 
                              type="monotone" 
                              dataKey="expenses" 
                              stroke="#4A4A4A" 
                              strokeWidth={2.5}
                              fillOpacity={1} 
                              fill="url(#colorExpenses)" 
                              name="Expenses"
                              dot={false}
                              activeDot={{ r: 5, fill: '#4A4A4A', strokeWidth: 2, stroke: '#fff' }}
                              onClick={(data: any) => {
                                if (data && data.payload) {
                                  toast.success('Expense Data', `Month: ${data.payload.month}, Value: R ${data.payload.expenses?.toLocaleString('en-US')}`)
                                }
                              }}
                              style={{ cursor: 'pointer' }}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* AI Chat - 25% */}
                  <div className="h-[400px] lg:h-[500px] min-h-[400px] flex" data-intro="ai-chat">
                    <FinancialAIChat 
                      financialData={financialData} 
                      chartData={chartData} 
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="distribution" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Expense Categories Pie Chart */}
                  <Card className="border border-border/60">
                    <CardHeader>
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <Icon icon="solar:pie-chart-2-bold-duotone" className="h-4 w-4" />
                        Expense Categories
                      </CardTitle>
                      <CardDescription>Top spending categories</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%" key={`expense-categories-${dashboard.financial.transactions.length}-${dashboard.financial.accounts.length}`}>
                        <PieChart>
                          <Pie
                            data={expenseCategoriesData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }: { name?: string; percent?: number }) => `${name || ''} ${((percent || 0) * 100).toFixed(0)}%`}
                            outerRadius={120}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {expenseCategoriesColors.map((color, idx) => (
                              <Cell key={`cell-${idx}`} fill={color} />
                            ))}
                          </Pie>
                          <Tooltip 
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                return (
                                  <div className="bg-background border border-border/60 rounded-lg p-3 shadow-xl">
                                    <p className="text-sm font-semibold text-foreground mb-1">
                                      {payload[0].name}
                                    </p>
                                    <p className="text-xs font-medium text-foreground">
                                      Amount: R {payload[0].value?.toLocaleString('en-US')}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                      {((payload[0].payload.percent || 0) * 100).toFixed(1)}% of expenses
                                    </p>
                                  </div>
                                )
                              }
                              return null
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Asset Distribution */}
                  <Card className="border border-border/60">
                    <CardHeader>
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <Icon icon="solar:pie-chart-2-bold-duotone" className="h-4 w-4" />
                        Asset Distribution
                      </CardTitle>
                      <CardDescription>Breakdown by account type</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%" key={`asset-dist-${dashboard.financial.accounts.length}-${totalValue}-${dashboard.financial.accounts.map(a => `${a.id}-${a.currentBalance}`).join(',')}`}>
                        <PieChart>
                          <Pie
                            data={assetDistributionData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }: { name?: string; percent?: number }) => `${name || ''} ${((percent || 0) * 100).toFixed(0)}%`}
                            outerRadius={120}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {assetDistributionColors.map((color, idx) => (
                              <Cell key={`cell-${idx}`} fill={color} />
                            ))}
                          </Pie>
                          <Tooltip 
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                return (
                                  <div className="bg-background border border-border/60 rounded-lg p-3 shadow-xl">
                                    <p className="text-sm font-semibold text-foreground mb-1">
                                      {payload[0].name}
                                    </p>
                                    <p className="text-xs font-medium text-foreground">
                                      Value: R {payload[0].value?.toLocaleString('en-US')}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                      {((payload[0].payload.percent || 0) * 100).toFixed(1)}% of total
                                    </p>
                                  </div>
                                )
                              }
                              return null
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="growth" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Monthly Growth Chart */}
                  <MonthlyGrowthChart 
                    chartData={chartData} 
                    accounts={dashboard.financial.accounts}
                  />
                  
                  {/* Income vs Expenses Area Chart */}
                  <Card className="border border-border/60">
                    <CardHeader>
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <Icon icon="solar:chart-bold-duotone" className="h-4 w-4" />
                        Monthly Income vs Expenses
                      </CardTitle>
                      <CardDescription>6-month comparison</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%" key={`growth-income-expense-${dashboard.financial.accounts.length}-${totalValue}-${chartData.length}-${dashboard.financial.accounts.map(a => `${a.id}-${a.currentBalance}`).join(',')}`}>
                        <AreaChart 
                          data={monthlyIncomeExpenseData}
                          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="colorIncomeGrowth" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#000000" stopOpacity={0.8}/>
                              <stop offset="95%" stopColor="#000000" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorExpensesGrowth" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6A6A6A" stopOpacity={0.7}/>
                              <stop offset="95%" stopColor="#6A6A6A" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" opacity={0.3} />
                          <XAxis 
                            dataKey="month" 
                            tick={{ fontSize: 11, fill: '#666' }}
                            tickLine={false}
                            axisLine={false}
                          />
                          <YAxis 
                            tick={{ fontSize: 11, fill: '#666' }}
                            tickFormatter={(value) => {
                              if (value >= 1000000) return `R${(value / 1000000).toFixed(1)}M`
                              if (value >= 1000) return `R${(value / 1000).toFixed(0)}k`
                              return `R${value.toFixed(0)}`
                            }}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip 
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                return (
                                  <div className="bg-background border border-border/60 rounded-lg p-3 shadow-xl">
                                    <p className="text-sm font-semibold text-foreground mb-2">
                                      {payload[0].payload.month}
                                    </p>
                                    {payload.map((entry: any, idx: number) => (
                                      <p key={idx} className="text-xs font-medium text-foreground">
                                        {entry.name}: R {entry.value?.toLocaleString('en-US')}
                                      </p>
                                    ))}
                                  </div>
                                )
                              }
                              return null
                            }}
                          />
                          <Legend 
                            wrapperStyle={{ paddingTop: '20px' }}
                            iconType="line"
                          />
                          <Area 
                            type="monotone" 
                            dataKey="income" 
                            stroke="#000000" 
                            strokeWidth={2.5}
                            fillOpacity={1} 
                            fill="url(#colorIncomeGrowth)" 
                            name="Income"
                            dot={false}
                            activeDot={{ r: 5, fill: '#000000', strokeWidth: 2, stroke: 'hsl(var(--background))' }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="expenses" 
                            stroke="#6A6A6A" 
                            strokeWidth={2.5}
                            fillOpacity={1} 
                            fill="url(#colorExpensesGrowth)" 
                            name="Expenses"
                            dot={false}
                            activeDot={{ r: 5, fill: '#6A6A6A', strokeWidth: 2, stroke: 'hsl(var(--background))' }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Category Breakdown - Area Chart */}
                  <Card className="border border-border/60">
                    <CardHeader>
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <Icon icon="solar:chart-bold-duotone" className="h-4 w-4" />
                        Category Breakdown
                      </CardTitle>
                      <CardDescription>Expense distribution by category</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%" key={`category-breakdown-${dashboard.financial.transactions.length}-${dashboard.financial.accounts.length}`}>
                          <AreaChart 
                            data={categoryBreakdownData}
                            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                          >
                            <defs>
                              <linearGradient id="colorCategory" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#000000" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#000000" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" opacity={0.3} />
                            <XAxis 
                              dataKey="category" 
                              tick={{ fontSize: 11, fill: '#666' }}
                              tickLine={false}
                              axisLine={false}
                              angle={-45}
                              textAnchor="end"
                              height={80}
                            />
                            <YAxis 
                              tick={{ fontSize: 11, fill: '#666' }}
                              tickFormatter={(value) => {
                                if (value >= 1000000) return `R${(value / 1000000).toFixed(1)}M`
                                if (value >= 1000) return `R${(value / 1000).toFixed(0)}k`
                                return `R${value.toFixed(0)}`
                              }}
                              tickLine={false}
                              axisLine={false}
                            />
                            <Tooltip 
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  return (
                                    <div className="bg-background border border-border/60 rounded-lg p-3 shadow-xl">
                                      <p className="text-sm font-semibold text-foreground mb-1">
                                        {payload[0].payload.category}
                                      </p>
                                      <p className="text-xs font-medium text-foreground">
                                        Value: R {payload[0].value?.toLocaleString('en-US')}
                                      </p>
                                    </div>
                                  )
                                }
                                return null
                              }}
                            />
                            <Area 
                              type="monotone" 
                              dataKey="value" 
                              stroke="#000000" 
                              strokeWidth={2.5}
                              fillOpacity={1} 
                              fill="url(#colorCategory)" 
                              dot={false}
                              activeDot={{ r: 5, fill: '#000000', strokeWidth: 2, stroke: 'hsl(var(--background))' }}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>

            {/* Quick Access Cards - Legacy, Invitations, Documents, Peck Log */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
              <Card 
                className="border border-border/60 hover:border-border hover:shadow-lg transition-all duration-300 cursor-pointer group"
                onClick={() => navigate.to('legacy')}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-12 w-12 rounded-xl bg-foreground/5 flex items-center justify-center border border-border/40 group-hover:bg-foreground/10 transition-colors">
                      <Icon icon="solar:book-bookmark-bold-duotone" className="h-6 w-6 text-foreground" />
                    </div>
                    <Icon icon="solar:arrow-right-bold" className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <h3 className="text-base font-semibold text-foreground mb-1">My Legacy Journey</h3>
                  <p className="text-xs text-muted-foreground">Create and preserve your digital legacy with stories and memories</p>
                </CardContent>
              </Card>

              <Card 
                className="border border-border/60 hover:border-border hover:shadow-lg transition-all duration-300 cursor-pointer group"
                onClick={() => navigate.toPath('/client/invitations')}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-12 w-12 rounded-xl bg-foreground/5 flex items-center justify-center border border-border/40 group-hover:bg-foreground/10 transition-colors">
                      <Icon icon="solar:letter-bold-duotone" className="h-6 w-6 text-foreground" />
                    </div>
                    <Icon icon="solar:arrow-right-bold" className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <h3 className="text-base font-semibold text-foreground mb-1">Invitations</h3>
                  <p className="text-xs text-muted-foreground">Manage invitations and collaborate with your team</p>
                </CardContent>
              </Card>

              <Card 
                className="border border-border/60 hover:border-border hover:shadow-lg transition-all duration-300 cursor-pointer group"
                onClick={() => navigate.to('documents')}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-12 w-12 rounded-xl bg-foreground/5 flex items-center justify-center border border-border/40 group-hover:bg-foreground/10 transition-colors">
                      <Icon icon="solar:folder-with-files-bold-duotone" className="h-6 w-6 text-foreground" />
                    </div>
                    <Icon icon="solar:arrow-right-bold" className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <h3 className="text-base font-semibold text-foreground mb-1">Document Vault</h3>
                  <p className="text-xs text-muted-foreground">Organize and store all estate documents securely</p>
                </CardContent>
              </Card>

              <PeckLogWidget />
            </div>

            {/* Financial Table Section */}
            <div className="mt-6">
              <FinancialTable
                onRefresh={handleRefresh}
                refreshing={refreshing}
                isAddAccountOpen={isAddAccountOpen}
                setIsAddAccountOpen={setIsAddAccountOpen}
                accounts={manualAccounts}
                addAccount={(account) => {
                  // Add account logic
                  const newAccount = {
                    id: `account-${Date.now()}`,
                    ...account,
                    currentBalance: parseFloat(account.currentBalance) || 0,
                    lastUpdated: new Date().toISOString(),
                  }
                  dashboard.refresh()
                  return newAccount
                }}
                updateAccount={(id, updates) => {
                  // Update account logic
                  dashboard.refresh()
                }}
                deleteAccount={(id) => {
                  // Delete account logic
                  dashboard.refresh()
                }}
              />
            </div>

            {/* Recent Activities Section */}
            <Card className="border border-border/60 mt-6" data-intro="recent-activity">
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Icon icon="solar:history-bold-duotone" className="h-4 w-4" />
                  Recent Activity
                </CardTitle>
                <CardDescription>Your latest actions and updates</CardDescription>
              </CardHeader>
              <CardContent>
                {activitiesLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Icon icon="solar:refresh-bold" className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : recentActivities.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Icon icon="solar:history-bold-duotone" className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No recent activity</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentActivities.map((activity) => (
                      <Link
                        key={activity.id}
                        href={activity.link || '#'}
                        className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group"
                      >
                        <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${activity.color || 'bg-foreground/5'}`}>
                          <Icon icon={activity.icon || 'solar:circle-bold-duotone'} className="h-4 w-4 text-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground group-hover:text-foreground/80">
                            {activity.text || activity.type}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {activity.time}
                          </p>
                        </div>
                        <Icon icon="solar:arrow-right-bold" className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      </PageIntro>
    </>
  )
}




