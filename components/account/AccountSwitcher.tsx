/**
 * Clean Account Switcher
 * Uses new three-layer role system with modals
 */

'use client'

import * as React from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { Icon } from '@iconify/react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { Button, Badge } from '@woodpecker/ui'
import { useRole } from '@/lib/hooks/use-role'
import { ROLE_INFO, type Role } from '@/lib/roles/role-types'
import { SwitchRoleModal } from '@/components/modals/SwitchRoleModal'
import { ChooseRoleModal } from '@/components/modals/ChooseRoleModal'

/**
 * Account switcher dropdown component
 */
export const AccountSwitcher = React.memo(function AccountSwitcher() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, isLoaded } = useUser()
  const { activeRole, availableRoles, isLoading } = useRole()
  const [isSwitchModalOpen, setIsSwitchModalOpen] = React.useState(false)
  const [isChooseModalOpen, setIsChooseModalOpen] = React.useState(false)

  // Determine current account type from activeRole
  const currentRole = activeRole || 'client'
  const currentInfo = ROLE_INFO[currentRole]

  // Show choose modal if no active role
  React.useEffect(() => {
    if (isLoaded && user && !activeRole && !isLoading) {
      setIsChooseModalOpen(true)
    }
  }, [isLoaded, user, activeRole, isLoading])

  const handleAddAccountType = () => {
    router.push('/onboarding/account-type?mode=add')
  }

  const handleSwitchClick = () => {
    if (!activeRole) {
      setIsChooseModalOpen(true)
    } else {
      setIsSwitchModalOpen(true)
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="w-full flex items-center gap-2 h-9 px-2 justify-start overflow-hidden"
          >
            <div className="h-7 w-7 rounded-lg bg-foreground/5 flex items-center justify-center border border-border/60 flex-shrink-0">
              <Icon icon={currentInfo.icon} className="h-3.5 w-3.5" />
            </div>
            <span className="flex-1 text-xs font-medium truncate min-w-0">
              {currentInfo.name}
            </span>
            <Icon icon="solar:alt-arrow-down-bold" className="h-3.5 w-3.5 flex-shrink-0" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="right" className="w-56 z-[120]" style={{ marginLeft: '8px' }}>
          <DropdownMenuLabel className="text-xs text-muted-foreground">
            Current Account
          </DropdownMenuLabel>
          <DropdownMenuItem disabled className="opacity-100">
            <div className="flex items-center gap-2 w-full">
              <Icon icon={currentInfo.icon} className="h-4 w-4" />
              <span className="font-medium">{currentInfo.name}</span>
              <Badge variant="outline" className="ml-auto text-xs">
                Active
              </Badge>
            </div>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-xs text-muted-foreground">
            Account Management
          </DropdownMenuLabel>
          {activeRole && (
            <DropdownMenuItem onClick={handleSwitchClick}>
              <Icon icon="solar:refresh-bold" className="h-4 w-4 mr-2" />
              Switch Account Type
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={handleAddAccountType}>
            <Icon icon="solar:user-plus-bold-duotone" className="h-4 w-4 mr-2" />
            Add New Account Type
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <div className="px-2 py-1.5">
            <p className="text-xs text-muted-foreground">
              Each account type has separate billing and data
            </p>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Modals */}
      <SwitchRoleModal 
        open={isSwitchModalOpen} 
        onOpenChange={setIsSwitchModalOpen} 
      />
      <ChooseRoleModal 
        open={isChooseModalOpen} 
        onOpenChange={setIsChooseModalOpen}
        title={activeRole ? undefined : "Choose Your Account Type"}
        description={activeRole ? undefined : "Select the type of account you want to create"}
      />
    </>
  )
})

/**
 * Full-screen account switcher dialog (for mobile/special cases)
 */
export function AccountSwitcherDialog({ 
  open, 
  onOpenChange 
}: { 
  open: boolean
  onOpenChange: (open: boolean) => void 
}) {
  const { activeRole, availableRoles } = useRole()
  const [isSwitchModalOpen, setIsSwitchModalOpen] = React.useState(false)
  const [isChooseModalOpen, setIsChooseModalOpen] = React.useState(false)

  const handleSwitchClick = () => {
    if (!activeRole) {
      setIsChooseModalOpen(true)
    } else {
      setIsSwitchModalOpen(true)
    }
    onOpenChange(false)
  }

  return (
    <>
      <SwitchRoleModal 
        open={isSwitchModalOpen} 
        onOpenChange={setIsSwitchModalOpen} 
      />
      <ChooseRoleModal 
        open={isChooseModalOpen} 
        onOpenChange={setIsChooseModalOpen}
      />
    </>
  )
}
