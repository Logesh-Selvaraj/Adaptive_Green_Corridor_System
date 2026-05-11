import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Radio, BellRing, BarChart3,
  Settings, LogOut, ChevronLeft, ChevronRight,
  Zap
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/signals',   icon: Radio,           label: 'Signals'   },
  { to: '/alerts',    icon: BellRing,        label: 'Alerts'    },
  { to: '/analytics', icon: BarChart3,       label: 'Analytics' },
  { to: '/settings',  icon: Settings,        label: 'Settings'  },
]

export default function Sidebar({ open, setOpen, onLogout }) {
  const location = useLocation()

  return (
    <motion.aside
      animate={{ width: open ? 240 : 72 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="flex-shrink-0 flex flex-col h-full glass border-r border-white/5 z-20 relative overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
        <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-neon-blue/30 to-neon-green/20 border border-neon-blue/40 flex items-center justify-center animate-glow-blue">
          <Zap size={18} className="text-neon-blue" />
        </div>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <p className="text-xs font-bold gradient-text whitespace-nowrap leading-tight">
                AGCS
              </p>
              <p className="text-[10px] text-slate-500 whitespace-nowrap leading-tight">
                Green Corridor System
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-4 flex flex-col gap-1 px-2 overflow-y-auto overflow-x-hidden">
        {navItems.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to
          return (
            <NavLink key={to} to={to}>
              <motion.div
                whileHover={{ x: 3 }}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group cursor-pointer
                  ${isActive
                    ? 'bg-neon-blue/10 border border-neon-blue/30'
                    : 'hover:bg-white/5 border border-transparent'
                  }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-indicator"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-neon-blue shadow-neon-blue"
                  />
                )}
                <Icon
                  size={18}
                  className={`flex-shrink-0 transition-colors ${
                    isActive ? 'text-neon-blue' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <AnimatePresence>
                  {open && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`text-sm font-medium whitespace-nowrap overflow-hidden ${
                        isActive ? 'text-neon-blue' : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </NavLink>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-2 pb-4 border-t border-white/5 pt-3 flex flex-col gap-1">
        <motion.button
          whileHover={{ x: 3 }}
          onClick={onLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-neon-red/10 border border-transparent hover:border-neon-red/20 group transition-all duration-200 w-full"
        >
          <LogOut size={18} className="text-slate-400 group-hover:text-neon-red flex-shrink-0" />
          <AnimatePresence>
            {open && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-sm font-medium text-slate-400 group-hover:text-neon-red whitespace-nowrap"
              >
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Collapse Toggle */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setOpen(!open)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full glass border border-neon-blue/30 flex items-center justify-center text-neon-blue z-30 shadow-neon-blue"
      >
        {open ? <ChevronLeft size={12} /> : <ChevronRight size={12} />}
      </motion.button>
    </motion.aside>
  )
}
