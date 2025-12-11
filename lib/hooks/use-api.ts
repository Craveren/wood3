'use client'

import * as React from 'react'
import { useToast } from './use-toast'
import { handleApiError } from '../utils/api-error'
import { logger } from '../utils/logger'

interface UseApiOptions {
  onSuccess?: (data: any) => void
  onError?: (error: Error) => void
  showToast?: boolean
  cache?: boolean
  cacheTTL?: number
}

// Request cache to prevent duplicate calls
const requestCache = new Map<string, { data: any; timestamp: number; promise?: Promise<any> }>()
const CACHE_TTL = 30000 // 30 seconds default

// Request deduplication - prevent multiple identical requests
const pendingRequests = new Map<string, Promise<any>>()

export function useApi() {
  const { toast } = useToast()

  const request = React.useCallback(
    async <T>(
      url: string,
      options?: RequestInit,
      apiOptions?: UseApiOptions
    ): Promise<T | null> => {
      const method = options?.method || 'GET'
      const cacheKey = `${method}:${url}`
      const shouldCache = apiOptions?.cache !== false && method === 'GET'
      const cacheTTL = apiOptions?.cacheTTL || CACHE_TTL

      // Check cache first
      if (shouldCache) {
        const cached = requestCache.get(cacheKey)
        if (cached && Date.now() - cached.timestamp < cacheTTL) {
          return cached.data as T
        }
      }

      // Check if request is already pending (deduplication)
      if (pendingRequests.has(cacheKey)) {
        return pendingRequests.get(cacheKey) as Promise<T | null>
      }

      // Create request promise
      const requestPromise = (async () => {
        try {
          logger.debug('API Request:', { url, method })

          const response = await fetch(url, {
            ...options,
            headers: {
              'Content-Type': 'application/json',
              ...options?.headers,
            },
          })

          // Check if response is JSON before parsing
          const contentType = response.headers.get('content-type')
          let data: any
          
          if (contentType && contentType.includes('application/json')) {
            data = await response.json()
          } else {
            // If not JSON, read as text to see what we got
            const text = await response.text()
            console.error('Non-JSON response received:', { url, status: response.status, text: text.substring(0, 200) })
            
            // Try to parse as JSON anyway (might be JSON with wrong content-type)
            try {
              data = JSON.parse(text)
            } catch {
              // If parsing fails, create error object
              data = {
                error: `Server returned ${response.status}: ${text.substring(0, 100)}`,
                status: response.status,
              }
            }
          }

          if (!response.ok) {
            const error = handleApiError(data)
            logger.error('API Error:', error)

            if (apiOptions?.showToast !== false) {
              toast.error(error.message || 'An error occurred')
            }

            apiOptions?.onError?.(new Error(error.message))
            return null
          }

          logger.debug('API Success:', { url, data })

          // Cache successful GET requests
          if (shouldCache && response.ok) {
            requestCache.set(cacheKey, {
              data,
              timestamp: Date.now(),
            })
          }

          if (apiOptions?.showToast !== false && apiOptions?.onSuccess) {
            toast.success('Operation successful')
          }

          apiOptions?.onSuccess?.(data)
          return data as T
        } catch (error) {
          const handled = handleApiError(error)
          logger.error('API Request Failed:', handled)

          if (apiOptions?.showToast !== false) {
            toast.error(handled.message)
          }

          apiOptions?.onError?.(new Error(handled.message))
          return null
        } finally {
          // Remove from pending requests
          pendingRequests.delete(cacheKey)
        }
      })()

      // Store pending request for deduplication
      pendingRequests.set(cacheKey, requestPromise)

      return requestPromise
    },
    [toast]
  )

  // Clear cache function
  const clearCache = React.useCallback((url?: string) => {
    if (url) {
      const method = 'GET'
      requestCache.delete(`${method}:${url}`)
    } else {
      requestCache.clear()
    }
  }, [])

  return { request, clearCache }
}

