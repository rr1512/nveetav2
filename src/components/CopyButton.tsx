'use client'

import { Button } from '@/components/ui/button'
import { Copy } from 'lucide-react'
import { toast } from 'sonner'

interface CopyButtonProps {
  slug: string
}

export function CopyButton({ slug }: CopyButtonProps) {
  const handleCopy = async () => {
    try {
      const url = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/${slug}`
      await navigator.clipboard.writeText(url)
      toast.success('Link berhasil dicopy!')
    } catch (error) {
      console.error('Failed to copy:', error)
      toast.error('Gagal menyalin link')
    }
  }

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={handleCopy}
    >
      <Copy className="h-3 w-3" />
    </Button>
  )
}