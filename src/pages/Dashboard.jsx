import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Route, Radio, Ambulance, Timer,
  TrendingUp, AlertTriangle, ShieldCheck, Cpu
} from 'lucide-react'
import StatCard from '../components/StatCard'
import MapPlaceholder from '../components/MapPlaceholder'
import SignalCard from '../components/SignalCard'
import AlertModal from '../components/AlertModal'
import { ResponseTimeChart, CorridorBarChart } from '../components/AnalyticsChart'

import api from '../api'
import { io } from 'socket.io-client'

export default function Dashboard() {
  const [showAlert, setShowAlert] = useState(false)
  const [time, setTime]           = useState(new Date())
  const [signals, setSignals]     = useState([])
  const [recentAlerts, setRecentAlerts] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [ambulances, setAmbulances] = useState([])
  
  // Realtime mock states for charts in dashboard
  const [responseTimes, setResponseTimes] = useState([
    { day: 'Mon', avg: 5.2, best: 3.1 },
    { day: 'Tue', avg: 4.8, best: 2.9 },
    { day: 'Wed', avg: 6.1, best: 3.8 },
    { day: 'Thu', avg: 3.9, best: 2.4 },
    { day: 'Fri', avg: 4.5, best: 2.7 },
    { day: 'Sat', avg: 5.8, best: 3.5 },
    { day: 'Sun', avg: 4.2, best: 2.6 },
  ]);
  const [corridors, setCorridors] = useState([
    { day: 'Mon', corridors: 12 }, { day: 'Tue', corridors: 18 }, { day: 'Wed', corridors: 9  },
    { day: 'Thu', corridors: 22 }, { day: 'Fri', corridors: 15 }, { day: 'Sat', corridors: 27 }, { day: 'Sun', corridors: 14 },
  ]);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    
    // Initial fetch
    const fetchData = async () => {
      try {
        const [sigRes, altRes, anaRes, ambRes] = await Promise.all([
          api.get('/signals').catch(() => ({ data: [] })),
          api.get('/alerts').catch(() => ({ data: [] })),
          api.get('/analytics').catch(() => ({ data: {} })),
          api.get('/ambulances').catch(() => ({ data: [] }))
        ])
        
        // FORCED FALLBACK FOR DEMO: ALWAYS generate 10 signals on the route
        const fetchedSignals = Array.from({ length: 10 }, (_, i) => {
          const lat = 11.0168 + (i * (11.0250 - 11.0168) / 9);
          const lng = 76.9558 + (i * (76.9750 - 76.9558) / 9);
          return {
            _id: String(i + 1),
            signalId: `SIG-0${i + 1}`,
            locationName: `Route Junction ${i + 1}`,
            status: i < 3 ? 'GREEN' : 'RED', // Initial state
            coordinates: { lat, lng },
            timer: 30
          };
        });
        
        setSignals(fetchedSignals)
        setRecentAlerts(altRes.data ? altRes.data.slice(0, 3) : [])
        setAnalytics(anaRes.data || {})
        setAmbulances(ambRes.data || [])
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
      }
    }
    fetchData()

    // --- Frontend Simulation (Demo Mode) ---
    const demoInterval = setInterval(() => {
      // 1. Move Ambulances
      setAmbulances(prev => {
        if (!prev || prev.length === 0) {
          // Seed an ambulance if none exist
          return [{
            _id: 'amb-1',
            vehicleId: 'AMB-101',
            status: 'emergency',
            currentLocation: { lat: 11.0168, lng: 76.9558 },
            destination: { lat: 11.0250, lng: 76.9750 },
            eta: '4 min'
          }]
        }
        return prev.map(amb => {
          if (amb.status !== 'emergency') return amb;
          
          // Move 5% closer to destination every interval
          const latStep = (amb.destination.lat - amb.currentLocation.lat) * 0.05;
          const lngStep = (amb.destination.lng - amb.currentLocation.lng) * 0.05;
          
          const newLoc = {
            lat: amb.currentLocation.lat + latStep,
            lng: amb.currentLocation.lng + lngStep
          };

          // Update ETA based on distance
          const dist = Math.sqrt(Math.pow(amb.destination.lat - newLoc.lat, 2) + Math.pow(amb.destination.lng - newLoc.lng, 2));
          const eta = Math.ceil(dist * 1000) + ' min';

          return { ...amb, currentLocation: newLoc, eta: dist < 0.0005 ? 'Arrived' : eta };
        })
      })

      // 2. Sync Signals with Ambulance Proximity
      setSignals(prev => {
        if (!prev || prev.length === 0) return prev;
        
        // Find active ambulances
        const activeAmbs = ambulances.filter(a => a.status === 'emergency');
        
        return prev.map(sig => {
          let nearAmbulance = false;
          activeAmbs.forEach(amb => {
            const dist = Math.sqrt(Math.pow(sig.coordinates.lat - amb.currentLocation.lat) + Math.pow(sig.coordinates.lng - amb.currentLocation.lng));
            if (dist < 0.005) nearAmbulance = true;
          });

          if (nearAmbulance) return { ...sig, status: 'OVERRIDE', timer: 0 };
          
          // Standard cycle for others
          if (sig.status === 'OVERRIDE') return { ...sig, status: 'GREEN', timer: 30 };
          const nextStatus = sig.status === 'RED' ? 'GREEN' : 'RED';
          return { ...sig, status: nextStatus };
        })
      })

      // 3. Increment analytics count
      setAnalytics(prev => prev ? {
        ...prev,
        totalEmergencies: (parseInt(prev.totalEmergencies) || 0) + 1,
        activeAmbulances: 1
      } : { totalEmergencies: 1, activeAmbulances: 1 })

      // 4. Simulate dynamic recent alerts
      if (Math.random() > 0.7) {
        setRecentAlerts(prev => {
          const newAlert = {
            _id: Date.now().toString(),
            vehicleId: `AMB-${Math.floor(Math.random() * 900) + 100}`,
            status: Math.random() > 0.5 ? 'active' : 'resolved',
            createdAt: new Date().toISOString()
          };
          return [newAlert, ...prev].slice(0, 3);
        });
      }

      // 5. Animate Charts
      setResponseTimes(prev => {
        const newData = [...prev];
        const last = newData[newData.length - 1];
        newData[newData.length - 1] = {
          ...last,
          avg: Math.max(2.0, parseFloat(last.avg) + (Math.random() > 0.5 ? 0.1 : -0.1)).toFixed(1),
          best: Math.max(1.5, parseFloat(last.best) + (Math.random() > 0.5 ? 0.1 : -0.1)).toFixed(1),
        };
        return newData;
      });

      setCorridors(prev => {
        const newData = [...prev];
        const last = newData[newData.length - 1];
        if (Math.random() > 0.7) {
          newData[newData.length - 1] = { ...last, corridors: last.corridors + 1 };
        }
        return newData;
      });

    }, 2000)

    // Socket.IO Setup
    const socket = io('http://localhost:5000')
    
    socket.on('signalUpdate', (updatedSignal) => {
      setSignals(prev => prev.map(s => s._id === updatedSignal._id ? updatedSignal : s))
    })

    socket.on('newAlert', (alert) => {
      setRecentAlerts(prev => [alert, ...prev].slice(0, 3))
    })

    socket.on('ambulanceUpdate', (updatedAmb) => {
      setAmbulances(prev => prev.map(a => a._id === updatedAmb._id ? updatedAmb : a))
    })

    socket.on('analyticsUpdate', (updatedAna) => {
      setAnalytics(updatedAna)
    })

    return () => {
      clearInterval(t)
      clearInterval(demoInterval)
      socket.disconnect()
    }
  }, [])

  return (
    <div className="space-y-6">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-xl font-bold text-slate-100">
            Command <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Bengaluru Smart City · Real-time corridor management</p>
        </div>
        <div className="flex items-center gap-3">
          {ambulances.some(a => a.status === 'emergency') && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 bg-neon-red/10 border border-neon-red/30 px-3 py-1.5 rounded-full"
            >
              <div className="w-2 h-2 bg-neon-red rounded-full animate-ping" />
              <span className="text-[10px] font-bold text-neon-red uppercase tracking-wider">Emergency Mode Active</span>
            </motion.div>
          )}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAlert(true)}
            className="flex items-center gap-2 btn-neon-red px-3 py-2 rounded-xl text-xs font-semibold"
          >
            <AlertTriangle size={13} />
            Simulate Alert
          </motion.button>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Route}      label="Active Corridors"  value={analytics?.activeAmbulances || "0"}    color="blue"  trend="+2"  trendDir="up"   delay={0}    />
        <StatCard icon={Radio}      label="Signals Cleared"   value={analytics?.totalEmergencies || "0"}   color="green" trend="+5"  trendDir="up"   delay={0.05} />
        <StatCard icon={Ambulance}  label="Vehicles En Route" value={ambulances.filter(a => a.status === 'emergency').length || "0"}    color="amber" trend="+1"  trendDir="up"   delay={0.1}  />
        <StatCard icon={Timer}      label="Avg Response"      value={analytics?.avgResponseTime || "4.2"}  unit="min" color="red" trend="-0.8" trendDir="down" delay={0.15} />
      </div>

      {/* Map + Signals row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Map — takes 2/3 width */}
        <div className="xl:col-span-2">
          <MapPlaceholder ambulances={ambulances} signals={signals} />
        </div>

        {/* System health panel */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="glass rounded-2xl border border-white/5 p-5 flex flex-col gap-4"
        >
          <div className="flex items-center gap-2">
            <Cpu size={15} className="text-neon-blue" />
            <p className="text-sm font-semibold text-slate-200">System Health</p>
          </div>

          {[
            { label: 'Server Uptime',      value: 99.8,  color: '#00ff88' },
            { label: 'Signal Network',     value: 94.2,  color: '#00cfff' },
            { label: 'GPS Accuracy',       value: 97.5,  color: '#00ff88' },
            { label: 'Corridor Efficiency',value: 88.1,  color: '#ffb800' },
          ].map(item => (
            <div key={item.label}>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">{item.label}</span>
                <span className="font-mono font-bold" style={{ color: item.color }}>{item.value}%</span>
              </div>
              <div className="h-1.5 bg-dark-500 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${item.value}%` }}
                  transition={{ duration: 1.2, ease: 'easeOut', delay: 0.4 }}
                  className="h-full rounded-full"
                  style={{ background: item.color, boxShadow: `0 0 6px ${item.color}80` }}
                />
              </div>
            </div>
          ))}

          <div className="border-t border-white/5 pt-3 mt-auto">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck size={13} className="text-neon-green" />
              <p className="text-xs font-semibold text-slate-300">Recent Alerts</p>
            </div>
            <div className="space-y-2">
              {recentAlerts.map(a => (
                <div key={a._id || a.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${a.status === 'active' ? 'bg-neon-red animate-pulse' : 'bg-slate-600'}`} />
                    <span className="text-slate-400 font-mono">{a.vehicleId || a.vehicle}</span>
                  </div>
                  <span className="text-slate-600 text-[10px]">{new Date(a.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Signal status row */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Radio size={14} className="text-neon-blue" />
          <h2 className="text-sm font-semibold text-slate-300">Active Signal Grid</h2>
          <span className="text-[10px] text-slate-500 ml-auto">Showing 6 of 24 intersections</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {signals.slice(0, 6).map((sig, i) => (
            <SignalCard key={sig._id || sig.id} signal={sig} delay={i * 0.05} />
          ))}
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ResponseTimeChart data={responseTimes} />
        <CorridorBarChart data={corridors} />
      </div>

      {showAlert && <AlertModal onClose={() => setShowAlert(false)} />}
    </div>
  )
}
