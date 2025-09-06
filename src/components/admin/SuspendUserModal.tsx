'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Loader2, AlertTriangle, UserX, UserCheck } from 'lucide-react'

interface SuspendUserModalProps {
  isOpen: boolean
  onClose: () => void
  onUserStatusChanged: () => void
  user: {
    id: string
    name: string
    email: string
    role: string
    is_suspended?: boolean
  } | null
}

export default function SuspendUserModal({ isOpen, onClose, onUserStatusChanged, user }: SuspendUserModalProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isSuspended = user?.is_suspended || false
  const action = isSuspended ? 'unsuspend' : 'suspend'
  const actionTitle = isSuspended ? 'Unsuspend User' : 'Suspend User'
  const actionDescription = isSuspended 
    ? 'This will restore the user account and allow them to access the system again.'
    : 'This will temporarily disable the user account and prevent them from accessing the system.'

  const handleStatusChange = async () => {
    if (!user) return

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          is_suspended: !isSuspended
        }),
      })

      if (response.ok) {
        onUserStatusChanged()
        onClose()
      } else {
        const errorData = await response.json()
        setError(errorData.error || `Failed to ${action} user`)
      }
    } catch (error) {
      setError(`An error occurred while ${action}ing the user`)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      setError('')
      onClose()
    }
  }

  if (!user) return null

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className={`flex items-center space-x-2 ${isSuspended ? 'text-green-600' : 'text-orange-600'}`}>
            {isSuspended ? <UserCheck className="h-5 w-5" /> : <UserX className="h-5 w-5" />}
            <span>{actionTitle}</span>
          </DialogTitle>
          <DialogDescription>
            {actionDescription}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className={`border rounded-lg p-4 ${isSuspended ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'}`}>
            <div className="flex items-start space-x-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isSuspended ? 'bg-green-100' : 'bg-orange-100'}`}>
                <span className={`font-medium text-sm ${isSuspended ? 'text-green-600' : 'text-orange-600'}`}>
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{user.name}</h3>
                <p className="text-sm text-gray-500">{user.email}</p>
                <p className="text-sm text-gray-500 capitalize">{user.role.replace('_', ' ')}</p>
                <div className="mt-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    isSuspended 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {isSuspended ? 'Suspended' : 'Active'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
            {error}
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button 
            type="button" 
            variant={isSuspended ? "default" : "destructive"}
            onClick={handleStatusChange} 
            disabled={loading}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSuspended ? (
              <>
                <UserCheck className="mr-2 h-4 w-4" />
                Unsuspend User
              </>
            ) : (
              <>
                <UserX className="mr-2 h-4 w-4" />
                Suspend User
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}