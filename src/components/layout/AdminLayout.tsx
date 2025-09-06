'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { 
  LayoutDashboard, 
  Palette, 
  BarChart3, 
  Users, 
  Settings, 
  LogOut,
  Menu,
  Home,
  FileText
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface AdminLayoutProps {
  children: React.ReactNode
  user: {
    id: string
    email: string
    name: string
    role: string
  }
}

const adminNavigation = [
  {
    name: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
  },
  {
    name: 'Invitations',
    href: '/admin/invitations',
    icon: FileText,
  },
  {
    name: 'Templates',
    href: '/admin/templates',
    icon: Palette,
  },
  {
    name: 'Analytics',
    href: '/admin/analytics',
    icon: BarChart3,
  },
  {
    name: 'Users',
    href: '/admin/users',
    icon: Users,
  },
  {
    name: 'Settings',
    href: '/admin/settings',
    icon: Settings,
  },
]

export default function AdminLayout({ children, user }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST'
      })
      
      if (response.ok) {
        toast.success('Berhasil logout')
        router.push('/login')
        router.refresh()
      } else {
        toast.error('Gagal logout')
      }
    } catch (error) {
      toast.error('Gagal logout')
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="h-screen flex">
      {/* Sidebar */}
      <div className={cn(
        "flex h-full flex-col bg-white border-r",
        sidebarOpen ? "w-64" : "w-16 lg:w-64"
      )}>
        {/* Logo Section */}
        <div className="flex items-center border-b h-16 p-4">
          <Link href="/admin">
            <h1 className="text-xl font-bold text-blue-600 hover:text-blue-700 transition-colors">
              <span className="lg:inline hidden">Admin Panel</span>
              <span className="lg:hidden">{sidebarOpen ? "Admin Panel" : "A"}</span>
            </h1>
          </Link>
        </div>

        {/* Navigation Section */}
        <div className="flex flex-col flex-1 p-4 pt-6">
          <nav className="space-y-2">
            {adminNavigation.map((item) => {
              const isActive = pathname === item.href
              const IconComponent = item.icon
              return (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant={isActive ? 'secondary' : 'ghost'}
                    className={cn(
                      'w-full h-11',
                      'justify-start px-3',
                      isActive && 'bg-blue-50 text-blue-700 hover:bg-blue-100',
                      !isActive && 'hover:bg-gray-50'
                    )}
                  >
                    <IconComponent className="h-5 w-5 mr-3" />
                    <span className="text-sm font-medium">{item.name}</span>
                  </Button>
                </Link>
              )
            })}
          </nav>
          
          {/* Footer */}
          <div className="mt-auto">
            <Separator className="mb-4" />
            <div className="space-y-2">
              <Link href="/">
                <Button
                  variant="ghost"
                  className="w-full h-11 justify-start px-3 hover:bg-gray-50"
                >
                  <Home className="h-5 w-5 mr-3" />
                  <span className="text-sm font-medium">Kembali ke Website</span>
                </Button>
              </Link>
              <Button
                variant="ghost"
                className="w-full h-11 justify-start px-3 hover:bg-gray-50"
                onClick={handleLogout}
              >
                <LogOut className="h-5 w-5 mr-3" />
                <span className="text-sm font-medium">Logout</span>
              </Button>
            </div>
            <div className="text-xs text-gray-500 px-3 mt-4">
              Admin Panel
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b h-16">
          <div className="flex items-center justify-between px-6 h-full">
            {/* Left side - Menu button (mobile only) */}
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-0 hover:opacity-70 transition-opacity lg:hidden"
                aria-label="Toggle sidebar"
              >
                <Menu className="h-5 w-5 text-gray-600" />
              </button>
            </div>
            
            {/* Right side - User info */}
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500">
                  {user.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                </p>
              </div>
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {getInitials(user.name)}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-gray-50">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}