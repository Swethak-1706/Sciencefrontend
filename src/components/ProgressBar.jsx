function ProgressBar({ label, value, colorClass = 'bg-blue-500', trackClass = 'bg-slate-200' }) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0))

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-700">{label}</span>
        <span className="text-sm font-bold text-slate-900">{Math.round(safeValue)}%</span>
      </div>
      <div className={`h-3 w-full rounded-full ${trackClass} overflow-hidden`}>
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  )
}

export default ProgressBar
