import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BellRing, CheckCircle, X, AlertTriangle, Clock, Navigation, Filter } from 'lucide-react'
import AlertModal from '../components/AlertModal'
import api from '../api'
import { io } from 'socket.io-client'

const priorityConfig = {
  CRITICAL: { color: 'text-neon-red',   border: 'border-neon-red/40',   bg: 'bg-neon-red/10',   dot: 'bg-neon-red'   },
  high:     { color: 'text-neon-amber', border: 'border-neon-amber/40', bg: 'bg-neon-amber/10', dot: 'bg-neon-amber' },
  medium:   { color: 'text-neon-blue',  border: 'border-neon-blue/40',  bg: 'bg-neon-blue/10',  dot: 'bg-neon-blue'  },
  low:      { color: 'text-neon-green', border: 'border-neon-green/40', bg: 'bg-neon-green/10', dot: 'bg-neon-green' },
  HIGH:     { color: 'text-neon-amber', border: 'border-neon-amber/40', bg: 'bg-neon-amber/10', dot: 'bg-neon-amber' },
  MEDIUM:   { color: 'text-neon-blue',  border: 'border-neon-blue/40',  bg: 'bg-neon-blue/10',  dot: 'bg-neon-blue'  },
  LOW:      { color: 'text-neon-green', border: 'border-neon-green/40', bg: 'bg-neon-green/10', dot: 'bg-neon-green' },
}

