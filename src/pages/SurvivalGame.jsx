import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ProgressBar from '../components/ProgressBar'
import CrisisAlert from '../components/CrisisAlert'
import FeedbackMessage from '../components/FeedbackMessage'
import GameInstruction from '../components/GameInstruction'
import GameOverScreen from '../components/GameOverScreen'
import VictoryScreen from '../components/VictoryScreen'
import { saveSurvivalResult } from '../services/api'

const TOTAL_DURATION = 120
const CRISES = ['traffic', 'heat', 'data', 'power']

const ACTIONS = [
  {
    key: 'reroute_traffic',
    label: 'Reroute Traffic',
    handles: 'traffic_overload',
    energyCost: 14,
    onSuccess: { stability: 12, trust: 8 },
    onFail: { stability: -5, trust: -6 }
  },
  {
    key: 'activate_cooling',
    label: 'Activate Cooling',
    handles: 'server_heat',
    energyCost: 12,
    onSuccess: { stability: 14, trust: 5 },
    onFail: { stability: -6, trust: -4 }
  },
  {
    key: 'enable_backup_ai',
    label: 'Enable Backup AI',
    handles: 'data_spike',
    energyCost: 16,
    onSuccess: { stability: 10, trust: 9 },
    onFail: { stability: -4, trust: -7 }
  },
  {
    key: 'optimize_power',
    label: 'Optimize Power',
    handles: 'power_failure',
    energyCost: 10,
    onSuccess: { stability: 11, trust: 6 },
    onFail: { stability: -5, trust: -5 }
  }
]

const clamp = (value) => Math.max(0, Math.min(100, value))
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

