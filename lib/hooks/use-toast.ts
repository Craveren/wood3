import { useState, useCallback } from 'react'

export interface Toast {
  id: string
  title?: string
  description?: string
  variant?: 'default' | 'destructive' | 'success'
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const toast = useCallback((title: string, description?: string, variant: Toast['variant'] = 'default') => {
    const id = Math.random().toString(36).substring(7)
    const newToast: Toast = { id, title, description, variant }
    
    setToasts(prev => [...prev, newToast])
    
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)

    return id
  }, [])

  const success = useCallback((title: string, description?: string) => {
    return toast(title, description, 'success')
  }, [toast])

  const error = useCallback((title: string, description?: string) => {
    return toast(title, description, 'destructive')
  }, [toast])

  // Support both patterns: toast.success() and success()
  const toastWithMethods = Object.assign(toast, {
    success,
    error,
  })

  return { toast: toastWithMethods, success, error, toasts }
}

