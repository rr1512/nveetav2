'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/contexts/ToastContext'

export function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const toast = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Client-side validation
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match', 'Please make sure both passwords are identical.')
      setIsLoading(false)
      return
    }

    if (newPassword.length < 6) {
      toast.error('Password too short', 'New password must be at least 6 characters long.')
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Password changed successfully!', 'Your password has been updated.')
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
      } else {
        toast.error('Password change failed', data.error || 'Please try again.')
      }
    } catch (error) {
      toast.error('Network error', 'Please check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const hasAllFields = currentPassword && newPassword && confirmPassword

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="current-password">Current Password</Label>
        <Input
          id="current-password"
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="Enter your current password"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="new-password">New Password</Label>
        <Input
          id="new-password"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Enter your new password"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirm-password">Confirm New Password</Label>
        <Input
          id="confirm-password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm your new password"
          required
        />
      </div>
      

      
      <div className="flex space-x-4">
        <Button 
          type="submit" 
          disabled={isLoading || !hasAllFields}
        >
          {isLoading ? 'Changing...' : 'Change Password'}
        </Button>
        <Button 
          type="button" 
          variant="outline"
          onClick={() => {
            setCurrentPassword('')
            setNewPassword('')
            setConfirmPassword('')
          }}
          disabled={isLoading}
        >
          Clear
        </Button>
      </div>
    </form>
  )
}