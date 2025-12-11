'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon } from '@iconify/react'
import { cn } from '@woodpecker/utils'
import { motion } from 'framer-motion'
import { Button, Badge } from '@woodpecker/ui'
import { UserButton, useUser } from '@clerk/nextjs'
import { useLocalStorage } from '@/lib/hooks/use-local-storage'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { AccountSwitcher } from '@/components/account/AccountSwitcher'
import { useNotifications } from '@/lib/hooks/use-notifications'
import { useRole } from '@/lib/hooks/use-role'

type UserRole = 'client' | 'lawyer' | 'agency' | 'financial-advisor'

interface NavItem {
  name: string
  href: string
  icon: string
  group?: 'main' | 'manage' | 'tools' | 'settings'
}

const clientNavigation: NavItem[] = [
  // Lifebook Group
  { name: 'Estate Overview', href: '/estate/overview', icon: 'solar:chart-2-bold-duotone', group: 'main' },
  { name: 'My Legacy Journey', href: '/legacy', icon: 'solar:book-bookmark-bold-duotone', group: 'main' },
  { name: 'Life Timeline', href: '/legacy/timeline', icon: 'solar:history-bold-duotone', group: 'main' },
  { name: 'Estate Health', href: '/client/dashboard/health', icon: 'solar:heart-pulse-bold-duotone', group: 'main' },
  { name: 'Peck Log', href: '/client/dashboard/heat-map', icon: 'solar:calendar-bold-duotone', group: 'main' },
  // Estate Planning Group
  { name: 'Document Vault', href: '/documents', icon: 'solar:folder-with-files-bold-duotone', group: 'manage' },
  { name: 'People & Family', href: '/people', icon: 'solar:users-group-two-rounded-bold-duotone', group: 'manage' },
  { name: 'Estate Builder', href: '/planning/wizard', icon: 'solar:wrench-bold-duotone', group: 'manage' },
  { name: 'Automation & Triggers', href: '/automation/triggers', icon: 'solar:bolt-bold-duotone', group: 'manage' },
  { name: 'Tasks', href: '/tasks', icon: 'solar:checklist-bold-duotone', group: 'manage' },
  { name: 'Financial Accounts', href: '/client/financial', icon: 'solar:wallet-bold-duotone', group: 'manage' },
  // Services Group
  { name: 'Estate Education', href: '/services/education', icon: 'solar:academic-cap-bold-duotone', group: 'tools' },
  { name: 'Legal Marketplace', href: '/services/legal-marketplace', icon: 'solar:scale-bold-duotone', group: 'tools' },
  { name: 'Estate Planning Support', href: '/services/support', icon: 'solar:question-circle-bold-duotone', group: 'tools' },
  { name: 'Communication', href: '/communication', icon: 'solar:chat-round-line-bold-duotone', group: 'tools' },
  { name: 'Estate Notifications', href: '/services/notifications', icon: 'solar:bell-bold-duotone', group: 'tools' },
  { name: 'Healthcare Directives', href: '/services/directives', icon: 'solar:document-text-bold-duotone', group: 'tools' },
  { name: 'Planning Workflow', href: '/services/workflow', icon: 'solar:clipboard-list-bold-duotone', group: 'tools' },
  { name: 'Estate Summary Report', href: '/services/report', icon: 'solar:chart-bar-bold-duotone', group: 'tools' },
  { name: 'Invitations', href: '/client/invitations', icon: 'solar:letter-bold-duotone', group: 'tools' },
  { name: 'Interview', href: '/interview', icon: 'solar:microphone-3-bold-duotone', group: 'tools' },
  // Settings
  { name: 'My Lawyers', href: '/client/lawyers', icon: 'solar:user-speak-bold-duotone', group: 'settings' },
  { name: 'Subscription', href: '/subscription', icon: 'solar:card-bold-duotone', group: 'settings' },
  { name: 'Settings', href: '/settings', icon: 'solar:settings-bold-duotone', group: 'settings' },
]

