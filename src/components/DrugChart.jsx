/**
 * DrugChart.jsx — Level 2
 *
 * Displays a vertical bar chart of the top 10 drugs associated with a
 * specific adverse reaction selected in Level 1.
 *
 * Props:
 *   reaction  {string}      — the selected reaction term; used as the API filter
 *                             and re-triggers a fetch whenever it changes
 *   selected  {string|null} — the currently selected drug name; its bar is
 *                             highlighted in orange
 *   onSelect  {function}    — called with the drug name string when a bar is clicked
 *
 * Data shape from API: [{ term: "HUMIRA", count: 11234 }, ...]
 *
 * Chart type: vertical bar (default BarChart orientation) with angled X-axis
 * labels to prevent overlap of long drug names.
 */
import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'
import { fetchTopDrugsForReaction } from '../services/fdaApi'

export default function DrugChart({ reaction, selected, onSelect }) {
  const [data, setData] = useState([])
  // status: 'loading' | 'ok' | 'error'
  const [status, setStatus] = useState('loading')

  // Re-fetch whenever the selected reaction changes.
  // data is cleared immediately so stale bars don't flash while loading.
  useEffect(() => {
    setStatus('loading')
    setData([])
    fetchTopDrugsForReaction(reaction)
      .then((results) => { setData(results); setStatus('ok') })
      .catch(() => setStatus('error'))
  }, [reaction])  // reaction is the only dependency

  return (
    <div className="panel">
      <div className="panel-header">Drugs causing {reaction}</div>
      <div className="panel-subtitle">Click on a bar to view gender distribution for reactions</div>

      {status === 'loading' && <div className="status">Loading…</div>}
      {status === 'error' && <div className="status error">Failed to load data</div>}

      {status === 'ok' && (
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 20, left: 10, bottom: 80 }}  // bottom margin for angled labels
            >
              {/* Horizontal grid lines only (vertical would clutter between bars) */}
              <CartesianGrid strokeDasharray="3 3" vertical={false} />

              {/* Rotate labels -45° so long drug names don't overlap */}
              <XAxis
                dataKey="term"
                angle={-45}
                textAnchor="end"
                interval={0}          // force every label to render (no auto-skip)
                tick={{ fontSize: 10 }}
              />

              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => v.toLocaleString()} />

              <Bar dataKey="count" cursor="pointer" onClick={(d) => onSelect(d.term)}>
                {/* Per-bar colour: orange for the selected drug, blue otherwise */}
                {data.map((entry) => (
                  <Cell
                    key={entry.term}
                    fill={entry.term === selected ? '#e67e22' : '#4a90d9'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
