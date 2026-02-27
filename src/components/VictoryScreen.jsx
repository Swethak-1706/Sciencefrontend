function VictoryScreen({ result, rankTitle, onDashboard, onPlayAgain, saveStatus }) {
  if (!result) return null

  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 text-center">
      <h2 className="text-3xl font-black text-emerald-700">City Successfully Stabilized!</h2>
      <p className="mt-2 text-sm text-emerald-700">You survived all 120 seconds and protected city operations.</p>

      <div className="mx-auto mt-5 grid max-w-3xl gap-3 text-left sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Final Score</p>
          <p className="text-2xl font-black text-slate-900">{result.final_score}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Survival Time</p>
          <p className="text-2xl font-black text-slate-900">{result.survival_time}s</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Rank Title</p>
          <p className="text-xl font-black text-slate-900">{rankTitle}</p>
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-500">
        {saveStatus === 'saving' && 'Saving result...'}
        {saveStatus === 'saved' && 'Result saved to backend.'}
        {saveStatus === 'failed' && 'Could not save result (JWT may be missing or invalid).'}
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          onClick={onPlayAgain}
          className="rounded-xl bg-slate-900 px-6 py-2.5 font-semibold text-white hover:bg-slate-800"
        >
          Play Again
        </button>
        <button
          onClick={onDashboard}
          className="rounded-xl border border-slate-300 bg-white px-6 py-2.5 font-semibold text-slate-700 hover:bg-slate-100"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  )
}

export default VictoryScreen
