'use client'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { getUser, clearToken } from '@/lib/api'
import {
  LayoutDashboard, Bot, Bell, Building2, Users, Calendar,
  Mail, DollarSign, TrendingUp, BarChart3, CheckSquare,
  FileText, LogOut, Settings, Briefcase, ChevronRight,
  Clock, PieChart
} from 'lucide-react'

const NAV = [
  { section: 'COMMAND' },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/ai', label: 'AI Assistant', icon: Bot },
  { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { section: 'OPERATIONS' },
  { href: '/dashboard/businesses', label: 'Businesses', icon: Building2 },
  { href: '/dashboard/labor', label: 'Labor', icon: Clock },
  { href: '/dashboard/hospitality', label: 'Hospitality', icon: Briefcase },
  { href: '/dashboard/employees', label: 'Employees', icon: Users },
  { section: 'INTELLIGENCE' },
  { href: '/dashboard/calendar', label: 'Calendar', icon: Calendar },
  { href: '/dashboard/email', label: 'Email', icon: Mail },
  { href: '/dashboard/finance', label: 'Finance', icon: DollarSign },
  { href: '/dashboard/investments', label: 'Investments', icon: PieChart },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { section: 'WORKSPACE' },
  { href: '/dashboard/tasks', label: 'Tasks', icon: CheckSquare },
  { href: '/dashboard/documents', label: 'Documents', icon: FileText },
  { href: '/dashboard/crm', label: 'CRM', icon: TrendingUp },
  { section: 'ADMIN' },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const u = getUser()
    if (!u) { router.push('/login'); return }
    setUser(u)
  }, [])

  const logout = () => { clearToken(); router.push('/login') }

  if (!user) return (
    <div className="min-h-screen bg-[#0a0f1e] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[#f0c040] border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="flex h-screen bg-[#f8f9fa] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-56 bg-[#0a0f1e] flex flex-col shrink-0">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#f0c040] flex items-center justify-center shrink-0">
              <span className="text-[#0a0f1e] font-bold text-sm">A</span>
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-none">Adam OS</p>
              <p className="text-slate-500 text-2xs">Stoic Holdings</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {NAV.map((item, i) => {
            if ('section' in item) return (
              <p key={i} className="text-slate-600 text-2xs font-semibold uppercase tracking-wider px-2 py-2 mt-2">
                {item.section}
              </p>
            )
            const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
            return (
              <Link key={item.href} href={item.href!}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  active ? 'bg-[#f0c040] text-[#0a0f1e]' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}>
                <item.icon className="w-3.5 h-3.5 shrink-0" />
                {item.label}
                {active && <ChevronRight className="w-3 h-3 ml-auto" />}
              </Link>
            )
          })}
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-slate-800">
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-7 h-7 rounded-full bg-[#f0c040] flex items-center justify-center shrink-0">
              <span className="text-[#0a0f1e] font-bold text-xs">{user.first_name?.[0]}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">{user.first_name} {user.last_name}</p>
              <p className="text-slate-500 text-2xs truncate">{user.email}</p>
            </div>
            <button onClick={logout} className="text-slate-600 hover:text-white transition-colors">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
