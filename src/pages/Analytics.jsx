import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, Activity, Clock } from 'lucide-react'
import {
  ResponseTimeChart,
  CorridorBarChart,
  SignalDonutChart,
} from '../components/AnalyticsChart'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts'
import api from '../api'

export default function Analytics() {
  const [data, setData] = useState(null)
  
  // Realtime mock states for charts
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
    { day: 'Mon', corridors: 12 },
    { day: 'Tue', corridors: 18 },
    { day: 'Wed', corridors: 9  },
    { day: 'Thu', corridors: 22 },
    { day: 'Fri', corridors: 15 },
    { day: 'Sat', corridors: 27 },
    { day: 'Sun', corridors: 14 },
  ]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get('/analytics')
        setData(data)
      } catch (err) {
        console.error('Error fetching analytics:', err)
      }
    }
    fetchAnalytics()

    // Demo real-time chart animation
    const interval = setInterval(() => {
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
    }, 3000);

    return () => clearInterval(interval);
  }, [])

  const monthlyData = [
    { month: 'Nov', incidents: 42, avgTime: 5.8 },
    { month: 'Dec', incidents: 38, avgTime: 5.4 },
    { month: 'Jan', incidents: 55, avgTime: 6.1 },
    { month: 'Feb', incidents: 49, avgTime: 5.2 },
    { month: 'Mar', incidents: 61, avgTime: 4.9 },
    { month: 'Apr', incidents: 57, avgTime: 4.5 },
    { month: 'May', incidents: 63, avgTime: 4.2 },
  ]

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass border border-white/10 rounded-xl px-3 py-2 text-xs">
          <p className="text-slate-400 mb-1">{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.color }} className="font-mono font-bold">
              {p.name}: {p.value}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const colorMap = { blue: 'text-neon-blue', green: 'text-neon-green', amber: 'text-neon-amber', red: 'text-neon-red' }
  const borderMap = { blue: 'border-neon-blue/30 bg-neon-blue/5', green: 'border-neon-green/30 bg-neon-green/5', amber: 'border-neon-amber/30 bg-neon-amber/5', red: 'border-neon-red/30 bg-neon-red/5' }
  const iconMap   = { blue: 'bg-neon-blue/15 text-neon-blue', green: 'bg-neon-green/15 text-neon-green', amber: 'bg-neon-amber/15 text-neon-amber', red: 'bg-neon-red/15 text-neon-red' }

  const kpiData = [
    { label: 'Total Corridors Activated', value: data?.totalEmergencies || '1,247', sub: 'All time', color: 'blue',  icon: Activity   },
    { label: 'Avg Response Time',          value: `${data?.avgResponseTime || '4.2'}m`,  sub: '↓ 18% vs last month', color: 'green', icon: Clock  },
    { label: 'Signal Override Success',    value: `${data?.successRate || '98.3'}%`, sub: '↑ 2.1% vs last month', color: 'green', icon: TrendingUp },
    { label: 'Incidents This Month',       value: data?.totalEmergencies || '63',    sub: '↑ 10.5% vs Apr',       color: 'amber', icon: BarChart3  },
  ]
  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-bold text-slate-100">
          System <span className="gradient-text">Analytics</span>
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">Performance metrics and operational intelligence</p>
      </motion.div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((k, i) => (
          <motion.div
            key={k.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            whileHover={{ y: -3 }}
            className={`glass rounded-2xl p-4 border ${borderMap[k.color]}`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${iconMap[k.color]}`}>
              <k.icon size={16} />
            </div>
            <p className={`text-2xl font-bold font-mono ${colorMap[k.color]}`}>{k.value}</p>
            <p className="text-xs text-slate-400 mt-0.5 leading-snug">{k.label}</p>
            <p className="text-[10px] text-slate-600 mt-1">{k.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Monthly trend line */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass rounded-2xl p-5 border border-white/5"
      >
        <p className="text-sm font-semibold text-slate-200 mb-0.5">Monthly Incident Trend</p>
        <p className="text-[11px] text-slate-500 mb-4">7-month history — incidents dispatched</p>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a2236" />
            <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={50} stroke="#ffffff10" strokeDasharray="4 4" />
            <Line
              type="monotone" dataKey="incidents" name="Incidents"
              stroke="#00cfff" strokeWidth={2.5} dot={{ fill: '#00cfff', r: 4, strokeWidth: 0 }}
              activeDot={{ r: 6, fill: '#00cfff', style: { filter: 'drop-shadow(0 0 6px #00cfff)' } }}
            />
            <Line
              type="monotone" dataKey="avgTime" name="Avg Time (min)"
              stroke="#ff2d55" strokeWidth={2} dot={{ fill: '#ff2d55', r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#ff2d55' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Bottom 3 charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ResponseTimeChart data={responseTimes} />
        <CorridorBarChart data={corridors} />
        <SignalDonutChart />
      </div>

      {/* Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="glass rounded-2xl p-5 border border-neon-blue/10"
      >
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={15} className="text-neon-blue" />
          <p className="text-sm font-semibold text-slate-200">AI Insights</p>
          <span className="text-[9px] bg-neon-blue/20 text-neon-blue border border-neon-blue/30 px-2 py-0.5 rounded-full font-bold ml-auto">
            BETA
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { icon: '📈', title: 'Peak Hours', body: 'Highest incidents occur 8–10 AM and 5–7 PM. Pre-configure corridors during these windows.' },
            { icon: '🚦', title: 'Bottleneck', body: 'Silk Board Junction shows 4× higher override frequency. Recommend dedicated emergency lane.' },
            { icon: '⚡', title: 'Efficiency', body: 'Response time improved 18% this month. Predictive routing algorithm performing optimally.' },
          ].map(ins => (
            <div key={ins.title} className="glass-light rounded-xl p-3 border border-white/5">
              <p className="text-lg mb-1">{ins.icon}</p>
              <p className="text-xs font-semibold text-slate-300 mb-1">{ins.title}</p>
              <p className="text-[11px] text-slate-500 leading-relaxed">{ins.body}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
