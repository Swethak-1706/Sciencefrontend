/**
 * AccuracyProgressBar Component
 * Shows accuracy level with color-coded progress bar for better visual understanding
 */
function AccuracyProgressBar({ accuracy = 0 }) {
  const getColorClass = () => {
    if (accuracy >= 75) return 'bg-gradient-to-r from-green-400 to-emerald-500'
    if (accuracy >= 50) return 'bg-gradient-to-r from-blue-400 to-cyan-500'
    return 'bg-gradient-to-r from-yellow-400 to-orange-500'
  }

  const getLevelText = () => {
    if (accuracy >= 75) return 'High - Excellent Performance!'
    if (accuracy >= 50) return 'Medium - Good Performance'
    return 'Low - Keep Practicing'
  }

  return (
    <div className="flex flex-col">
      <div className="flex justify-between items-center mb-3">
        <span className="text-sm font-semibold text-slate-700">Your Accuracy Level</span>
        <span className="text-lg font-bold text-slate-900">{accuracy}%</span>
      </div>
      
      {/* Progress Bar */}
      <div className="w-full bg-slate-200/50 rounded-full h-3 overflow-hidden border border-slate-300 mb-2">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out ${getColorClass()}`}
          style={{ width: `${accuracy}%` }}
        />
      </div>

      {/* Level Indicator */}
      <p className="text-xs text-slate-600 font-medium">{getLevelText()}</p>

      {/* Helper Text */}
      <p className="text-xs text-slate-500 mt-2 italic">
        This shows how accurately you answered the questions across all attempts.
      </p>
    </div>
  )
}

export default AccuracyProgressBar
