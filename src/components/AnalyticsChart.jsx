import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { motion } from 'framer-motion'

// ─── Shared Tooltip ────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass border border-white/10 rounded-xl px-3 py-2 text-xs">
        {label && <p className="text-slate-400 mb-1">{label}</p>}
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

// ─── Response Time Area Chart ───────────────────────────────────────
const responseData = [
  { day: 'Mon', avg: 5.2, best: 3.1 },
  { day: 'Tue', avg: 4.8, best: 2.9 },
  { day: 'Wed', avg: 6.1, best: 3.8 },
  { day: 'Thu', avg: 3.9, best: 2.4 },
  { day: 'Fri', avg: 4.5, best: 2.7 },
  { day: 'Sat', avg: 5.8, best: 3.5 },
  { day: 'Sun', avg: 4.2, best: 2.6 },
]

export function ResponseTimeChart({ data }) {
  return (
    <ChartCard title="Signal Response Time" subtitle="7-day average (minutes)">
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data || responseData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
          <defs>
            <linearGradient id="avgGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#00cfff" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#00cfff" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="bestGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#00ff88" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1a2236" />
          <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="avg"  name="Avg (min)" stroke="#00cfff" strokeWidth={2} fill="url(#avgGrad)"  />
          <Area type="monotone" dataKey="best" name="Best (min)" stroke="#00ff88" strokeWidth={2} fill="url(#bestGrad)" />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

// ─── Corridors Bar Chart ────────────────────────────────────────────
const corridorData = [
  { day: 'Mon', corridors: 12 },
  { day: 'Tue', corridors: 18 },
  { day: 'Wed', corridors: 9  },
  { day: 'Thu', corridors: 22 },
  { day: 'Fri', corridors: 15 },
  { day: 'Sat', corridors: 27 },
  { day: 'Sun', corridors: 14 },
]

export function CorridorBarChart({ data }) {
  const chartData = data || corridorData;
  return (
    <ChartCard title="Daily Corridors Activated" subtitle="Last 7 days">
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1a2236" />
          <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="corridors" name="Corridors" radius={[4, 4, 0, 0]} fill="#00ff88">
            {chartData.map((_, i) => (
              <Cell key={i} fill={i === chartData.length - 1 ? '#00cfff' : '#00ff88'}
                style={{ filter: 'drop-shadow(0 0 4px #00ff8860)' }} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

// ─── Signal Status Donut ────────────────────────────────────────────
const pieData = [
  { name: 'Clear',    value: 58, color: '#00ff88' },
  { name: 'Override', value: 24, color: '#00cfff' },
  { name: 'Blocked',  value: 11, color: '#ff2d55' },
  { name: 'Caution',  value: 7,  color: '#ffb800' },
]

export function SignalDonutChart({ data }) {
  const chartData = data || pieData;
  return (
    <ChartCard title="Signal Status Distribution" subtitle="All intersections — live">
      <div className="flex items-center gap-4">
        <ResponsiveContainer width={160} height={160}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={45}
              outerRadius={70}
              paddingAngle={3}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={entry.color}
                  style={{ filter: `drop-shadow(0 0 6px ${entry.color}80)` }}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex-1 space-y-2">
          {chartData.map(d => (
            <div key={d.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: d.color, boxShadow: `0 0 4px ${d.color}` }} />
                <span className="text-xs text-slate-400">{d.name}</span>
              </div>
              <span className="text-xs font-mono font-bold" style={{ color: d.color }}>{d.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  )
}

// ─── Wrapper Card ───────────────────────────────────────────────────
function ChartCard({ title, subtitle, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass rounded-2xl p-5 border border-white/5 h-full"
    >
      <p className="text-sm font-semibold text-slate-200 mb-0.5">{title}</p>
      <p className="text-[11px] text-slate-500 mb-4">{subtitle}</p>
      {children}
    </motion.div>
  )
}
