import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { getQuizQuestion, submitQuiz } from '../services/api'
import ChibiCompanion from '../components/ChibiCompanion'

function QuizPage() {
  const sessionId = useMemo(() => localStorage.getItem('session_id'), [])
  const navigate = useNavigate()
  const location = useLocation()

  // Get current round from location state or localStorage
  const [currentRound, setCurrentRound] = useState(() => {
    return parseInt(location.state?.round || localStorage.getItem('current_round') || '1')
  })
  const [testType] = useState('quiz') // Always quiz for this page

  const [question, setQuestion] = useState(null)
  const [selectedOption, setSelectedOption] = useState(null)
  const [answerChanges, setAnswerChanges] = useState(0)
  const [startedAt, setStartedAt] = useState(Date.now())
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const loadQuestion = async () => {
    try {
      setLoading(true)
      // Pass round and test_type to API
      const data = await getQuizQuestion(sessionId, currentRound, testType)
      setQuestion(data)
      setSelectedOption(null)
      setAnswerChanges(0)
      setStartedAt(Date.now())
      setError('')
      
      // Store round info
      localStorage.setItem('current_round', currentRound.toString())
      localStorage.setItem('current_test_type', testType)
    } catch (err) {
      console.error('Load question error:', err)
      const detail = err.response?.data?.detail || ''
      
      if (err.response?.status === 400) {
        // Session might be incompatible with new architecture
        if (detail.includes('complete') || detail.includes('not properly initialized')) {
          setError(
            'Session incompatible with current system. Please start a new session from home page.'
          )
        } else {
          setError(detail || 'Unable to load question')
        }
      } else if (err.response?.status === 404) {
        setError('Session not found. Please start a new session from home page.')
      } else {
        setError('Unable to load quiz question. Please try again.')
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
    loadQuestion()
  }, [currentRound])

  const onSubmit = async () => {
    if (selectedOption === null || !question) {
      setError('Select an option before submitting')
      return
    }

    try {
      const timeTaken = Date.now() - startedAt
      const payload = {
        session_id: sessionId,
        question_id: question.question_id,
        selected_option: selectedOption,
        time_taken_ms: timeTaken,
        answer_changes: answerChanges,
        round: currentRound,
        test_type: testType,
      }

      const result = await submitQuiz(payload)
      
      // Check if round is complete
      if (result.round_complete) {
        // Mark round 1 as complete
        localStorage.setItem(`round${currentRound}_completed`, 'true')
        
        // Check if all rounds are complete
        if (result.all_rounds_complete) {
          localStorage.setItem('all_rounds_completed', 'true')
          navigate('/dashboard')
          return
        }
        
        // Navigate to next round intro
        if (result.next_round === 2) {
          navigate('/intro/scenario', {
            state: {
              moduleTitle: '🎭 Scenario Arena',
              moduleDescription: 'Test your decision-making skills through real-world scenarios. Each situation challenges your strategic thinking, leadership, and problem-solving abilities.',
              metrics: [
                'Strategic thinking',
                'Decision-making quality',
                'Risk assessment',
                'Leadership potential'
              ],
              nextRoute: '/scenario'
            }
          })
          return
        } else if (result.next_round === 3) {
          navigate('/intro/cognitive', {
            state: {
              moduleTitle: '🧩 Cognitive Arena',
              moduleDescription: 'Challenge your brain with pattern recognition, memory tests, and attention tasks. Measure your cognitive flexibility and mental agility.',
              metrics: [
                'Pattern recognition',
                'Memory retention',
                'Focus & attention',
                'Cognitive flexibility'
              ],
              nextRoute: '/cognitive'
            }
          })
          return
        }
      }
      
      // Continue to next question in same round
      await loadQuestion()
    } catch (err) {
      console.error('Submit error:', err)
      setError(err.response?.data?.detail || 'Failed to submit answer. Please try again.')
    }
  }

  if (loading || !question) {
    return (
      <div className="min-h-screen bg-slate-200/70 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto"></div>
              <p className="mt-4 text-slate-700">Loading quiz...</p>
            </>
          ) : (
            <>
              <div className="text-6xl mb-4">⚠️</div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Cannot Load Quiz</h2>
              <p className="text-slate-600 mb-4">{error || 'Unable to load questions'}</p>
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
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-slate-500">
                Question {question.index}/{question.total}
              </p>
              <p className="text-xs text-blue-600 font-semibold mt-1">
                Round {currentRound} of 3 • Quiz Arena
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">{currentRound}</div>
              <div className="text-xs text-slate-500">of 3 Rounds</div>
            </div>
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-slate-900">{question.text}</h2>

          <div className="mt-5 space-y-3">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => {
                  if (selectedOption !== null && selectedOption !== index) {
                    setAnswerChanges((prev) => prev + 1)
                  }
                  setSelectedOption(index)
                }}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  selectedOption === index
                    ? 'border-slate-900 bg-slate-900 text-white'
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
              className="mt-6 rounded-lg bg-slate-900 px-6 py-3 text-sm text-white font-medium transition hover:bg-slate-800 active:scale-95"
            >
              Submit Answer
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

export default QuizPage
