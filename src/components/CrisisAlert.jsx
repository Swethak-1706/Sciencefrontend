function CrisisAlert({ eventType }) {
  if (!eventType) return null

  const crisisMap = {
    traffic_overload: {
      title: 'Traffic Overload',
      message: 'Traffic levels are critically high!'
    },
    server_heat: {
      title: 'Server Heat',
      message: 'Core server temperature is rising rapidly!'
    },
    data_spike: {
      title: 'Data Spike',
      message: 'Unexpected data surge is stressing city systems!'
    },
    power_failure: {
      title: 'Power Failure',
      message: 'Energy grid instability detected in key sectors!'
    }
  }

  const crisis = crisisMap[eventType]
  if (!crisis) return null

  return (
    <>
      <div
        className="mb-5 rounded-2xl border-2 border-red-300 bg-red-50/90 px-5 py-4 text-center shadow-lg shadow-red-400/30 animate-pulse"
        style={{ animationDuration: '1.4s' }}
      >
        <p className="text-xl font-black uppercase tracking-wide text-red-700">🚨 Crisis: {crisis.title}</p>
        <p className="mt-1 text-sm font-semibold text-red-600">{crisis.message}</p>
      </div>

      <style>{`
        @keyframes crisis-shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-2px); }
          40% { transform: translateX(2px); }
          60% { transform: translateX(-2px); }
          80% { transform: translateX(2px); }
        }
        .crisis-shake {
          animation: crisis-shake 0.35s ease-in-out;
        }
      `}</style>
    </>
  )
}

export default CrisisAlert
