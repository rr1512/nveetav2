import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { SidebarProvider } from '@/contexts/SidebarContext'
import { ToastProvider } from '@/contexts/ToastContext'
import type { User } from '@/lib/supabase'

interface MainLayoutProps {
  children: React.ReactNode
  user: User
  headerActions?: React.ReactNode
}

export function MainLayout({ 
  children, 
  user, 
  headerActions 
}: MainLayoutProps) {
  return (
    <ToastProvider>
      <SidebarProvider>
        <div className="h-screen flex">
          <Sidebar user={user} />
          <div className="flex-1 flex flex-col">
            <Header user={user}>
              {headerActions}
            </Header>
            <main className="flex-1 overflow-auto bg-gray-50">
              <div className="p-6">
                {children}
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </ToastProvider>
  )
}