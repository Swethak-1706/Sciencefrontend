import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { startScenario, submitScenarioAnswer } from '../services/api'
import ChibiCompanion from '../components/ChibiCompanion'

function ScenarioPage() {
  const sessionId = useMemo(() => localStorage.getItem('session_id'), [])
  const navigate = useNavigate()

  const [question, setQuestion] = useState(null)
  const [selectedOption, setSelectedOption] = useState(null)
  const [startedAt, setStartedAt] = useState(Date.now())
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const loadQuestion = async () => {
    try {
      setLoading(true)
      const data = await startScenario(sessionId)
      setQuestion(data)
      setSelectedOption(null)
      setStartedAt(Date.now())
      setError('')
    } catch (err) {
      console.error('Load scenario error:', err)
      if (localStorage.getItem('round2_completed') === 'true') {
        navigate('/intro/cognitive', {
          state: {
            moduleTitle: '🧩 Cognitive Arena - Round 3',
            moduleDescription:
              'Final round! Test your cognitive abilities with pattern recognition, memory tasks, and attention challenges. Your mental agility and adaptability will be measured.',
            metrics: [
              'Focus and attention',
              'Memory recall',
              'Cognitive flexibility',
              'Speed vs accuracy balance',
              'Mental stability'
            ],
            nextRoute: '/cognitive',
            round: 3
          }
        })
      } else {
        setError(err.response?.data?.detail || 'Unable to load scenario question. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!sessionId) {
      navigate('/')
      return
    }
    
    // Check if Round 1 is complete
    const round1Complete = localStorage.getItem('round1_completed') === 'true'
    if (!round1Complete) {
      navigate('/quiz')
      return
    }
    
    loadQuestion()
  }, [])

  const onSubmit = async () => {
    if (selectedOption === null || !question) {
      setError('Select an option before submitting')
      return
    }

    const timeTaken = Date.now() - startedAt
    const payload = {
      session_id: sessionId,
      question_id: question.question_id,
      selected_option: selectedOption,
      time_taken_ms: timeTaken,
    }

    const result = await submitScenarioAnswer(payload)
    if (result.scenario_complete) {
      localStorage.setItem('round2_completed', 'true')
      navigate('/intro/cognitive', {
        state: {
          moduleTitle: '🧩 Cognitive Arena - Round 3',
          moduleDescription:
            'Final round! Test your cognitive abilities with pattern recognition, memory tasks, and attention challenges. Your mental agility and adaptability will be measured.',
          metrics: [
            'Focus and attention',
            'Memory recall',
            'Cognitive flexibility',
            'Speed vs accuracy balance',
            'Mental stability'
          ],
          nextRoute: '/cognitive'
        }
      })
      return
    }
    await loadQuestion()
  }

  if (loading || !question) {
    return (
      <div className="min-h-screen bg-slate-200/70 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto"></div>
              <p className="mt-4 text-slate-700">Loading scenario...</p>
            </>
          ) : (
            <>
              <div className="text-6xl mb-4">⚠️</div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Cannot Load Scenario</h2>
              <p className="text-slate-600 mb-4">{error || 'Unable to load scenario questions'}</p>
              <button
                onClick={() => navigate('/')}
                className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg transition"
              >
                Go to Home & Start Fresh
              </button>
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-slate-200/70 p-6">
      <div className="mx-auto max-w-5xl rounded-[2rem] border border-white/70 bg-slate-100/70 p-4 shadow-2xl backdrop-blur-sm lg:p-8">
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_220px] h-full">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-slate-500">
              Question {question.index}/{question.total}
            </p>
            <p className="text-xs text-blue-600 font-semibold">
              Round 2 of 3 • Scenario Arena
            </p>
          </div>
          <p className="text-xs text-slate-500 mb-3">{question.category}</p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-900">{question.text}</h2>

          <div className="mt-5 space-y-3">
            {question.options.map((option, index) => (
              <button
                key={option}
                onClick={() => setSelectedOption(index)}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  selectedOption === index
                    ? 'border-slate-500 bg-slate-100 text-slate-900 font-medium'
                    : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

          {selectedOption !== null && (
            <button
              onClick={onSubmit}
              className="mt-6 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white font-medium transition hover:bg-slate-800 active:scale-95"
            >
              Submit
            </button>
          )}
          </div>

          <div className="hidden xl:block h-full">
            <ChibiCompanion triggerKey={question?.question_id} />
          </div>
        </div>
      </div>
    </main>
  )
}

export default ScenarioPage
