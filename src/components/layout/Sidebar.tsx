'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Home, Settings, Mail } from 'lucide-react'
import { useSidebar } from '@/contexts/SidebarContext'
import type { User } from '@/lib/supabase'

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: Home,
  },
  {
    name: 'Undangan',
    href: '/invitations',
    icon: Mail,
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: Settings,
  },
]

interface SidebarProps {
  user: User
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()
  const { isCollapsed, isTransitioning } = useSidebar()

  return (
    <div className={cn(
      "flex h-full flex-col bg-white border-r",
      isTransitioning && "transition-all duration-300",
      isCollapsed ? "w-16" : "w-64"
    )}>
      {/* Logo Section - same height as header */}
      <div className={cn(
        "flex items-center border-b h-16",
        isCollapsed ? "justify-center p-2" : "p-4"
      )}>
        <Link href="/dashboard">
          <h1 className={cn(
            "text-xl font-bold text-blue-600 hover:text-blue-700 transition-colors",
            isCollapsed && "text-lg"
          )}>
            {isCollapsed ? "N" : "Nveeta"}
          </h1>
        </Link>
      </div>

      {/* Navigation Section */}
      <div className={cn(
        "flex flex-col flex-1",
        isCollapsed ? "p-2 pt-6" : "p-4 pt-6"
      )}>
        <nav className="space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            const IconComponent = item.icon
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant={isActive ? 'secondary' : 'ghost'}
                  className={cn(
                    'w-full h-11',
                    isCollapsed ? 'justify-center px-0' : 'justify-start px-3',
                    isActive && 'bg-blue-50 text-blue-700 hover:bg-blue-100',
                    !isActive && 'hover:bg-gray-50'
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  <IconComponent className={cn(
                    "h-5 w-5",
                    !isCollapsed && "mr-3"
                  )} />
                  {!isCollapsed && (
                    <span className="text-sm font-medium">{item.name}</span>
                  )}
                </Button>
              </Link>
            )
          })}
        </nav>
        
        {/* Footer */}
        <div className="mt-auto">
          <Separator className="mb-4" />
          {!isCollapsed && (
            <div className="text-xs text-gray-500 px-3">
              Digital Invitation Platform
            </div>
          )}
        </div>
      </div>
    </div>
  )
}