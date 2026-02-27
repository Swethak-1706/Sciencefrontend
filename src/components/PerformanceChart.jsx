import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

function PerformanceChart({ data }) {
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
          <XAxis dataKey="attempt" tick={{ fill: '#475569', fontSize: 11 }} />
          <YAxis yAxisId="left" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
          <YAxis yAxisId="right" orientation="right" tick={{ fill: '#475569', fontSize: 11 }} />
          <Tooltip />
          <Line yAxisId="left" type="monotone" dataKey="accuracy" stroke="#0f172a" strokeWidth={2.5} dot={false} />
          <Line yAxisId="right" type="monotone" dataKey="reaction_time" stroke="#64748b" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default PerformanceChart
