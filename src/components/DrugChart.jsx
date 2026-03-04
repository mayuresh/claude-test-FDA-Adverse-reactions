import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'
import { fetchTopDrugsForReaction } from '../services/fdaApi'

export default function DrugChart({ reaction, selected, onSelect }) {
  const [data, setData] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    setStatus('loading')
    setData([])
    fetchTopDrugsForReaction(reaction)
      .then((results) => { setData(results); setStatus('ok') })
      .catch(() => setStatus('error'))
  }, [reaction])

  return (
    <div className="panel">
      <div className="panel-header">Drugs causing {reaction}</div>
      <div className="panel-subtitle">Click on a bar to view gender distribution for reactions</div>
      {status === 'loading' && <div className="status">Loading…</div>}
      {status === 'error' && <div className="status error">Failed to load data</div>}
      {status === 'ok' && (
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 20, left: 10, bottom: 80 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="term"
                angle={-45}
                textAnchor="end"
                interval={0}
                tick={{ fontSize: 10 }}
              />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => v.toLocaleString()} />
              <Bar dataKey="count" cursor="pointer" onClick={(d) => onSelect(d.term)}>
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
