import { motion } from 'framer-motion'
import { Bell, Menu, Wifi, Activity } from 'lucide-react'

const ticker = [
  '🚨 ALERT: Ambulance KA-01-AB-1234 en route to City Hospital',
  '✅ Corridor cleared on MG Road — Signal Override Active',
  '🟢 All signals on Brigade Road set to GREEN',
  '⚠️  Heavy traffic detected on Outer Ring Road',
  '🚑 ETA: 4 min — Vehicle approaching Hebbal Junction',
]

export default function Navbar({ sidebarOpen, setSidebarOpen, onAlertClick }) {
  const now = new Date()
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <header className="flex-shrink-0 glass border-b border-white/5 px-4 py-3 flex items-center gap-4 z-10">
      {/* Menu toggle (mobile) */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="md:hidden p-1.5 rounded-lg hover:bg-white/5 text-slate-400"
      >
        <Menu size={20} />
      </button>

      {/* Live ticker */}
      <div className="flex-1 overflow-hidden">
        <div className="flex items-center gap-2">
          <span className="flex-shrink-0 flex items-center gap-1 text-[10px] font-bold bg-neon-red/20 text-neon-red border border-neon-red/30 px-2 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 bg-neon-red rounded-full animate-pulse" />
            LIVE
          </span>
          <div className="overflow-hidden flex-1">
            <div className="animate-marquee whitespace-nowrap text-xs text-slate-400 inline-block">
              {[...ticker, ...ticker].map((t, i) => (
                <span key={i} className="mr-12">{t}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Status */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400">
          <Wifi size={12} className="text-neon-green" />
          <span className="text-neon-green font-mono">ONLINE</span>
        </div>

        {/* Date/Time */}
        <div className="hidden md:block text-right">
          <p className="text-xs font-mono text-neon-blue">{timeStr}</p>
          <p className="text-[10px] text-slate-500">{dateStr}</p>
        </div>

        {/* System status */}
        <div className="flex items-center gap-1 text-xs glass px-2 py-1 rounded-lg border border-neon-green/20">
          <Activity size={11} className="text-neon-green" />
          <span className="text-neon-green font-mono text-[10px]">NOMINAL</span>
        </div>

        {/* Alert bell */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onAlertClick}
          className="relative p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-neon-red transition-colors"
        >
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-neon-red rounded-full animate-ping-slow" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-neon-red rounded-full" />
        </motion.button>
      </div>
    </header>
  )
}
