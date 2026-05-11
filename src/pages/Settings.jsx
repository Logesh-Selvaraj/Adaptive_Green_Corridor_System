import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Settings as SettingsIcon, Bell, Shield, Wifi,
  Moon, Zap, Map, Save, RefreshCw, ToggleLeft, ToggleRight
} from 'lucide-react'

const settingGroups = [
  {
    title: 'Notifications',
    icon: Bell,
    color: 'blue',
    settings: [
      { id: 'notif_alert',    label: 'Emergency Alert Popup',   sub: 'Show modal on new emergency', default: true  },
      { id: 'notif_sound',    label: 'Alert Sound Effects',      sub: 'Audio cue on new alert',      default: false },
      { id: 'notif_ticker',   label: 'Live Status Ticker',       sub: 'Top bar real-time feed',      default: true  },
    ],
  },
  {
    title: 'Signal Control',
    icon: Zap,
    color: 'green',
    settings: [
      { id: 'sig_auto',       label: 'Auto Signal Override',     sub: 'Automatically clear path',    default: true  },
      { id: 'sig_predict',    label: 'Predictive Routing',       sub: 'AI-based path optimization',  default: true  },
      { id: 'sig_manual',     label: 'Manual Override Mode',     sub: 'Require admin confirmation',  default: false },
    ],
  },
  {
    title: 'Map & Tracking',
    icon: Map,
    color: 'amber',
    settings: [
      { id: 'map_live',       label: 'Live Vehicle Tracking',    sub: 'Real-time GPS updates',       default: true  },
      { id: 'map_route',      label: 'Show Route Overlay',       sub: 'Display corridor path',       default: true  },
      { id: 'map_heatmap',    label: 'Traffic Heatmap',          sub: 'Show congestion overlay',     default: false },
    ],
  },
  {
    title: 'System',
    icon: Shield,
    color: 'red',
    settings: [
      { id: 'sys_sim',        label: 'Simulation Mode',          sub: 'Use mock data for demo',      default: false },
      { id: 'sys_darkmode',   label: 'Dark Mode',                sub: 'Always enabled',              default: true  },
      { id: 'sys_2fa',        label: 'Two-Factor Auth',          sub: 'Require OTP on login',        default: false },
    ],
  },
]

const colorClasses = {
  blue:  { icon: 'bg-neon-blue/15 text-neon-blue',   toggle: 'bg-neon-blue',   border: 'border-neon-blue/20'  },
  green: { icon: 'bg-neon-green/15 text-neon-green', toggle: 'bg-neon-green',  border: 'border-neon-green/20' },
  amber: { icon: 'bg-neon-amber/15 text-neon-amber', toggle: 'bg-neon-amber',  border: 'border-neon-amber/20' },
  red:   { icon: 'bg-neon-red/15 text-neon-red',     toggle: 'bg-neon-red',    border: 'border-neon-red/20'   },
}

function Toggle({ enabled, onToggle, color }) {
  const c = colorClasses[color]
  return (
    <motion.button
      onClick={onToggle}
      className={`relative w-10 h-5 rounded-full border transition-all duration-300 flex-shrink-0 ${
        enabled ? `${c.toggle} border-transparent` : 'bg-dark-500 border-white/10'
      }`}
      style={enabled ? { boxShadow: `0 0 8px ${c.toggle === 'bg-neon-blue' ? '#00cfff60' : c.toggle === 'bg-neon-green' ? '#00ff8860' : c.toggle === 'bg-neon-amber' ? '#ffb80060' : '#ff2d5560'}` } : {}}
    >
      <motion.div
        animate={{ x: enabled ? 20 : 2 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className={`absolute top-0.5 w-4 h-4 rounded-full ${enabled ? 'bg-dark-900' : 'bg-slate-500'}`}
      />
    </motion.button>
  )
}

export default function Settings() {
  const [values, setValues] = useState(() => {
    const init = {}
    settingGroups.forEach(g => g.settings.forEach(s => { init[s.id] = s.default }))
    return init
  })
  const [saved, setSaved] = useState(false)

  const toggle = (id) => setValues(prev => ({ ...prev, [id]: !prev[id] }))

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-100">
            System <span className="gradient-text">Settings</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Configure AGCS behaviour and preferences</p>
        </div>
        <div className="flex gap-2">
          <motion.button whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 btn-neon-blue px-3 py-2 rounded-xl text-xs font-semibold">
            <RefreshCw size={12} />
            Reset Defaults
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }} onClick={handleSave}
            className="flex items-center gap-2 btn-neon-green px-3 py-2 rounded-xl text-xs font-semibold">
            <Save size={12} />
            {saved ? '✓ Saved!' : 'Save Changes'}
          </motion.button>
        </div>
      </motion.div>

      {/* Setting groups */}
      <div className="space-y-4">
        {settingGroups.map((group, gi) => {
          const c = colorClasses[group.color]
          return (
            <motion.div
              key={group.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: gi * 0.07 }}
              className={`glass rounded-2xl border ${c.border} overflow-hidden`}
            >
              {/* Group header */}
              <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/5">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${c.icon}`}>
                  <group.icon size={15} />
                </div>
                <p className="text-sm font-semibold text-slate-200">{group.title}</p>
              </div>

              {/* Settings list */}
              <div className="divide-y divide-white/5">
                {group.settings.map((s, si) => (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: gi * 0.07 + si * 0.04 }}
                    className="flex items-center justify-between px-5 py-3.5 hover:bg-white/2 transition-colors"
                  >
                    <div>
                      <p className="text-sm text-slate-300 font-medium">{s.label}</p>
                      <p className="text-[11px] text-slate-600 mt-0.5">{s.sub}</p>
                    </div>
                    <Toggle
                      enabled={values[s.id]}
                      onToggle={() => toggle(s.id)}
                      color={group.color}
                    />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* System info card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="glass rounded-2xl border border-white/5 p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <SettingsIcon size={14} className="text-slate-500" />
          <p className="text-sm font-semibold text-slate-300">System Information</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Version',       value: 'AGCS v2.4.1'  },
            { label: 'Build',         value: '2024.05.09'   },
            { label: 'Environment',   value: 'Production'   },
            { label: 'City',          value: 'Bengaluru'    },
          ].map(item => (
            <div key={item.label} className="glass-light rounded-xl p-3 border border-white/5">
              <p className="text-[10px] text-slate-600 mb-0.5">{item.label}</p>
              <p className="text-xs font-mono font-bold text-slate-300">{item.value}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
