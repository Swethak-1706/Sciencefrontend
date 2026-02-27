function GameOverScreen({ result, onDashboard, saveStatus }) {
  if (!result) return null

  return (
    <div className="rounded-2xl border border-red-200 bg-red-50/60 p-6 text-center">
      <h2 className="text-3xl font-black text-red-700">AI System Failed</h2>
      <p className="mt-2 text-sm text-red-600">System stability reached critical failure before full survival duration.</p>

      <div className="mx-auto mt-5 grid max-w-2xl gap-3 text-left sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Survival Time</p>
          <p className="text-2xl font-black text-slate-900">{result.survival_time}s</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Final Score</p>
          <p className="text-2xl font-black text-slate-900">{result.final_score}</p>
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-500">
        {saveStatus === 'saving' && 'Saving result...'}
        {saveStatus === 'saved' && 'Result saved to backend.'}
        {saveStatus === 'failed' && 'Could not save result (JWT may be missing or invalid).'}
      </p>

      <div className="mt-6">
        <button
          onClick={onDashboard}
          className="rounded-xl bg-slate-900 px-6 py-2.5 font-semibold text-white hover:bg-slate-800"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  )
}

export default GameOverScreen
