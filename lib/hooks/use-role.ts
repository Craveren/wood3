/**
 * Clean Role Management Hook
 * Handles role switching, creation, and state management
 */

import * as React from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useToast } from './use-toast'
import { useApi } from './use-api'
import type { Role, RoleInfo } from '@/lib/roles/role-types'
import { ROLE_INFO } from '@/lib/roles/role-types'

export interface UseRoleReturn {
  activeRole: Role | null
  availableRoles: Role[]
  isLoading: boolean
  switchRole: (role: Role) => Promise<void>
  refreshRoles: () => Promise<void>
  getRoleInfo: (role: Role) => RoleInfo
}

export function useRole(): UseRoleReturn {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  const { toast } = useToast()
  const { request } = useApi()
  const [activeRole, setActiveRole] = React.useState<Role | null>(null)
  const [availableRoles, setAvailableRoles] = React.useState<Role[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  // Get role metadata from API (source of truth)
  React.useEffect(() => {
    if (!isLoaded || !user) {
      setIsLoading(false)
      return
    }

    const fetchRoles = async () => {
      try {
        const response = await request<{ activeRole: Role | null; roles: Role[] }>(
          '/api/roles/me',
          { method: 'GET' },
          { showToast: false } // Don't show toast for this background fetch
        )

        if (response) {
          setActiveRole(response.activeRole)
          setAvailableRoles(response.roles || [])
        } else {
          // Fallback to Clerk metadata
          const metadata = user.publicMetadata as any
          const active = (metadata?.activeRole || metadata?.role) as Role | null
          const roles = (metadata?.roles as Role[]) || []
          setActiveRole(active)
          setAvailableRoles(roles)
        }
      } catch (error) {
        console.warn('Error fetching roles from API, using Clerk metadata:', error)
        // Fallback to Clerk metadata - this is fine, we can work without DB
        const metadata = user.publicMetadata as any
        const active = (metadata?.activeRole || metadata?.role) as Role | null
        const roles = (metadata?.roles as Role[]) || []
        setActiveRole(active)
        setAvailableRoles(roles)
      } finally {
        setIsLoading(false)
      }
    }

    fetchRoles()
  }, [isLoaded, user, request])

  // Refresh roles from API
  const refreshRoles = React.useCallback(async () => {
    if (!user) return

    try {
      const response = await request<{ activeRole: Role | null; roles: Role[] }>(
        '/api/roles/me',
        { method: 'GET' }
      )

      if (response) {
        setActiveRole(response.activeRole)
        setAvailableRoles(response.roles || [])
      }
    } catch (error) {
      console.error('Error refreshing roles:', error)
    }
  }, [user, request])

  // Switch role (clean, instant switching)
  const switchRole = React.useCallback(async (role: Role) => {
    if (!user || activeRole === role) return

    try {
      const response = await request<{ success: boolean; error?: string }>(
        '/api/roles/activate',
        {
          method: 'POST',
          body: JSON.stringify({ role }),
        }
      )

      if (response?.success) {
        // Update local state immediately
        setActiveRole(role)
        setAvailableRoles(prev => {
          if (!prev.includes(role)) {
            return [...prev, role]
          }
          return prev
        })
        toast.success('Role switched', `Switched to ${ROLE_INFO[role].name}`)
        
        // Use window.location for reliable redirect after role switch
        const dashboardPath = ROLE_INFO[role].dashboardPath
        window.location.href = dashboardPath
      } else {
        throw new Error(response?.error || 'Failed to switch role')
      }
    } catch (error: any) {
      console.error('Error switching role:', error)
      toast.error('Switch failed', error.message || 'Could not switch role')
      throw error // Re-throw so modal can handle it
    }
  }, [user, activeRole, request, toast])

  const getRoleInfo = React.useCallback((role: Role): RoleInfo => {
    return ROLE_INFO[role]
  }, [])

  return {
    activeRole,
    availableRoles,
    isLoading,
    switchRole,
    refreshRoles,
    getRoleInfo,
  }
}

