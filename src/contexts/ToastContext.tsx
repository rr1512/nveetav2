'use client'

import { createContext, useContext, ReactNode } from 'react'
import { toast, Toaster } from 'sonner'

interface ToastContextType {
  success: (message: string, description?: string) => void
  error: (message: string, description?: string) => void
  info: (message: string, description?: string) => void
  warning: (message: string, description?: string) => void
  loading: (message: string) => string | number
  dismiss: (id?: string | number) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const toastFunctions: ToastContextType = {
    success: (message: string, description?: string) => {
      toast.success(message, {
        description,
        duration: 4000,
      })
    },
    
    error: (message: string, description?: string) => {
      toast.error(message, {
        description,
        duration: 5000,
      })
    },
    
    info: (message: string, description?: string) => {
      toast.info(message, {
        description,
        duration: 4000,
      })
    },
    
    warning: (message: string, description?: string) => {
      toast.warning(message, {
        description,
        duration: 4000,
      })
    },
    
    loading: (message: string) => {
      return toast.loading(message)
    },
    
    dismiss: (id?: string | number) => {
      if (id) {
        toast.dismiss(id)
      } else {
        toast.dismiss()
      }
    }
  }

  return (
    <ToastContext.Provider value={toastFunctions}>
      {children}
      <Toaster 
        position="top-right"
        richColors
        closeButton
        expand={true}
        visibleToasts={5}
      />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}