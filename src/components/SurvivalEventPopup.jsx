function SurvivalEventPopup({ eventType }) {
  if (!eventType) return null

  const eventDetails = {
    traffic_overload: {
      title: 'Traffic Overload',
      description: 'Road grids are saturated. Citizens are reporting delays.',
      icon: '🚦'
    },
    server_heat: {
      title: 'Server Heat Spike',
      description: 'Core AI compute nodes are overheating rapidly.',
      icon: '🔥'
    },
    data_spike: {
      title: 'Data Spike',
      description: 'Unusual data surge detected across the city network.',
      icon: '📈'
    },
    power_failure: {
      title: 'Power Failure',
      description: 'Energy subsystem instability in critical sectors.',
      icon: '⚡'
    }
  }

  const current = eventDetails[eventType]
  if (!current) return null

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="text-2xl leading-none">{current.icon}</span>
        <div>
          <p className="text-sm font-bold text-amber-900">Crisis Active: {current.title}</p>
          <p className="text-xs text-amber-700">{current.description}</p>
        </div>
      </div>
    </div>
  )
}

export default SurvivalEventPopup