const lawyerNavigation: NavItem[] = [
  // Main
  { name: 'Dashboard', href: '/lawyer/dashboard', icon: 'solar:home-2-bold-duotone', group: 'main' },
  { name: 'Clients', href: '/lawyer/clients', icon: 'solar:users-group-two-rounded-bold-duotone', group: 'main' },
  { name: 'Communication', href: '/communication', icon: 'solar:chat-round-line-bold-duotone', group: 'main' },
  // Manage
  { name: 'Tasks', href: '/tasks', icon: 'solar:checklist-bold-duotone', group: 'manage' },
  { name: 'Meetings', href: '/lawyer/meetings', icon: 'solar:calendar-bold-duotone', group: 'manage' },
  { name: 'Documents', href: '/documents', icon: 'solar:folder-with-files-bold-duotone', group: 'manage' },
  // Tools
  { name: 'Case Management', href: '/lawyer/cases', icon: 'solar:briefcase-bold-duotone', group: 'tools' },
  { name: 'Templates', href: '/lawyer/templates', icon: 'solar:document-text-bold-duotone', group: 'tools' },
  { name: 'Team', href: '/lawyer/team', icon: 'solar:users-group-rounded-bold-duotone', group: 'tools' },
  // Settings
  { name: 'Settings', href: '/settings', icon: 'solar:settings-bold-duotone', group: 'settings' },
]

const agencyNavigation: NavItem[] = [
  // Main
  { name: 'Dashboard', href: '/agency/dashboard', icon: 'solar:home-2-bold-duotone', group: 'main' },
  { name: 'Lawyers', href: '/agency/lawyers', icon: 'solar:user-speak-bold-duotone', group: 'main' },
  { name: 'Communication', href: '/communication', icon: 'solar:chat-round-line-bold-duotone', group: 'main' },
  // Manage
  { name: 'Reports', href: '/agency/reports', icon: 'solar:chart-bold-duotone', group: 'manage' },
  { name: 'Documents', href: '/documents', icon: 'solar:folder-with-files-bold-duotone', group: 'manage' },
  // Settings
  { name: 'Settings', href: '/agency/settings', icon: 'solar:settings-bold-duotone', group: 'settings' },
]

// Executor removed - replaced with financial-advisor

const financialAdvisorNavigation: NavItem[] = [
  // Main
  { name: 'Dashboard', href: '/financial-advisor/dashboard', icon: 'solar:home-2-bold-duotone', group: 'main' },
  { name: 'Clients', href: '/financial-advisor/clients', icon: 'solar:users-group-two-rounded-bold-duotone', group: 'main' },
  { name: 'Communication', href: '/communication', icon: 'solar:chat-round-line-bold-duotone', group: 'main' },
  // Manage
  { name: 'Documents', href: '/documents', icon: 'solar:folder-with-files-bold-duotone', group: 'manage' },
  { name: 'Billing', href: '/financial-advisor/billing', icon: 'solar:card-bold-duotone', group: 'manage' },
  // Tools
  { name: 'Team', href: '/financial-advisor/team', icon: 'solar:users-group-rounded-bold-duotone', group: 'tools' },
  // Settings
  { name: 'Settings', href: '/settings', icon: 'solar:settings-bold-duotone', group: 'settings' },
]

const groupLabels: Record<string, string> = {
  main: 'Overview',
  manage: 'Manage',
  tools: 'Tools',
  settings: 'Settings',
}

