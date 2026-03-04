import { useEffect, useState } from 'react'
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { fetchGenderDistribution } from '../services/fdaApi'

const COLORS = ['#4a90d9', '#e8a838', '#95a5a6']

export default function GenderChart({ reaction, drug }) {
  const [data, setData] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    setStatus('loading')
    setData([])
    fetchGenderDistribution(reaction, drug)
      .then((results) => { setData(results); setStatus(results.length ? 'ok' : 'empty') })
      .catch(() => setStatus('error'))
  }, [reaction, drug])

  return (
    <div className="panel">
      <div className="panel-header">Gender distribution for {reaction} caused by {drug}</div>
      <div className="panel-subtitle">&nbsp;</div>
      {status === 'loading' && <div className="status">Loading…</div>}
      {status === 'error' && <div className="status error">Failed to load data</div>}
      {status === 'empty' && <div className="status">No gender data available</div>}
      {status === 'ok' && (
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius="30%"
                outerRadius="55%"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
              >
                {data.map((entry, i) => (
                  <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => v.toLocaleString()} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