export default function Alerts() {
  const [filter,  setFilter]  = useState('ALL')
  const [selected, setSelected] = useState(null)
  const [alerts,  setAlerts]  = useState([])

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        await api.get('/alerts').catch(() => ({ data: [] }))
        
        // FORCED DEMO FALLBACK: Pre-populate with mock alerts
        const fetchedAlerts = [
          { _id: 'a1', vehicleId: 'AMB-102', priority: 'CRITICAL', status: 'active', location: 'Silk Board', dest: 'City Hospital', time: '10:42 AM', type: 'Trauma', cleared: 2, signals: 5, createdAt: new Date(Date.now() - 300000).toISOString() },
          { _id: 'a2', vehicleId: 'AMB-405', priority: 'HIGH', status: 'resolved', location: 'MG Road', dest: 'Apollo', time: '09:15 AM', type: 'Cardiac', cleared: 6, signals: 6, createdAt: new Date(Date.now() - 3600000).toISOString() },
        ];
        setAlerts(fetchedAlerts)
      } catch (err) {
        console.error('Error fetching alerts:', err)
      }
    }
    fetchAlerts()

    // Demo Simulation: push a new alert every 8-10 seconds
    const interval = setInterval(() => {
      if (Math.random() > 0.5) {
        setAlerts(prev => {
          const priorities = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
          const types = ['Trauma', 'Cardiac', 'Maternal', 'Transfer'];
          const newAlert = {
            _id: `alert-${Date.now()}`,
            vehicleId: `AMB-${Math.floor(Math.random() * 900) + 100}`,
            priority: priorities[Math.floor(Math.random() * priorities.length)],
            status: 'active',
            location: `Junction ${Math.floor(Math.random() * 20) + 1}`,
            dest: 'Medical Center',
            type: types[Math.floor(Math.random() * types.length)],
            cleared: 0,
            signals: Math.floor(Math.random() * 5) + 3,
            createdAt: new Date().toISOString()
          };
          return [newAlert, ...prev];
        });
      }
    }, 8000);

    const socket = io('http://localhost:5000')
    socket.on('newAlert', (alert) => {
      setAlerts(prev => [alert, ...prev])
    })
    socket.on('alertResolved', (updatedAlert) => {
      setAlerts(prev => prev.map(a => a._id === updatedAlert._id ? updatedAlert : a))
    })

    return () => {
      clearInterval(interval);
      socket.disconnect();
    }
  }, [])

  const visible = filter === 'ALL'
    ? alerts
    : filter === 'ACTIVE'
      ? alerts.filter(a => a.status === 'active')
      : alerts.filter(a => a.status === 'resolved')

  const acknowledge = async (id) => {
    try {
      await api.put(`/alerts/${id}/resolve`)
      setSelected(null)
    } catch (err) {
      console.error('Error resolving alert:', err)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-100">
            Emergency <span className="gradient-text">Alerts</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">All dispatched corridors and emergency events</p>
        </div>
        {/* Active count badge */}
        <div className="flex items-center gap-2 glass px-3 py-1.5 rounded-xl border border-neon-red/30 animate-glow-red">
          <span className="w-2 h-2 rounded-full bg-neon-red animate-pulse" />
          <span className="text-xs font-bold text-neon-red font-mono">
            {alerts.filter(a => a.status === 'active').length} ACTIVE
          </span>
        </div>
      </motion.div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2">
        <Filter size={13} className="text-slate-500" />
        {['ALL', 'ACTIVE', 'RESOLVED'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`text-xs font-bold px-4 py-1.5 rounded-full border transition-all ${
              filter === f
                ? 'bg-neon-blue/20 border-neon-blue/50 text-neon-blue'
                : 'border-white/10 text-slate-500 hover:border-white/20 hover:text-slate-300'
            }`}>
            {f}
            <span className="ml-1.5 text-[10px] opacity-60">
              ({f === 'ALL' ? alerts.length : f === 'ACTIVE'
                ? alerts.filter(a => a.status === 'active').length
                : alerts.filter(a => a.status === 'resolved').length})
            </span>
          </button>
        ))}
      </div>

      {/* Alert list */}
      <div className="space-y-3">
        <AnimatePresence>
          {visible.map((alert, i) => {
            const p = priorityConfig[alert.priority] || priorityConfig.MEDIUM
            const isActive = alert.status === 'active'
            return (
              <motion.div
                key={alert._id || alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: i * 0.05 }}
                className={`glass rounded-2xl border ${p.border} ${isActive ? p.bg : 'bg-transparent'} p-4
                  cursor-pointer hover:brightness-110 transition-all group`}
                onClick={() => setSelected(alert)}
                style={isActive ? { boxShadow: `0 0 20px ${p.border.includes('red') ? '#ff2d5520' : '#ffb80015'}` } : {}}
              >
                <div className="flex items-start justify-between gap-4">
                  {/* Left */}
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border ${p.border} ${p.bg}`}>
                      {isActive
                        ? <motion.div animate={{ scale: [1,1.2,1] }} transition={{ repeat: Infinity, duration: 0.8 }}>
                            <AlertTriangle size={16} className={p.color} />
                          </motion.div>
                        : <CheckCircle size={16} className="text-slate-500" />
                      }
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-slate-200 font-mono">{alert.vehicleId || alert.vehicle}</span>
                        <span className={`text-[9px] font-bold border rounded-full px-1.5 py-0.5 ${p.color} ${p.border} bg-transparent uppercase`}>
                          {alert.priority}
                        </span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                          isActive
                            ? 'bg-neon-red/20 text-neon-red border border-neon-red/30'
                            : 'bg-slate-700/40 text-slate-500 border border-slate-700'
                        }`}>
                          {isActive ? '● ACTIVE' : '✓ RESOLVED'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        <Navigation size={10} className="text-slate-500" />
                        <p className="text-xs text-slate-400">{alert.location} {alert.dest ? `→ ${alert.dest}` : ''}</p>
                      </div>
                    </div>
                  </div>

                  {/* Right */}
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <div className="flex items-center gap-1 text-slate-500 text-[10px]">
                      <Clock size={9} />
                      {alert.createdAt ? new Date(alert.createdAt).toLocaleTimeString() : alert.time}
                    </div>
                    <div className="text-[10px] text-neon-blue font-mono">{alert.type || 'Ambulance'}</div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-neon-green">
                        {alert.cleared || 0}/{alert.signals || 5} cleared
                      </span>
                    </div>
                    {isActive && (
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={e => { e.stopPropagation(); acknowledge(alert._id || alert.id) }}
                        className="text-[10px] btn-neon-green px-2 py-1 rounded-lg font-semibold"
                      >
                        Acknowledge
                      </motion.button>
                    )}
                  </div>
                </div>

                {/* Progress bar for active */}
                {isActive && (
                  <div className="mt-3">
                    <div className="h-1 bg-dark-500 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(alert.cleared / alert.signals) * 100}%` }}
                        transition={{ duration: 1 }}
                        className="h-full bg-gradient-to-r from-neon-green to-neon-blue rounded-full"
                        style={{ boxShadow: '0 0 6px #00ff88' }}
                      />
                    </div>
                  </div>
                )}
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Detail Modal */}
      {selected && (
        <AlertModal
          alert={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}