export function RoleBasedSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = React.useState(false)
  const [showNotifications, setShowNotifications] = React.useState(false)
  const [userRole] = useLocalStorage<UserRole>('user-role', 'client')
  const { user, isLoaded } = useUser()
  const { notifications, unreadCount, markAsRead, markAllAsRead, isLoading: notificationsLoading } = useNotifications({ autoFetch: true })
  const { activeRole, availableRoles } = useRole()

  // Determine navigation based on user's actual role from Clerk (security fix)
  const actualRole = React.useMemo(() => {
    if (!isLoaded || !user) return 'client'
    const role = (user.publicMetadata?.activeRole || user.publicMetadata?.role) as UserRole | undefined
    return role || activeRole || 'client'
  }, [isLoaded, user, activeRole])

  // Determine navigation based on user's actual role (not pathname - security fix)
  const navigation = React.useMemo(() => {
    if (actualRole === 'lawyer') return lawyerNavigation
    if (actualRole === 'agency') return agencyNavigation
    if (actualRole === 'financial-advisor') return financialAdvisorNavigation
    return clientNavigation
  }, [actualRole])

  // Group navigation items
  const groupedNavigation = React.useMemo(() => {
    const groups: Record<string, NavItem[]> = {}
    navigation.forEach(item => {
      const group = item.group || 'main'
      if (!groups[group]) groups[group] = []
      groups[group].push(item)
    })
    return groups
  }, [navigation])

  return (
    <div
      className={cn(
        'flex h-full flex-col border-r border-border/60 bg-background/95 backdrop-blur-sm transition-all duration-300',
        collapsed ? 'w-[60px]' : 'w-64'
      )}
    >

      {/* User Profile */}
      <div className="border-b border-border/60 px-3 py-3 relative">
        <div className="flex items-center gap-2.5">
          {isLoaded && user ? (
            <>
              <UserButton 
                afterSignOutUrl="/"
                appearance={{
                  elements: {
                    avatarBox: 'h-8 w-8 ring-1 ring-border/50',
                    userButtonPopoverCard: 'shadow-lg border border-border',
                  },
                }}
              />
              {!collapsed && (
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="truncate text-xs font-medium text-foreground">
                    {user.firstName && user.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : user.firstName || user.username || user.emailAddresses[0]?.emailAddress || 'User'}
                  </p>
                  <p className="truncate text-[10px] text-muted-foreground mt-0.5">
                    {actualRole.charAt(0).toUpperCase() + actualRole.slice(1).replace('-', ' ')} Account
                    {availableRoles && availableRoles.length > 1 && (
                      <span className="ml-1">• {availableRoles.length} available</span>
                    )}
                  </p>
                </div>
              )}
              {!collapsed && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 rounded-md bg-muted/60 hover:bg-muted/80 relative"
                  onClick={() => setShowNotifications(!showNotifications)}
                  aria-label="Notifications"
                >
                  <Icon icon="mdi:bell-outline" className="h-4 w-4 text-foreground" />
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-foreground text-background text-[10px] font-semibold flex items-center justify-center">3</span>
                </Button>
              )}
            </>
          ) : (
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-muted animate-pulse">
              <span className="text-xs text-muted-foreground">•••</span>
            </div>
          )}
        </div>
        {showNotifications && !collapsed && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed right-4 top-16 w-80 rounded-xl border border-border/80 bg-background shadow-2xl z-[110] flex flex-col"
            style={{ 
              maxHeight: 'calc(100vh - 5rem)',
              top: '4rem',
              right: collapsed ? '1rem' : 'calc(16rem + 1rem)',
            }}
          >
            <div className="p-4 border-b border-border/40 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
              {unreadCount > 0 && (
                <Badge className="bg-foreground text-background text-xs h-5 min-w-5 flex items-center justify-center">
                  {unreadCount}
                </Badge>
              )}
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {notificationsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Icon icon="solar:refresh-bold" className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Icon icon="solar:bell-off-bold-duotone" className="h-12 w-12 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">No notifications</p>
                </div>
              ) : (
                notifications.slice(0, 10).map((notif) => (
                  <div
                    key={notif.id}
                    className={cn(
                      "flex items-start gap-3 p-2 rounded-lg cursor-pointer transition-colors",
                      !notif.read ? "bg-foreground/5 border border-border/40" : "hover:bg-muted/30"
                    )}
                    onClick={() => {
                      if (!notif.read) markAsRead(notif.id)
                      if (notif.link) window.location.href = notif.link
                    }}
                  >
                    <div className={cn(
                      "h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0",
                      notif.type === 'success' ? "bg-foreground/5 border border-border/60" :
                      notif.type === 'warning' ? "bg-foreground/5 border border-border/60" :
                      notif.type === 'error' ? "bg-destructive/10 border border-destructive/20" :
                      "bg-foreground/5 border border-border/60"
                    )}>
                      <Icon icon={notif.icon || 'solar:bell-bold-duotone'} className={cn(
                        "h-4 w-4",
                        notif.type === 'success' ? "text-foreground" :
                        notif.type === 'warning' ? "text-foreground" :
                        notif.type === 'error' ? "text-destructive" :
                        "text-foreground"
                      )} />
                    </div>
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className={cn(
                          "text-sm font-semibold text-foreground",
                          !notif.read && "font-bold"
                        )}>{notif.title}</p>
                        {!notif.read && (
                          <div className="h-2 w-2 rounded-full bg-foreground flex-shrink-0 mt-1.5" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">{notif.description}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {notif.createdAt.toLocaleDateString('en-ZA', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
            {notifications.length > 0 && unreadCount > 0 && (
              <div className="p-3 border-t border-border/40">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => {
                    markAllAsRead()
                  }}
                >
                  Mark all as read
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 scrollbar-thin scrollbar-thumb-border/40 scrollbar-track-transparent">
        {Object.entries(groupedNavigation).map(([group, items], groupIdx) => (
          <div key={group} className="mb-4 last:mb-0">
            {/* Group Label */}
            {!collapsed && (
              <div className="px-2.5 py-2 mb-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  {groupLabels[group] || group}
                </span>
              </div>
            )}
            
            {/* Group Items */}
            <div className="space-y-1">
              {items.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/')

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-[13px] font-medium transition-all duration-200 group/item',
                      isActive
                        ? 'bg-foreground/10 text-foreground shadow-sm'
                        : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                      collapsed && 'justify-center px-2'
                    )}
                    title={collapsed ? item.name : undefined}
                  >
                    <Icon
                      icon={item.icon}
                      className={cn(
                        'h-[18px] w-[18px] flex-shrink-0 transition-colors',
                        isActive ? 'text-foreground' : 'text-muted-foreground group-hover/item:text-foreground'
                      )}
                    />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">{item.name}</span>
                        {isActive && (
                          <div className="h-1.5 w-1.5 rounded-full bg-foreground/60 flex-shrink-0" />
                        )}
                      </>
                    )}
                  </Link>
                )
              })}
            </div>
            
            {/* Group Divider */}
            {groupIdx < Object.entries(groupedNavigation).length - 1 && !collapsed && (
              <div className="my-4 h-px bg-border/40 mx-2" />
            )}
          </div>
        ))}
      </nav>

      {/* Account Switcher - Only show if multiple roles available */}
      {!collapsed && availableRoles && availableRoles.length > 1 && (
        <div className="border-t border-border/60 px-2 py-2 overflow-hidden">
          <div className="w-full min-w-0">
            <AccountSwitcher />
          </div>
        </div>
      )}

      {/* Bottom Section */}
      <div className="border-t border-border/60 p-2 space-y-1">
        {!collapsed ? (
          <Link
            href="/help"
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-muted-foreground transition-all hover:bg-muted/60 hover:text-foreground"
          >
            <Icon icon="solar:question-circle-bold-duotone" className="h-[18px] w-[18px] text-muted-foreground" />
            Help & Support
          </Link>
        ) : (
          <Button variant="ghost" size="icon" className="h-8 w-8 mx-auto" asChild>
            <Link href="/help">
              <Icon icon="solar:question-circle-bold-duotone" className="h-[18px] w-[18px] text-muted-foreground" />
            </Link>
          </Button>
        )}
        
        <div className={cn('flex items-center gap-1', collapsed && 'flex-col')}>
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={React.useCallback(() => setCollapsed(prev => !prev), [])}
            className="h-8 w-8 hover:bg-muted/80"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <Icon 
              icon={collapsed ? 'solar:alt-arrow-right-bold-duotone' : 'solar:alt-arrow-left-bold-duotone'} 
              className="h-4 w-4 text-muted-foreground" 
            />
          </Button>
        </div>
      </div>
    </div>
  )
}
