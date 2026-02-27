import { useNavigate, useLocation } from 'react-router-dom'

function ModuleIntroPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { moduleTitle, moduleDescription, metrics, nextRoute, round } = location.state || {}

  const handleEnter = () => {
    if (nextRoute) {
      // Pass round info to next route if available
      if (round) {
        navigate(nextRoute, { state: { round } })
      } else {
        navigate(nextRoute)
      }
    }
  }

  // Fallback if no state data is provided
  if (!moduleTitle || !nextRoute) {
    return (
      <main className="min-h-screen bg-slate-200/70 p-6">
        <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-4xl items-center justify-center rounded-[2rem] border border-white/70 bg-slate-100/70 p-4 shadow-2xl backdrop-blur-sm lg:p-8">
          <div className="w-full max-w-3xl space-y-8 rounded-3xl bg-white p-8 text-center shadow-sm lg:p-12">
            <h1 className="text-3xl font-bold text-slate-900">Invalid Access</h1>
            <p className="text-slate-600">Please start from the home page.</p>
            <button
              onClick={() => navigate('/')}
              className="rounded-xl bg-slate-900 px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all hover:bg-slate-800"
            >
              Go to Home
            </button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-200/70 p-6">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-4xl items-center justify-center rounded-[2rem] border border-white/70 bg-slate-100/70 p-4 shadow-2xl backdrop-blur-sm lg:p-8">
        <div className="w-full max-w-3xl space-y-8 rounded-3xl bg-white p-8 shadow-sm lg:p-12">
          
          {/* Module Title */}
          <div className="text-center">
            <h1 className="text-5xl font-bold text-slate-900">{moduleTitle}</h1>
            <p className="mt-4 text-lg text-slate-600">{moduleDescription}</p>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent"></div>

          {/* What will be evaluated section */}
          {metrics && metrics.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold text-slate-800">What will be evaluated?</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {metrics.map((metric, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                      {index + 1}
                    </div>
                    <p className="text-slate-700">{metric}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Enter button */}
          <div className="flex justify-center pt-4">
            <button
              onClick={handleEnter}
              className="rounded-xl bg-slate-900 px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all hover:bg-slate-800 hover:shadow-xl"
            >
              Let's Begin
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

export default ModuleIntroPage
