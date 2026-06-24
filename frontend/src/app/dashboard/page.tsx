'use client'
import { useEffect, useState } from 'react'
import { getUser } from '@/lib/api'
import { TrendingUp, TrendingDown, DollarSign, Users, Clock, Mail, AlertTriangle, CheckCircle2 } from 'lucide-react'

const RC = { name: 'Reading Club', sales: 54800, labor: 36.8, target: 32.0, covers: 1840 }
const SEN = { name: 'Seneca Trattoria', sales: 44900, labor: 30.2, target: 31.0, covers: 1620 }

function KPI({ label, value, sub, trend, up }: any) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
      <p className="text-xs text-gray-500 font-medium mb-2">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {sub && (
        <div className={`flex items-center gap-1 mt-1.5 text-xs font-medium ${up ? 'text-emerald-600' : 'text-red-500'}`}>
          {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {sub}
        </div>
      )}
    </div>
  )
}

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  useEffect(() => { setUser(getUser()) }, [])

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">{greeting}, {user?.first_name || 'Adam'}</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          {new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })} · Stoic Holdings
        </p>
      </div>

      {/* Alerts */}
      <div className="space-y-2">
        <div className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm">
          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
          <span className="text-red-700 font-medium">Reading Club labor at 36.8% — 4.8pp over target.</span>
          <span className="text-red-500 ml-auto text-xs">Immediate</span>
        </div>
        <div className="flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-sm">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="text-amber-700 font-medium">Pacific Linen invoice $2,400 — 15 days overdue.</span>
          <span className="text-amber-500 ml-auto text-xs">Today</span>
        </div>
        <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span className="text-emerald-700 font-medium">Seneca labor on target at 30.2%.</span>
          <span className="text-emerald-500 ml-auto text-xs">All good</span>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-4 gap-4">
        <KPI label="Combined Weekly Sales" value="$99,700" sub="+6.8% YoY" up={true} />
        <KPI label="Total Covers" value="3,460" sub="+4.2% YoY" up={true} />
        <KPI label="RC Labor %" value="36.8%" sub="Target 32% ↑" up={false} />
        <KPI label="Seneca Labor %" value="30.2%" sub="On target ✓" up={true} />
      </div>

      {/* Location cards */}
      <div className="grid grid-cols-2 gap-4">
        {[RC, SEN].map(loc => (
          <div key={loc.name} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className={`px-5 py-4 ${loc.name === 'Reading Club' ? 'bg-[#0a0f1e]' : 'bg-[#f0c040]'}`}>
              <p className={`font-bold text-sm ${loc.name === 'Reading Club' ? 'text-white' : 'text-[#0a0f1e]'}`}>{loc.name}</p>
              <p className={`text-xs mt-0.5 ${loc.name === 'Reading Club' ? 'text-slate-400' : 'text-[#0a0f1e]/70'}`}>San Diego, CA</p>
            </div>
            <div className="p-5 grid grid-cols-2 gap-4">
              <div>
                <p className="text-2xs text-gray-400 font-medium">Weekly Sales</p>
                <p className="text-lg font-bold text-gray-900 mt-0.5">${(loc.sales/1000).toFixed(1)}k</p>
              </div>
              <div>
                <p className="text-2xs text-gray-400 font-medium">Covers</p>
                <p className="text-lg font-bold text-gray-900 mt-0.5">{loc.covers.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-2xs text-gray-400 font-medium">Labor %</p>
                <p className={`text-lg font-bold mt-0.5 ${loc.labor > loc.target ? 'text-red-600' : 'text-emerald-600'}`}>{loc.labor}%</p>
              </div>
              <div>
                <p className="text-2xs text-gray-400 font-medium">Target</p>
                <p className="text-lg font-bold text-gray-900 mt-0.5">{loc.target}%</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
