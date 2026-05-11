import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Radio, Search, Filter, RefreshCw } from 'lucide-react'
import SignalCard from '../components/SignalCard'
import api from '../api'
import { io } from 'socket.io-client'

const filters = ['ALL', 'GREEN', 'OVERRIDE', 'RED', 'AMBER']
const zones    = ['ALL ZONES', 'North', 'South', 'East', 'West', 'Central']

export default function Signals() {
  const [filter, setFilter] = useState('ALL')
  const [zone,   setZone]   = useState('ALL ZONES')
  const [search, setSearch] = useState('')
  const [allSignals, setAllSignals] = useState([])

  useEffect(() => {
    const fetchSignals = async () => {
      try {
        await api.get('/signals').catch(() => ({ data: [] }))
        
        // FORCED DEMO FALLBACK: Always generate 24 realistic signals
        const zonesArr = ['North', 'South', 'East', 'West', 'Central'];
        const fetchedSignals = Array.from({ length: 24 }, (_, i) => ({
          _id: `sig-${i}`,
          signalId: `SIG-${(i + 1).toString().padStart(2, '0')}`,
          locationName: `Junction 0${(i % 9) + 1} - ${zonesArr[i % 5]}`,
          zone: zonesArr[i % 5],
          status: Math.random() > 0.8 ? 'OVERRIDE' : Math.random() > 0.5 ? 'GREEN' : 'RED',
          timer: Math.floor(Math.random() * 45) + 5
        }));
        setAllSignals(fetchedSignals)
      } catch (err) {
        console.error('Error fetching signals:', err)
      }
    }
    fetchSignals()

    // Demo Simulation
    const interval = setInterval(() => {
      setAllSignals(prev => prev.map(sig => {
        if (sig.status === 'OVERRIDE') return { ...sig, timer: sig.timer > 0 ? sig.timer - 1 : 0 };
        
        const nextTimer = sig.timer - 1;
        if (nextTimer <= 0) {
          const nextStatus = sig.status === 'GREEN' ? 'AMBER' : sig.status === 'AMBER' ? 'RED' : 'GREEN';
          return { ...sig, status: nextStatus, timer: nextStatus === 'AMBER' ? 5 : 30 };
        }
        return { ...sig, timer: nextTimer };
      }));
    }, 1000);

    const socket = io('http://localhost:5000')
    socket.on('signalUpdate', (updatedSignal) => {
      setAllSignals(prev => prev.map(s => s._id === updatedSignal._id ? updatedSignal : s))
    })

    return () => {
      clearInterval(interval);
      socket.disconnect();
    }
  }, [])

  const statusCounts = {
    GREEN:    allSignals.filter(s => s.status === 'GREEN').length,
    OVERRIDE: allSignals.filter(s => s.status === 'OVERRIDE').length,
    RED:      allSignals.filter(s => s.status === 'RED').length,
    AMBER:    allSignals.filter(s => s.status === 'AMBER').length,
  }

  const visible = allSignals.filter(s => {
    const matchFilter = filter === 'ALL' || s.status === filter
    const matchZone   = zone === 'ALL ZONES' || s.zone === zone
    const matchSearch = (s.locationName || s.location).toLowerCase().includes(search.toLowerCase()) || (s.signalId || s.id).toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchZone && matchSearch
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Traffic <span className="gradient-text">Signal Control</span></h1>
          <p className="text-xs text-slate-500 mt-0.5">All intersections across Bengaluru smart grid</p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 btn-neon-blue px-3 py-2 rounded-xl text-xs font-semibold">
          <RefreshCw size={12} />
          Refresh Grid
        </motion.button>
      </motion.div>

      {/* Summary badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(statusCounts).map(([status, count]) => {
          const colors = {
            GREEN:    'border-neon-green/30 bg-neon-green/5   text-neon-green',
            OVERRIDE: 'border-neon-blue/30  bg-neon-blue/5    text-neon-blue',
            RED:      'border-neon-red/30   bg-neon-red/5     text-neon-red',
            AMBER:    'border-neon-amber/30 bg-neon-amber/5   text-neon-amber',
          }
          return (
            <motion.div key={status} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className={`glass rounded-xl px-4 py-3 border ${colors[status]} text-center`}>
              <p className="text-2xl font-bold font-mono">{count}</p>
              <p className="text-[10px] mt-0.5 opacity-70">{status}</p>
            </motion.div>
          )
        })}
      </div>

      {/* Filters row */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search signal or location…"
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-dark-700/60 border border-white/10 text-xs text-slate-200 placeholder-slate-600
              outline-none focus:border-neon-blue/40 transition-all"
          />
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <Filter size={12} className="text-slate-500" />
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`text-[10px] font-bold px-3 py-1.5 rounded-full border transition-all ${
                filter === f
                  ? 'bg-neon-blue/20 border-neon-blue/50 text-neon-blue'
                  : 'border-white/10 text-slate-500 hover:border-white/20 hover:text-slate-300'
              }`}>
              {f}
            </button>
          ))}
        </div>

        {/* Zone filter */}
        <select value={zone} onChange={e => setZone(e.target.value)}
          className="text-[10px] font-bold px-3 py-1.5 rounded-full border border-white/10 text-slate-400 bg-dark-700/60 outline-none
            focus:border-neon-blue/40 transition-all">
          {zones.map(z => <option key={z} value={z}>{z}</option>)}
        </select>
      </div>

      {/* Count */}
      <p className="text-xs text-slate-500">
        Showing <span className="text-slate-300 font-mono font-bold">{visible.length}</span> of {allSignals.length} intersections
      </p>

      {/* Signal grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {visible.map((sig, i) => (
          <SignalCard key={sig._id || sig.id} signal={sig} delay={i * 0.03} />
        ))}
      </div>

      {visible.length === 0 && (
        <div className="text-center py-12 text-slate-600">
          <Radio size={32} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No signals match your filters</p>
        </div>
      )}
    </div>
  )
}
