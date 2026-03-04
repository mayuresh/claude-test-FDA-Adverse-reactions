/**
 * ReactionChart.jsx — Level 1
 *
 * Displays a horizontal bar chart of the top 10 adverse drug reactions
 * reported to the FDA across all drugs.
 *
 * Props:
 *   selected  {string|null} — the currently selected reaction term; its bar
 *                             is highlighted in orange to indicate active drill-down
 *   onSelect  {function}    — called with the reaction term string when a bar is clicked
 *
 * Data shape from API: [{ term: "NAUSEA", count: 215876 }, ...]
 *
 * Chart type: horizontal bar (Recharts BarChart with layout="vertical" puts
 * category labels on the Y-axis and values on the X-axis).
 */
import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, LabelList,
} from 'recharts'
import { fetchTopReactions } from '../services/fdaApi'

export default function ReactionChart({ selected, onSelect }) {
  const [data, setData] = useState([])
  // status: 'loading' | 'ok' | 'error'
  const [status, setStatus] = useState('loading')

  // Fetch once on mount — the top-10 reaction list doesn't depend on any prop
  useEffect(() => {
    setStatus('loading')
    fetchTopReactions()
      .then((results) => { setData(results); setStatus('ok') })
      .catch(() => setStatus('error'))
  }, [])

  return (
    <div className="panel">
      <div className="panel-header">Types of adverse reactions</div>
      <div className="panel-subtitle">Click on a bar to get breakdown of drugs causing the reaction</div>

      {status === 'loading' && <div className="status">Loading…</div>}
      {status === 'error' && <div className="status error">Failed to load data</div>}

      {status === 'ok' && (
        <div className="chart-wrap">
          {/* ResponsiveContainer stretches the chart to fill .chart-wrap */}
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"          // horizontal bars: categories on Y, values on X
              data={data}
              margin={{ top: 8, right: 70, left: 10, bottom: 8 }}  // right margin leaves room for LabelList
            >
              {/* Vertical grid lines only (horizontal ones would cut through the bars) */}
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />

              {/* X-axis shows numeric report counts */}
              <XAxis type="number" tick={{ fontSize: 11 }} />

              {/* Y-axis shows reaction names; width keeps long names from being clipped */}
              <YAxis type="category" dataKey="term" width={145} tick={{ fontSize: 11 }} />

              <Tooltip formatter={(v) => v.toLocaleString()} />

              <Bar dataKey="count" cursor="pointer" onClick={(d) => onSelect(d.term)}>
                {/* Inline count label to the right of each bar */}
                <LabelList
                  dataKey="count"
                  position="right"
                  style={{ fontSize: 10, fill: '#444' }}
                  formatter={(v) => v.toLocaleString()}
                />

                {/* Per-bar colour: orange for the selected reaction, blue otherwise */}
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
