import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  submitDistraction,
  submitMemory,
  submitPattern,
  submitSpeedAccuracy,
  getCognitivePools,
} from '../services/api'
import ChibiCompanion from '../components/ChibiCompanion'

function CognitivePage() {
  const sessionId = useMemo(() => localStorage.getItem('session_id'), [])
  const navigate = useNavigate()

  // Pool state
  const [pools, setPools] = useState({
    pattern_switching: null,
    memory_recall: null,
    distraction: null,
    speed_accuracy: null,
  })
  const [poolsLoading, setPoolsLoading] = useState(true)

  useEffect(() => {
    console.log('Pools state updated:', pools)
  }, [pools])

  // Pattern state
  const [patternStarted, setPatternStarted] = useState(false)
  const [patternIndex, setPatternIndex] = useState(0)
  const [patternStartedAt, setPatternStartedAt] = useState(0)
  const [patternItemShownAt, setPatternItemShownAt] = useState(0)
  const [patternSwitchAtMs, setPatternSwitchAtMs] = useState(null)
  const [patternResponses, setPatternResponses] = useState([])
  const [patternResult, setPatternResult] = useState(null)

  // Memory state
  const memoryTimerRef = useRef(null)
  const [memoryPhase, setMemoryPhase] = useState('idle')
  const [memoryRecallInput, setMemoryRecallInput] = useState('')
  const [memoryRecallStartedAt, setMemoryRecallStartedAt] = useState(0)
  const [memoryResult, setMemoryResult] = useState(null)

  // Distraction state
  const distractionTimerRef = useRef(null)
  const [distractionPhase, setDistractionPhase] = useState('idle')
  const [distractionIndex, setDistractionIndex] = useState(0)
  const [distractionShownAt, setDistractionShownAt] = useState(0)
  const [distractionClickedThisStimulus, setDistractionClickedThisStimulus] = useState(false)
  const [distractionCorrectClicks, setDistractionCorrectClicks] = useState(0)
  const [distractionIncorrectClicks, setDistractionIncorrectClicks] = useState(0)
  const [distractionDelays, setDistractionDelays] = useState([])
  const [distractionResult, setDistractionResult] = useState(null)

  // Speed state
  const [speedStarted, setSpeedStarted] = useState(false)
  const [speedIndex, setSpeedIndex] = useState(0)
  const [speedAnswer, setSpeedAnswer] = useState('')
  const [speedQuestionStartedAt, setSpeedQuestionStartedAt] = useState(0)
  const [speedCorrect, setSpeedCorrect] = useState(0)
  const [speedResponseTimes, setSpeedResponseTimes] = useState([])
  const [speedResult, setSpeedResult] = useState(null)

  // General state
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Load cognitive pools on mount
  useEffect(() => {
    if (!sessionId) {
      navigate('/')
      return
    }
    
    // Check if previous rounds are complete (new architecture)
    const round1Complete = localStorage.getItem('round1_completed') === 'true'
    const round2Complete = localStorage.getItem('round2_completed') === 'true'
    
    if (!round1Complete) {
      navigate('/quiz')
      return
    }
    if (!round2Complete) {
      navigate('/scenario')
      return
    }

    const loadPools = async () => {
      try {
        const data = await getCognitivePools(sessionId)
        console.log('Pools loaded:', data)
        
        if (!data.pools || Object.keys(data.pools).length === 0) {
          setError('Session incompatible with current system. Please start a new session from home.')
          setPoolsLoading(false)
          return
        }
        
        setPools(data.pools || {})
        if (!data.pools || !data.pools.pattern_switching) {
          console.warn('Pattern pool missing:', data)
          setError('Cognitive tests not properly initialized. Please start a new session.')
        }
      } catch (err) {
        console.error('Failed to load pools:', err)
        setError('Unable to load cognitive tests. Please start a new session from home.')
      } finally {
        setPoolsLoading(false)
      }
    }

    loadPools()
  }, [navigate, sessionId])

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (memoryTimerRef.current) {
        clearTimeout(memoryTimerRef.current)
      }
      if (distractionTimerRef.current) {
        clearTimeout(distractionTimerRef.current)
      }
    }
  }, [])

  // Pattern test helpers
  const patternPool = pools.pattern_switching
  const patternSequence = patternPool?.sequence || []
  const patternRuleChangeAt = patternPool?.ruleChangeAfter || 5
  const currentPatternItem = patternSequence[patternIndex]
  const currentPatternItemIndex = patternIndex + 1

  useEffect(() => {
    console.log('Pattern pool updated:', {
      patternPool,
      sequenceLength: patternSequence?.length,
      ruleChangeAt: patternRuleChangeAt,
    })
  }, [patternPool, patternSequence, patternRuleChangeAt])

  const getExpectedPatternRule = (itemValue, itemIndex) => {
    if (itemIndex <= patternRuleChangeAt) {
      return itemValue % 2 === 0 ? 'even' : 'odd'
    }
    return itemValue > 5 ? 'high' : 'low'
  }

  const startPatternTest = () => {
    if (patternSequence.length === 0) {
      setError('Pattern pool not loaded. Please refresh the page.')
      console.error('Pattern sequence empty. Pool:', patternPool)
      return
    }
    const now = Date.now()
    setPatternStarted(true)
    setPatternIndex(0)
    setPatternStartedAt(now)
    setPatternItemShownAt(now)
    setPatternSwitchAtMs(null)
    setPatternResponses([])
    setPatternResult(null)
    setError('')
  }

  const submitPatternResult = async (responses, switchAtMs) => {
    setSubmitting(true)
    setError('')
    try {
      const result = await submitPattern({
        session_id: sessionId,
        sequence_length: patternSequence.length,
        rule_switch_at: patternRuleChangeAt,
        switch_at_ms: switchAtMs,
        responses,
      })
      setPatternResult(result)
    } catch {
      setError('Unable to submit pattern test')
    } finally {
      setSubmitting(false)
    }
  }

  const onPatternChoice = async (selectedRule) => {
    if (!patternStarted) {
      return
    }

    const now = Date.now()
    const response = {
      item_index: currentPatternItemIndex,
      selected_rule: selectedRule,
      expected_rule: getExpectedPatternRule(currentPatternItem, currentPatternItemIndex),
      reaction_time_ms: now - patternItemShownAt,
      answered_at_ms: now - patternStartedAt,
    }

    const nextResponses = [...patternResponses, response]
    const effectiveSwitchAtMs =
      currentPatternItemIndex === patternRuleChangeAt + 1 && patternSwitchAtMs === null
        ? patternItemShownAt - patternStartedAt
        : patternSwitchAtMs

    if (currentPatternItemIndex >= patternSequence.length) {
      setPatternResponses(nextResponses)
      setPatternStarted(false)
      await submitPatternResult(nextResponses, effectiveSwitchAtMs ?? 0)
      return
    }

    const nextIndex = patternIndex + 1
    const nextShownAt = Date.now()
    if (nextIndex + 1 === patternRuleChangeAt + 1 && effectiveSwitchAtMs === null) {
      setPatternSwitchAtMs(nextShownAt - patternStartedAt)
    } else {
      setPatternSwitchAtMs(effectiveSwitchAtMs)
    }
    setPatternResponses(nextResponses)
    setPatternIndex(nextIndex)
    setPatternItemShownAt(nextShownAt)
  }

  // Memory test helpers
  const memoryPool = pools.memory_recall
  const memorySequence = memoryPool?.sequence || []

  const startMemoryTest = () => {
    if (memoryTimerRef.current) {
      clearTimeout(memoryTimerRef.current)
    }
    setMemoryPhase('show')
    setMemoryRecallInput('')
    setMemoryResult(null)
    setError('')
    const displayTime = memoryPool?.displayTime || 5000
    memoryTimerRef.current = setTimeout(() => {
      setMemoryPhase('recall')
      setMemoryRecallStartedAt(Date.now())
    }, displayTime)
  }

  const submitMemoryResult = async () => {
    if (memoryPhase !== 'recall') {
      return
    }

    const recalledSequence = memoryRecallInput
      .split(/[\s,]+/)
      .map((value) => value.trim())
      .filter(Boolean)

    setSubmitting(true)
    setError('')
    try {
      const result = await submitMemory({
        session_id: sessionId,
        original_sequence: memorySequence.map((item) => String(item)),
        recalled_sequence: recalledSequence,
        recall_time_ms: Date.now() - memoryRecallStartedAt,
      })
      setMemoryResult(result)
      setMemoryPhase('done')
    } catch (err) {
      console.error('Memory submission error:', err)
      setError('Unable to submit memory test')
    } finally {
      setSubmitting(false)
    }
  }

  // Distraction test helpers
  const distractionPool = pools.distraction
  const distractionItems = distractionPool?.items || []
  const distractionStimulusMs = 1200

  const scheduleNextDistractionStimulus = (nextIndex) => {
    if (distractionTimerRef.current) {
      clearTimeout(distractionTimerRef.current)
    }

    if (nextIndex >= distractionItems.length) {
      setDistractionPhase('done')
      return
    }

    setDistractionIndex(nextIndex)
    setDistractionShownAt(Date.now())
    setDistractionClickedThisStimulus(false)

    distractionTimerRef.current = setTimeout(() => {
      scheduleNextDistractionStimulus(nextIndex + 1)
    }, distractionStimulusMs)
  }

  const startDistractionTest = () => {
    setDistractionCorrectClicks(0)
    setDistractionIncorrectClicks(0)
    setDistractionDelays([])
    setDistractionResult(null)
    setError('')
    setDistractionPhase('running')
    scheduleNextDistractionStimulus(0)
  }

  const onDistractionClick = () => {
    if (distractionPhase !== 'running' || distractionClickedThisStimulus) {
      return
    }

    const delay = Date.now() - distractionShownAt
    const currentItem = distractionItems[distractionIndex]
    const isTarget = currentItem?.isTarget || false

    setDistractionClickedThisStimulus(true)
    setDistractionDelays((prev) => [...prev, delay])

    if (isTarget) {
      setDistractionCorrectClicks((prev) => prev + 1)
    } else {
      setDistractionIncorrectClicks((prev) => prev + 1)
    }
  }

  const submitDistractionResult = async () => {
    if (distractionPhase !== 'done') {
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const result = await submitDistraction({
        session_id: sessionId,
        correct_clicks: distractionCorrectClicks,
        incorrect_clicks: distractionIncorrectClicks,
        reaction_delays_ms: distractionDelays.length > 0 ? distractionDelays : [distractionStimulusMs],
      })
      setDistractionResult(result)
    } catch {
      setError('Unable to submit distraction test')
    } finally {
      setSubmitting(false)
    }
  }

  const startSpeedAccuracyTest = () => {
    setSpeedStarted(true)
    setSpeedIndex(0)
    setSpeedAnswer('')
    setSpeedCorrect(0)
    setSpeedResponseTimes([])
    setSpeedResult(null)
    setError('')
    setSpeedQuestionStartedAt(Date.now())
  }

  const speedPool = pools.speed_accuracy
  const speedProblems = speedPool?.problems || []

  const onSpeedSubmitAnswer = async () => {
    if (!speedStarted) {
      return
    }

    const problem = speedProblems[speedIndex]
    const numericAnswer = Number(speedAnswer)
    const isCorrect = Number.isFinite(numericAnswer) && numericAnswer === problem.answer
    const responseTime = Date.now() - speedQuestionStartedAt
    const nextCorrect = speedCorrect + (isCorrect ? 1 : 0)
    const nextTimes = [...speedResponseTimes, responseTime]

    if (speedIndex + 1 >= speedProblems.length) {
      const avgResponseTime = Math.round(nextTimes.reduce((acc, value) => acc + value, 0) / nextTimes.length)
      setSubmitting(true)
      setError('')
      try {
        const result = await submitSpeedAccuracy({
          session_id: sessionId,
          total_questions: speedProblems.length,
          correct_answers: nextCorrect,
          average_response_time: avgResponseTime,
        })
        setSpeedResult(result)
        setSpeedStarted(false)
      } catch {
        setError('Unable to submit speed and accuracy test')
      } finally {
        setSubmitting(false)
      }
      return
    }

    setSpeedCorrect(nextCorrect)
    setSpeedResponseTimes(nextTimes)
    setSpeedIndex((prev) => prev + 1)
    setSpeedAnswer('')
    setSpeedQuestionStartedAt(Date.now())
  }

  const canFinish = Boolean(patternResult && memoryResult && distractionResult && speedResult)
  const companionTrigger = [
    patternIndex,
    memoryPhase,
    distractionIndex,
    speedIndex,
    Boolean(patternResult),
    Boolean(memoryResult),
    Boolean(distractionResult),
    Boolean(speedResult),
  ].join('-')

  if (poolsLoading) {
    return (
      <main className="min-h-screen bg-slate-200/70 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto"></div>
          <p className="mt-4 text-slate-700">Loading cognitive tests...</p>
        </div>
      </main>
    )
  }

  if (error && (!pools.pattern_switching || Object.keys(pools).every(key => pools[key] === null))) {
    return (
      <main className="min-h-screen bg-slate-200/70 p-6 flex items-center justify-center">
        <div className="max-w-md text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Cannot Load Cognitive Tests</h2>
          <p className="text-slate-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg transition"
          >
            Go to Home & Start Fresh
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-200/70 p-6">
      <div className="mx-auto max-w-6xl rounded-[2rem] border border-white/70 bg-slate-100/70 p-4 shadow-2xl backdrop-blur-sm lg:p-8">
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_220px] h-full">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-900">Cognitive Task Assessment</h2>
        <p className="mt-2 text-slate-600">Complete four task-based tests. Scores are calculated from your behavior and response timing.</p>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <h3 className="text-lg font-semibold">1) Pattern Switching Test</h3>
          <p className="mt-1 text-sm text-slate-600">
            Items 1-{patternRuleChangeAt}: {patternPool?.rules[0]?.rule}. Items {patternRuleChangeAt + 1}-{patternSequence.length}: {patternPool?.rules[1]?.rule}.
          </p>
          {!patternStarted && !patternResult && (
            <button onClick={startPatternTest} className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800">
              Start Pattern Test
            </button>
          )}
          {patternStarted && (
            <div className="mt-4">
              <p className="text-sm text-slate-500">Item {currentPatternItemIndex}/{patternSequence.length}</p>
              <p className="mt-2 text-xl font-semibold">{currentPatternItem}</p>
              <div className="mt-3 flex gap-3">
                {currentPatternItemIndex <= patternRuleChangeAt ? (
                  <>
                    <button onClick={() => onPatternChoice('odd')} className="rounded-xl border border-slate-300 bg-white px-4 py-2 hover:bg-slate-100">Odd</button>
                    <button onClick={() => onPatternChoice('even')} className="rounded-xl border border-slate-300 bg-white px-4 py-2 hover:bg-slate-100">Even</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => onPatternChoice('high')} className="rounded-xl border border-slate-300 bg-white px-4 py-2 hover:bg-slate-100">High (&gt;5)</button>
                    <button onClick={() => onPatternChoice('low')} className="rounded-xl border border-slate-300 bg-white px-4 py-2 hover:bg-slate-100">Low (≤5)</button>
                  </>
                )}
              </div>
            </div>
          )}
          {patternResult && <p className="mt-3 text-sm text-emerald-700">{patternResult.summary}</p>}
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <h3 className="text-lg font-semibold">2) Memory Recall Test</h3>
          <p className="mt-1 text-sm text-slate-600">Memorize the sequence and then type your recalled sequence separated by spaces or commas.</p>
          {memoryPhase === 'idle' && !memoryResult && (
            <button onClick={startMemoryTest} className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800">
              Start Memory Test
            </button>
          )}
          {memoryPhase === 'show' && (
            <div className="mt-3 rounded-xl bg-white p-3 text-lg font-semibold tracking-widest">
              {memorySequence.join(' ')}
            </div>
          )}
          {memoryPhase === 'recall' && (
            <div className="mt-3 space-y-3">
              <input
                value={memoryRecallInput}
                onChange={(event) => setMemoryRecallInput(event.target.value)}
                placeholder="Example: entry entry entry..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
              />
              <button onClick={submitMemoryResult} className="rounded-xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800">
                Submit Memory Recall
              </button>
            </div>
          )}
          {memoryResult && <p className="mt-3 text-sm text-emerald-700">{memoryResult.summary}</p>}
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <h3 className="text-lg font-semibold">3) Distraction Test</h3>
          <p className="mt-1 text-sm text-slate-600">Click only when the stimulus says TARGET. Ignore DISTRACTOR items.</p>
          {distractionPhase === 'idle' && !distractionResult && (
            <button onClick={startDistractionTest} className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800">
              Start Distraction Test
            </button>
          )}
          {distractionPhase === 'running' && (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-slate-500">
                Stimulus {distractionIndex + 1}/{distractionItems.length}
              </p>
              <p className="text-xl font-semibold text-slate-900">
                {distractionItems[distractionIndex]?.text || 'WAIT'}
              </p>
              <button onClick={onDistractionClick} className="rounded-xl border border-slate-300 bg-white px-4 py-2 hover:bg-slate-100">
                Click
              </button>
            </div>
          )}
          {distractionPhase === 'done' && !distractionResult && (
            <button onClick={submitDistractionResult} className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800">
              Submit Distraction Result
            </button>
          )}
          {distractionResult && <p className="mt-3 text-sm text-emerald-700">{distractionResult.summary}</p>}
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <h3 className="text-lg font-semibold">4) Speed vs Accuracy Test</h3>
          <p className="mt-1 text-sm text-slate-600">Solve the math prompts quickly and accurately.</p>
          {!speedStarted && !speedResult && (
            <button onClick={startSpeedAccuracyTest} className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800" disabled={!speedPool}>
              Start Speed Test
            </button>
          )}
          {speedStarted && (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-slate-500">Question {speedIndex + 1}/{speedProblems.length}</p>
              <p className="text-xl font-semibold">{speedProblems[speedIndex]?.question || ''}</p>
              <input
                value={speedAnswer}
                onChange={(event) => setSpeedAnswer(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
                placeholder="Enter answer"
              />
              <button onClick={onSpeedSubmitAnswer} className="rounded-xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800">
                Submit Answer
              </button>
            </div>
          )}
          {speedResult && <p className="mt-3 text-sm text-emerald-700">{speedResult.summary}</p>}
        </section>

        {error && <p className="mt-5 text-sm text-red-600">{error}</p>}

        <button
          onClick={() => {
            localStorage.setItem('round3_completed', 'true')
            localStorage.setItem('all_rounds_completed', 'true')
            navigate('/dashboard')
          }}
          disabled={!canFinish || submitting}
          className="mt-6 rounded-xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {submitting ? 'Submitting...' : 'Finish Cognitive Tests & View Results'}
        </button>
          </div>

          <div className="hidden xl:block h-full">
            <ChibiCompanion triggerKey={companionTrigger} />
          </div>
        </div>
      </div>
    </main>
  )
}

export default CognitivePage