function SurvivalGame() {
  const navigate = useNavigate()
  const sessionId = useMemo(() => localStorage.getItem('session_id') || '', [])

  const [timeLeft, setTimeLeft] = useState(TOTAL_DURATION)
  const [stability, setStability] = useState(100)
  const [energy, setEnergy] = useState(100)
  const [trust, setTrust] = useState(100)
  const [activeCrisis, setActiveCrisis] = useState(null)
  const [correctActions, setCorrectActions] = useState(0)
  const [gameState, setGameState] = useState('playing')
  const [cooldowns, setCooldowns] = useState(() =>
    ACTIONS.reduce((acc, action) => ({ ...acc, [action.key]: 0 }), {})
  )
  const [result, setResult] = useState(null)
  const [saveStatus, setSaveStatus] = useState('idle')
  const [feedback, setFeedback] = useState(null)
  const [crisisAlertPulse, setCrisisAlertPulse] = useState(false)
  const [correctPulse, setCorrectPulse] = useState(false)

  const sampleRef = useRef({
    stabilityTotal: 0,
    trustTotal: 0,
    count: 0
  })
  const stabilityRef = useRef(100)
  const trustRef = useRef(100)

  useEffect(() => {
    stabilityRef.current = stability
  }, [stability])

  useEffect(() => {
    trustRef.current = trust
  }, [trust])

  useEffect(() => {
    if (gameState !== 'playing') return

    const tick = setInterval(() => {
      sampleRef.current.stabilityTotal += stabilityRef.current
      sampleRef.current.trustTotal += trustRef.current
      sampleRef.current.count += 1

      setTimeLeft((prev) => Math.max(prev - 1, 0))
      setStability((prev) => clamp(prev - 0.8))
      setEnergy((prev) => clamp(prev - 0.5))
      setTrust((prev) => clamp(prev - 0.4))
    }, 1000)

    return () => clearInterval(tick)
  }, [gameState])

  useEffect(() => {
    if (gameState !== 'playing') return

    const crisisTimer = setInterval(() => {
      const crisis = CRISES[randomBetween(0, CRISES.length - 1)]
      setActiveCrisis(crisis)

      if (crisis === 'traffic') {
        setTrust((prev) => clamp(prev - 5))
        return
      }

      if (crisis === 'heat') {
        setStability((prev) => clamp(prev - 7))
        return
      }

      if (crisis === 'data') {
        setStability((prev) => clamp(prev - 4))
        setTrust((prev) => clamp(prev - 3))
        return
      }

      if (crisis === 'power') {
        setEnergy((prev) => clamp(prev - 6))
      }
    }, 6000)

    return () => clearInterval(crisisTimer)
  }, [gameState])

  useEffect(() => {
    if (!activeCrisis || gameState !== 'playing') return

    setCrisisAlertPulse(true)
    const timer = setTimeout(() => setCrisisAlertPulse(false), 450)
    return () => clearTimeout(timer)
  }, [activeCrisis, gameState])

  useEffect(() => {
    if (gameState !== 'playing') return

    if (stability <= 0) {
      setGameState('gameover')
      return
    }

    if (timeLeft <= 0) {
      setGameState('victory')
    }
  }, [stability, timeLeft, gameState])

  useEffect(() => {
    if (gameState !== 'gameover' && gameState !== 'victory') return

    const sampleCount = Math.max(sampleRef.current.count, 1)
    const stabilityAvg = sampleRef.current.stabilityTotal / sampleCount
    const trustAvg = sampleRef.current.trustTotal / sampleCount
    const timeSurvived = gameState === 'victory' ? TOTAL_DURATION : TOTAL_DURATION - timeLeft
    const finalScore =
      stability * 0.4 +
      energy * 0.2 +
      trust * 0.2 +
      ((timeSurvived / TOTAL_DURATION) * 20)

    const finalPayload = {
      stability_avg: Number(stabilityAvg.toFixed(2)),
      trust_avg: Number(trustAvg.toFixed(2)),
      survival_time: Number(timeSurvived.toFixed(2)),
      final_score: Number(finalScore.toFixed(2)),
      session_id: sessionId
    }

    setResult(finalPayload)

    const save = async () => {
      try {
        const token =
          localStorage.getItem('token') ||
          localStorage.getItem('auth_token') ||
          localStorage.getItem('access_token') ||
          localStorage.getItem('jwt') ||
          ''

        if (!token) return

        setSaveStatus('saving')
        await saveSurvivalResult(finalPayload)
        setSaveStatus('saved')
      } catch (error) {
        const status = error?.response?.status

        if (status === 401) {
          setSaveStatus('idle')
          return
        }

        if (status === 500) {
          console.error('Failed to save survival result:', error)
          setSaveStatus('failed')
          return
        }

        setSaveStatus('idle')
      }
    }

    save()
  }, [gameState, timeLeft, correctActions, sessionId])

  const handleAction = (action) => {
    if (gameState !== 'playing') return

    let wasCorrectAction = false
    let resolvedCrisis = false

    if (action.key === 'activate_cooling') {
      if (activeCrisis === 'heat') {
        setStability((prev) => clamp(prev + 12))
        setEnergy((prev) => clamp(prev - 8))
        wasCorrectAction = true
        resolvedCrisis = true
      } else {
        setStability((prev) => clamp(prev - 5))
        setEnergy((prev) => clamp(prev - 5))
      }
    }

    if (action.key === 'reroute_traffic') {
      if (activeCrisis === 'traffic') {
        setTrust((prev) => clamp(prev + 10))
        setStability((prev) => clamp(prev + 4))
        setEnergy((prev) => clamp(prev - 6))
        wasCorrectAction = true
        resolvedCrisis = true
      } else {
        setTrust((prev) => clamp(prev - 5))
      }
    }

    if (action.key === 'enable_backup_ai') {
      if (stability < 50) {
        setStability((prev) => clamp(prev + 20))
        setEnergy((prev) => clamp(prev - 15))
        wasCorrectAction = true
      } else {
        setStability((prev) => clamp(prev + 8))
        setEnergy((prev) => clamp(prev - 12))
      }
    }

    if (action.key === 'optimize_power') {
      if (activeCrisis === 'power') {
        setEnergy((prev) => clamp(prev + 15))
        wasCorrectAction = true
        resolvedCrisis = true
      } else {
        setEnergy((prev) => clamp(prev + 5))
      }
    }

    if (wasCorrectAction) {
      if (resolvedCrisis) {
        setCorrectActions((prev) => prev + 1)
        setActiveCrisis(null)
      }
      setCorrectPulse(true)
      setFeedback({ type: 'success', message: '✔ Action Effective!' })
      setTimeout(() => setFeedback(null), 2000)
      setTimeout(() => setCorrectPulse(false), 400)
      return
    }

    setFeedback({ type: 'error', message: '✖ Action Had Negative Effect' })
    setTimeout(() => setFeedback(null), 2000)
  }

  const getRankTitle = (score) => {
    if (score >= 100) return 'AI Architect'
    if (score >= 85) return 'System Strategist'
    if (score >= 70) return 'City Operator'
    return 'AI Trainee'
  }

  const headerTitle = gameState === 'playing'
    ? 'AI Survival Simulator'
    : gameState === 'victory'
      ? 'Victory Achieved'
      : 'Game Over'

  return (
    <main className="min-h-screen bg-slate-200/70 p-6">
      <div className="mx-auto max-w-5xl rounded-3xl border border-white/70 bg-white/90 p-6 shadow-2xl backdrop-blur-sm lg:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-4xl font-black text-slate-900">{headerTitle}</h1>
          <p className="mt-2 text-slate-600">
            Manage your AI Smart City for 120 seconds by handling crises efficiently.
          </p>
        </div>

        {gameState === 'playing' && <GameInstruction />}

        {gameState === 'playing' && (
          <>
            <div className="mb-6 grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
              <div>
                <p className="text-sm font-semibold text-slate-600">Time Remaining</p>
                <p className="text-3xl font-black text-slate-900">{timeLeft}s</p>
              </div>
              <div className="md:text-right">
                <p className="text-sm font-semibold text-slate-600">Correct Actions</p>
                <p className={`text-3xl font-black ${correctPulse ? 'text-emerald-600' : 'text-slate-900'}`}>{correctActions}</p>
              </div>
            </div>

            <div className={crisisAlertPulse ? 'crisis-shake mb-2' : 'mb-2'}>
              <CrisisAlert
                eventType={{
                  traffic: 'traffic_overload',
                  heat: 'server_heat',
                  data: 'data_spike',
                  power: 'power_failure'
                }[activeCrisis]}
              />
            </div>

            <FeedbackMessage feedback={feedback} />

            <div className="mb-6 grid gap-4">
              <ProgressBar label="System Stability" value={stability} colorClass={stability < 30 ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'} />
              <ProgressBar label="Energy" value={energy} colorClass="bg-amber-500" />
              <ProgressBar label="Public Trust" value={trust} colorClass="bg-cyan-500" />
            </div>

            {energy < 20 && (
              <p className="mb-5 text-sm font-semibold text-amber-600">⚠ Low Energy Warning: Actions may be unavailable soon.</p>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              {ACTIONS.map((action) => {
                const isDisabled = cooldowns[action.key] > 0

                return (
                  <button
                    key={action.key}
                    onClick={() => handleAction(action)}
                    disabled={isDisabled}
                    className="rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-left text-white transition-all hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <p className="font-semibold">{action.label}</p>
                    <p className="text-xs text-slate-300">Energy Cost: {action.energyCost}</p>
                    {cooldowns[action.key] > 0 && (
                      <p className="text-xs text-amber-300">Cooldown: {cooldowns[action.key]}s</p>
                    )}
                  </button>
                )
              })}
            </div>
          </>
        )}

        {gameState !== 'playing' && result && (
          <>
            {gameState === 'gameover' ? (
              <GameOverScreen
                result={result}
                saveStatus={saveStatus}
                onDashboard={() => navigate('/dashboard')}
              />
            ) : (
              <VictoryScreen
                result={result}
                rankTitle={getRankTitle(result.final_score)}
                saveStatus={saveStatus}
                onPlayAgain={() => window.location.reload()}
                onDashboard={() => navigate('/dashboard')}
              />
            )}
          </>
        )}

        <style>{`
          @keyframes crisis-shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-2px); }
            50% { transform: translateX(2px); }
            75% { transform: translateX(-2px); }
          }
          .crisis-shake {
            animation: crisis-shake 0.35s ease-in-out;
          }
        `}</style>
      </div>
    </main>
  )
}

export default SurvivalGame
