const styleMap = {
  'Risk Taker': 'bg-red-100 text-red-700 border-red-200',
  'Balanced Thinker': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Conservative: 'bg-amber-100 text-amber-700 border-amber-200',
}

function RiskIndicator({ riskPattern }) {
  const style = styleMap[riskPattern] || 'bg-slate-100 text-slate-700 border-slate-200'
  return <span className={`rounded-full border px-3 py-1 text-sm font-medium ${style}`}>{riskPattern}</span>
}

export default RiskIndicator
