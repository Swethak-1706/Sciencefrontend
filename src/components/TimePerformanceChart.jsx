/**
 * TimePerformanceChart Component
 * Shows time taken per question with simple bar chart visualization
 * Highlights fastest and slowest attempts
 */
function TimePerformanceChart({ quizTrend = [] }) {
  if (!quizTrend || quizTrend.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
        No quiz data yet. Complete some quizzes to see your time performance.
      </div>
    )
  }

  const timeValues = quizTrend.map((a) => Number(a.reaction_time || 0)).filter((t) => t > 0)
  const maxTime = Math.max(...timeValues)
  const minTime = Math.min(...timeValues)
  const avgTime = Math.round(timeValues.reduce((a, b) => a + b, 0) / timeValues.length)

  return (
    <div className="flex flex-col">
      {/* Title and Caption */}
      <div className="mb-5">
        <h3 className="text-sm font-bold text-slate-900">Your Speed Per Question</h3>
        <p className="text-xs text-slate-500 mt-1">Time taken for each question (showing last 12)</p>
      </div>

      {/* Bar Chart Container */}
      <div className="mb-6 flex items-end gap-2 h-48 px-3 py-4 bg-gradient-to-t from-slate-50 to-transparent rounded-2xl border border-slate-200">
        {quizTrend.slice(-12).map((attempt, idx) => {
          const time = Number(attempt.reaction_time || 0)
          const height = maxTime > 0 ? (time / maxTime) * 100 : 20
          const isFastest = time === minTime
          const isSlowest = time === maxTime

          return (
            <div
              key={idx}
              className="flex-1 group relative flex flex-col items-center justify-end"
              title={`Q${idx + 1}: ${time}ms`}
            >
              {/* Bar */}
              <div
                className={`w-full rounded-t-lg transition-all duration-200 group-hover:shadow-lg group-hover:scale-y-125 origin-bottom cursor-pointer ${
                  isFastest
                    ? 'bg-green-500 hover:bg-green-600'
                    : isSlowest
                    ? 'bg-orange-500 hover:bg-orange-600'
                    : 'bg-blue-400 hover:bg-blue-500'
                }`}
                style={{ height: `${Math.max(height, 5)}%`, minHeight: '4px' }}
              />

              {/* Question Label */}
              <div className="text-xs font-semibold text-slate-600 mt-2 text-center">Q{idx + 1}</div>

              {/* Tooltip on hover */}
              <div className="absolute bottom-full mb-2 hidden group-hover:block bg-slate-900 text-white text-xs py-2 px-3 rounded whitespace-nowrap z-10 shadow-lg">
                <div className="font-semibold">{time}ms</div>
                <div className="text-slate-300 text-xs">
                  {isFastest ? '⚡ Fastest' : isSlowest ? '🐢 Slowest' : 'Average'}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex gap-4 text-xs mb-4 justify-center">
        <span className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="text-slate-600 font-medium">Fastest</span>
        </span>
        <span className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-orange-500"></div>
          <span className="text-slate-600 font-medium">Slowest</span>
        </span>
        <span className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-blue-400"></div>
          <span className="text-slate-600 font-medium">Average</span>
        </span>
      </div>

      {/* Stats Summary */}
      <div className="border-t border-slate-200 pt-4 grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="text-xs text-slate-600 font-medium mb-1">Average</p>
          <p className="text-lg font-bold text-blue-600">{avgTime}</p>
          <p className="text-xs text-slate-500">ms</p>
        </div>
        <div>
          <p className="text-xs text-slate-600 font-medium mb-1">Fastest</p>
          <p className="text-lg font-bold text-green-600">{minTime}</p>
          <p className="text-xs text-slate-500">ms</p>
        </div>
        <div>
          <p className="text-xs text-slate-600 font-medium mb-1">Slowest</p>
          <p className="text-lg font-bold text-orange-600">{maxTime}</p>
          <p className="text-xs text-slate-500">ms</p>
        </div>
      </div>

      {/* Helper Text */}
      <p className="text-xs text-slate-500 mt-4 italic text-center">
        Hover over bars to see exact time. Faster responses are shown in green, slower in orange.
      </p>
    </div>
  )
}

export default TimePerformanceChart
