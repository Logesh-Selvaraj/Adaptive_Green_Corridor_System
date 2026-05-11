import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, X, CheckCircle, Navigation, Clock, Radio } from 'lucide-react'

export default function AlertModal({ onClose, alert }) {
  const data = alert || {
    id:       'ALT-2024-089',
    vehicle:  'KA-01-AB-1234',
    type:     'Ambulance',
    location: 'Hebbal Flyover, Bengaluru',
    dest:     'Manipal Hospital, Yeshwanthpur',
    eta:      '4 min 22 sec',
    speed:    '62 km/h',
    signals:  6,
    cleared:  4,
    priority: 'CRITICAL',
  }

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        {/* Modal */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0, y: 30 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          onClick={e => e.stopPropagation()}
          className="w-full max-w-md glass rounded-3xl border border-neon-red/40 overflow-hidden animate-siren"
          style={{ boxShadow: '0 0 40px #ff2d5540, 0 0 80px #ff2d5515' }}
        >
          {/* Header */}
          <div className="px-6 pt-6 pb-4 border-b border-neon-red/20 flex items-center gap-3">
            <motion.div
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
              className="w-12 h-12 rounded-2xl bg-neon-red/20 border border-neon-red/50 flex items-center justify-center flex-shrink-0"
            >
              <AlertTriangle size={22} className="text-neon-red" />
            </motion.div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="text-base font-bold text-white">EMERGENCY ALERT</p>
                <span className="text-[9px] font-bold bg-neon-red/30 text-neon-red border border-neon-red/40 px-1.5 py-0.5 rounded-full">
                  {data.priority}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{data.id}</p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-4 space-y-4">
            {/* Vehicle info */}
            <div className="grid grid-cols-2 gap-3">
              <InfoBox icon={Radio} label="Vehicle ID" value={data.vehicle} color="blue" />
              <InfoBox icon={Navigation} label="Type" value={data.type} color="green" />
            </div>

            {/* Route */}
            <div className="glass-light rounded-xl p-3 border border-white/5 space-y-2">
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 rounded-full bg-neon-green mt-1 flex-shrink-0" style={{ boxShadow: '0 0 6px #00ff88' }} />
                <div>
                  <p className="text-[10px] text-slate-500">ORIGIN</p>
                  <p className="text-xs text-slate-200">{data.location}</p>
                </div>
              </div>
              <div className="ml-1 border-l border-dashed border-slate-700 h-3" />
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 rounded-full bg-neon-red mt-1 flex-shrink-0" style={{ boxShadow: '0 0 6px #ff2d55' }} />
                <div>
                  <p className="text-[10px] text-slate-500">DESTINATION</p>
                  <p className="text-xs text-slate-200">{data.dest}</p>
                </div>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-2">
              <StatBox label="ETA" value={data.eta} color="amber" />
              <StatBox label="Speed" value={data.speed} color="blue" />
              <StatBox label="Signals" value={`${data.cleared}/${data.signals}`} color="green" sub="cleared" />
            </div>

            {/* Signal progress */}
            <div>
              <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                <span>Corridor Progress</span>
                <span className="text-neon-green">{Math.round((data.cleared / data.signals) * 100)}%</span>
              </div>
              <div className="h-1.5 bg-dark-500 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(data.cleared / data.signals) * 100}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-neon-green to-neon-blue rounded-full"
                  style={{ boxShadow: '0 0 6px #00ff88' }}
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="px-6 pb-6 flex gap-3">
            <motion.button
              whileTap={{ scale: 0.95 }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl btn-neon-green text-sm font-semibold"
              onClick={onClose}
            >
              <CheckCircle size={15} />
              Acknowledge
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl btn-neon-red text-sm font-semibold"
              onClick={onClose}
            >
              <X size={15} />
              Dismiss
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

function InfoBox({ icon: Icon, label, value, color }) {
  const colors = { blue: 'text-neon-blue', green: 'text-neon-green', amber: 'text-neon-amber', red: 'text-neon-red' }
  return (
    <div className="glass-light rounded-xl p-3 border border-white/5">
      <div className="flex items-center gap-1.5 mb-1">
        <Icon size={11} className={colors[color]} />
        <span className="text-[10px] text-slate-500">{label}</span>
      </div>
      <p className={`text-sm font-mono font-bold ${colors[color]}`}>{value}</p>
    </div>
  )
}

function StatBox({ label, value, sub, color }) {
  const colors = { blue: 'text-neon-blue', green: 'text-neon-green', amber: 'text-neon-amber', red: 'text-neon-red' }
  return (
    <div className="glass-light rounded-xl p-2.5 border border-white/5 text-center">
      <p className="text-[10px] text-slate-500 mb-0.5">{label}</p>
      <p className={`text-sm font-mono font-bold ${colors[color]}`}>{value}</p>
      {sub && <p className="text-[9px] text-slate-600">{sub}</p>}
    </div>
  )
}
