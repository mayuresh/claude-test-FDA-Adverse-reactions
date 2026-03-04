/**
 * GenderChart.jsx — Level 3
 *
 * Displays a donut (hollow pie) chart showing the gender breakdown of adverse
 * event reports for a specific reaction + drug combination.
 *
 * Props:
 *   reaction  {string} — the selected reaction term (e.g. "NAUSEA")
 *   drug      {string} — the selected drug name    (e.g. "HUMIRA")
 *
 * Both props are passed directly to the FDA API as combined search filters.
 * The chart re-fetches whenever either prop changes.
 *
 * Data shape after transformation: [{ name: "Male", value: 9500 }, ...]
 * (The raw API returns numeric codes 0/1/2 which are mapped to labels.)
 *
 * Chart type: PieChart with innerRadius set to create a donut appearance.
 */
import { useEffect, useState } from 'react'
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { fetchGenderDistribution } from '../services/fdaApi'

// Slice colours: blue for Male, amber for Female, grey for Unknown
const COLORS = ['#4a90d9', '#e8a838', '#95a5a6']

export default function GenderChart({ reaction, drug }) {
  const [data, setData] = useState([])
  // status: 'loading' | 'ok' | 'empty' | 'error'
  const [status, setStatus] = useState('loading')

  // Re-fetch when either reaction or drug prop changes.
  // data is cleared immediately to avoid stale chart flashing during load.
  useEffect(() => {
    setStatus('loading')
    setData([])
    fetchGenderDistribution(reaction, drug)
      .then((results) => {
        setData(results)
        // Some reaction+drug combinations have no sex breakdown in the FDA data
        setStatus(results.length ? 'ok' : 'empty')
      })
      .catch(() => setStatus('error'))
  }, [reaction, drug])

  return (
    <div className="panel">
      <div className="panel-header">Gender distribution for {reaction} caused by {drug}</div>
      {/* Subtitle row kept for visual alignment with other panels */}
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
                dataKey="value"        // numeric value for each slice
                nameKey="name"         // label shown in tooltip and legend
                cx="50%"               // horizontal centre
                cy="45%"               // slightly above centre to leave room for legend
                innerRadius="30%"      // creates the donut hole
                outerRadius="55%"
                // Percentage label rendered outside each slice
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
              >
                {/* Assign a distinct colour to each gender slice */}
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
