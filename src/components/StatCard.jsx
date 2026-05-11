import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'

const colorMap = {
  red:   { border: 'border-neon-red/30',   bg: 'bg-neon-red/5',   icon: 'bg-neon-red/15 text-neon-red',   text: 'text-neon-red',   shadow: 'shadow-neon-red'   },
  green: { border: 'border-neon-green/30', bg: 'bg-neon-green/5', icon: 'bg-neon-green/15 text-neon-green',text: 'text-neon-green', shadow: 'shadow-neon-green' },
  blue:  { border: 'border-neon-blue/30',  bg: 'bg-neon-blue/5',  icon: 'bg-neon-blue/15 text-neon-blue',  text: 'text-neon-blue',  shadow: 'shadow-neon-blue'  },
  amber: { border: 'border-neon-amber/30', bg: 'bg-neon-amber/5', icon: 'bg-neon-amber/15 text-neon-amber',text: 'text-neon-amber', shadow: 'shadow-neon-amber' },
}

export default function StatCard({ icon: Icon, label, value, unit, trend, trendDir, color = 'blue', delay = 0 }) {
  const c = colorMap[color]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`glass rounded-2xl p-5 border ${c.border} ${c.bg} relative overflow-hidden group cursor-default`}
    >
      {/* Corner glow */}
      <div className={`absolute -top-8 -right-8 w-24 h-24 rounded-full ${c.text} opacity-10 blur-2xl group-hover:opacity-20 transition-opacity`}
        style={{ background: 'currentColor' }}
      />

      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.icon}`}>
          <Icon size={18} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trendDir === 'up' ? 'text-neon-green' : 'text-neon-red'}`}>
            {trendDir === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {trend}
          </div>
        )}
      </div>

      <CountUp value={value} className={`text-3xl font-bold font-mono ${c.text}`} />
      {unit && <span className={`text-sm ml-1 ${c.text} opacity-70`}>{unit}</span>}

      <p className="text-slate-400 text-xs mt-1 font-medium">{label}</p>

      {/* Bottom bar */}
      <div className={`absolute bottom-0 left-0 h-0.5 w-full bg-gradient-to-r from-transparent via-current to-transparent ${c.text} opacity-30`} />
    </motion.div>
  )
}

function CountUp({ value, className }) {
  return (
    <motion.span
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {value}
    </motion.span>
  )
}
