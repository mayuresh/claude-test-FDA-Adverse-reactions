import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, LabelList,
} from 'recharts'
import { fetchTopReactions } from '../services/fdaApi'

export default function ReactionChart({ selected, onSelect }) {
  const [data, setData] = useState([])
  const [status, setStatus] = useState('loading')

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
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={data}
              margin={{ top: 8, right: 70, left: 10, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="term" width={145} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => v.toLocaleString()} />
              <Bar dataKey="count" cursor="pointer" onClick={(d) => onSelect(d.term)}>
                <LabelList
                  dataKey="count"
                  position="right"
                  style={{ fontSize: 10, fill: '#444' }}
                  formatter={(v) => v.toLocaleString()}
                />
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
