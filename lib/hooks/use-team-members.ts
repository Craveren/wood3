/**
 * Hook for managing team members/sub-accounts
 */

import { useApi } from './use-api'
import { useCallback } from 'react'
import { useToast } from './use-toast'

export interface TeamMember {
  id: string
  email: string
  name: string | null
  role: string
  permissions: string[]
  status: string
  joinedAt: Date | null
  clerkUserId: string
}

export function useTeamMembers() {
  const { fetch, loading } = useApi()
  const { toast } = useToast()

  const getTeamMembers = useCallback(async (): Promise<TeamMember[]> => {
    try {
      const response = await fetch('/api/professionals/sub-accounts', {
        method: 'GET',
      })
      return response?.subAccounts || []
    } catch (error) {
      console.error('Error fetching team members:', error)
      toast.error('Failed to load team members')
      return []
    }
  }, [fetch])

  const addTeamMember = useCallback(
    async (data: { email: string; name?: string; role?: string; permissions?: string[] }) => {
      try {
        const response = await fetch('/api/professionals/sub-accounts', {
          method: 'POST',
          body: JSON.stringify(data),
        })

        if (!response || !response.success) {
          throw new Error(response?.error || 'Failed to add team member')
        }

        toast.success('Team member added successfully')
        return response
      } catch (error: any) {
        toast.error(error.message || 'Failed to add team member')
        throw error
      }
    },
    [fetch]
  )

  const updateTeamMember = useCallback(
    async (teamMemberId: string, updates: { role?: string; permissions?: string[]; status?: string }) => {
      try {
        const response = await fetch('/api/professionals/sub-accounts', {
          method: 'PATCH',
          body: JSON.stringify({ teamMemberId, ...updates }),
        })

        if (!response || !response.success) {
          throw new Error(response?.error || 'Failed to update team member')
        }

        toast.success('Team member updated successfully')
        return response
      } catch (error: any) {
        toast.error(error.message || 'Failed to update team member')
        throw error
      }
    },
    [fetch]
  )

  const removeTeamMember = useCallback(
    async (teamMemberId: string) => {
      try {
        const response = await fetch(`/api/professionals/sub-accounts?teamMemberId=${teamMemberId}`, {
          method: 'DELETE',
        })

        if (!response || !response.success) {
          throw new Error(response?.error || 'Failed to remove team member')
        }

        toast.success('Team member removed successfully')
        return response
      } catch (error: any) {
        toast.error(error.message || 'Failed to remove team member')
        throw error
      }
    },
    [fetch]
  )

  return {
    getTeamMembers,
    addTeamMember,
    updateTeamMember,
    removeTeamMember,
    loading,
  }
}

