'use client'

import { useRouter } from 'next/navigation'
import { useRole } from './use-role'
import { getDashboardRoute, navigateToRoute } from '@/lib/routing/dashboard-routes'
import { getDashboardPath } from '@/lib/routing/role-routes'
import type { Role } from '@/lib/roles/role-types'

/**
 * Navigation hook for dashboard routing
 * Provides typed navigation functions for dashboard buttons
 */
export function useNavigation() {
  const router = useRouter()
  const { role } = useRole()

  const navigate = {
    /**
     * Navigate to a dashboard route by action name
     */
    to: (action: string, roleOverride?: Role) => {
      const targetRole = roleOverride || role
      if (!targetRole) {
        console.warn('No role available for navigation')
        return
      }
      navigateToRoute(targetRole, action, router)
    },

    /**
     * Navigate to a specific route path
     */
    toPath: (path: string) => {
      router.push(path)
    },

    /**
     * Navigate to dashboard
     */
    toDashboard: (roleOverride?: Role) => {
      const targetRole = roleOverride || role
      if (!targetRole) {
        router.push('/onboarding/account-type')
        return
      }
      router.push(getDashboardPath(targetRole))
    },

    /**
     * Navigate to legacy page
     */
    toLegacy: () => {
      router.push('/legacy')
    },

    /**
     * Navigate to documents
     */
    toDocuments: () => {
      router.push('/documents')
    },

    /**
     * Navigate to tasks
     */
    toTasks: () => {
      router.push('/tasks')
    },

    /**
     * Navigate to communication
     */
    toCommunication: (clientId?: string, lawyerId?: string) => {
      const params = new URLSearchParams()
      if (clientId) params.set('clientId', clientId)
      if (lawyerId) params.set('lawyerId', lawyerId)
      const query = params.toString()
      router.push(`/communication${query ? `?${query}` : ''}`)
    },

    /**
     * Navigate to settings
     */
    toSettings: () => {
      router.push('/settings')
    },

    /**
     * Navigate to login
     */
    toLogin: () => {
      router.push('/login')
    },

    /**
     * Navigate to sign up
     */
    toSignUp: (accountType?: Role) => {
      if (accountType) {
        router.push(`/onboarding/account-type?mode=signup&accountType=${accountType}`)
      } else {
        router.push('/onboarding/account-type?mode=signup')
      }
    },

    /**
     * Navigate to sign in
     */
    toSignIn: (accountType?: Role) => {
      if (accountType) {
        router.push(`/onboarding/account-type?mode=signin&accountType=${accountType}`)
      } else {
        router.push('/onboarding/account-type?mode=signin')
      }
    },
  }

  return { navigate, router, role }
}

