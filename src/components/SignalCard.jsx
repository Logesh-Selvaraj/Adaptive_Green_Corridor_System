import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { Radio, Clock } from 'lucide-react'

const statusConfig = {
  GREEN:    { dot: 'signal-green', text: 'text-neon-green', border: 'border-neon-green/30', bg: 'bg-neon-green/5',  label: 'CLEAR'    },
  RED:      { dot: 'signal-red',   text: 'text-neon-red',   border: 'border-neon-red/30',   bg: 'bg-neon-red/5',    label: 'BLOCKED'  },
  OVERRIDE: { dot: 'signal-green', text: 'text-neon-blue',  border: 'border-neon-blue/30',  bg: 'bg-neon-blue/5',   label: 'OVERRIDE' },
  AMBER:    { dot: 'signal-amber', text: 'text-neon-amber', border: 'border-neon-amber/30', bg: 'bg-neon-amber/5',  label: 'CAUTION'  },
}

export default function SignalCard({ signal, delay = 0 }) {
  const [countdown, setCountdown] = useState(signal.timer)

  useEffect(() => {
    if (signal.status === 'OVERRIDE' || signal.status === 'GREEN') {
      const id = setInterval(() => {
        setCountdown(p => (p <= 1 ? signal.timer : p - 1))
      }, 1000)
      return () => clearInterval(id)
    }
  }, [signal.status, signal.timer])

  const cfg = statusConfig[signal.status] || statusConfig.RED

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -3 }}
      className={`glass rounded-2xl p-4 border ${cfg.border} ${cfg.bg} relative overflow-hidden group`}
    >
      {/* Glow layer */}
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${cfg.bg}`} />

      {/* Top row */}
      <div className="flex items-center justify-between mb-3 relative">
        <div className="flex items-center gap-2">
          <Radio size={13} className={cfg.text} />
          <span className="text-xs font-mono font-bold text-slate-300">{signal.signalId}</span>
        </div>
        <span className={`text-[10px] font-bold border rounded-full px-2 py-0.5 ${cfg.text} ${cfg.border} bg-transparent`}>
          {cfg.label}
        </span>
      </div>

      {/* Signal dot */}
      <div className="flex justify-center my-3 relative">
        <div className={`w-10 h-10 rounded-full ${cfg.dot}`} />
      </div>

      {/* Location */}
      <p className="text-xs text-slate-400 text-center truncate mb-2">{signal.locationName}</p>

      {/* Timer */}
      {(signal.status === 'GREEN' || signal.status === 'OVERRIDE') && (
        <div className="flex items-center justify-center gap-1">
          <Clock size={10} className={cfg.text} />
          <span className={`text-xs font-mono font-bold ${cfg.text}`}>{String(countdown).padStart(2, '0')}s</span>
        </div>
      )}

      {/* Override badge */}
      {signal.status === 'OVERRIDE' && (
        <div className="mt-2 text-center">
          <span className="text-[9px] font-bold bg-neon-blue/20 text-neon-blue border border-neon-blue/30 px-2 py-0.5 rounded-full">
            ⚡ AUTO-OVERRIDE
          </span>
        </div>
      )}
    </motion.div>
  )
}
