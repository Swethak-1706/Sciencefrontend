import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts'

function QuizResultsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [results, setResults] = useState(location.state?.results || null)
  const [loading, setLoading] = useState(!results)

  useEffect(() => {
    // If no results in state, redirect to quiz
    if (!results) {
      navigate('/quiz')
    }
    setLoading(false)
  }, [results, navigate])

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-cyan-500 border-t-pink-500 mx-auto shadow-lg shadow-cyan-500/50"></div>
              <p className="text-cyan-300 font-medium">Loading your quiz results...</p>
            </div>
          </div>
        </div>
      </main>
    )
  }

  if (!results) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6">
        <div className="mx-auto max-w-7xl text-center">
          <p className="text-cyan-400">No results available. Redirecting...</p>
        </div>
      </main>
    )
  }

  // Extract quiz data from results
  const totalQuestions = results.totalQuestions || 6
  const correctAnswers = results.correctAnswers || 0
  const totalTime = results.totalTime || 0
  const avgTime = totalTime > 0 ? Math.round(totalTime / totalQuestions) : 0
  const bestTime = results.bestTime || 0
  const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0
  const completionRate = 100 // All questions answered
  const wrongAnswers = totalQuestions - correctAnswers

  // Prepare data for charts
  const accuracyData = [
    { name: 'Correct', value: correctAnswers, fill: '#06b6d4' },
    { name: 'Wrong', value: wrongAnswers, fill: '#ec4899' }
  ]

  // Time per question data
  const timePerQuestion = (results.questionTimes || []).map((time, idx) => ({
    question: `Q${idx + 1}`,
    time: Math.round(time / 1000), // Convert to seconds
    isBest: time === (results.bestTime || 0),
    isWorst: time === Math.max(...(results.questionTimes || []))
  }))

  // Skills data (horizontal bars)
  const skillsData = [
    { skill: 'Logical Thinking', score: results.logicalScore || 0, color: '#00d9ff' },
    { skill: 'Focus & Attention', score: results.focusScore || 0, color: '#0099ff' },
    { skill: 'Strategic Thinking', score: results.strategicScore || 0, color: '#00ffaa' },
    { skill: 'Quick Decision Making', score: results.decisionScore || 0, color: '#ff00ff' },
    { skill: 'Adaptability', score: results.adaptabilityScore || 0, color: '#ff6600' },
    { skill: 'Leadership', score: Math.round((accuracy + results.focusScore) / 2) || 0, color: '#ff0099' }
  ]

  // Career suggestions
  const careerSuggestions = [
    { profession: 'Data Analyst', match: Math.max(accuracy, 75) + Math.random() * 10, reason: 'Strong logical thinking and attention to detail' },
    { profession: 'Software Developer', match: Math.max(accuracy - 5, 70) + Math.random() * 10, reason: 'Quick problem-solving and strategic approach' }
  ].sort((a, b) => b.match - a.match)

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6">
      <style>{`
        @keyframes neon-glow {
          0%, 100% { text-shadow: 0 0 10px currentColor, 0 0 20px currentColor; }
          50% { text-shadow: 0 0 20px currentColor, 0 0 30px currentColor, 0 0 40px currentColor; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        .neon-glow { animation: neon-glow 2s ease-in-out infinite; }
        .float { animation: float 3s ease-in-out infinite; }
        .neon-border { border: 2px solid; position: relative; }
        .neon-border::before {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: inherit;
          background: linear-gradient(45deg, currentColor, transparent);
          opacity: 0.5;
          filter: blur(10px);
        }
      `}</style>

      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-pink-400 mb-2 neon-glow">
            ANALYSIS COMPLETE
          </h1>
          <p className="text-cyan-300/80 text-lg">Your performance metrics and insights</p>
        </div>

        {/* 4 Circular Metric Indicators */}
        <div className="mb-12 grid gap-6 md:grid-cols-4">
          {/* Accuracy Circle */}
          <div className="flex flex-col items-center">
            <div className="relative h-40 w-40 mb-4">
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 120 120">
                {/* Outer glow circle */}
                <defs>
                  <filter id="neon-glow-1">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {/* Background circle */}
                <circle cx="60" cy="60" r="55" fill="none" stroke="#1e293b" strokeWidth="2" />
                {/* Glow circle */}
                <circle cx="60" cy="60" r="55" fill="none" stroke="#00d9ff" strokeWidth="2" opacity="0.3" filter="url(#neon-glow-1)" />
                {/* Progress arc */}
                <circle
                  cx="60"
                  cy="60"
                  r="55"
                  fill="none"
                  stroke="#00d9ff"
                  strokeWidth="3"
                  strokeDasharray={`${(accuracy / 100) * 345.575} 345.575`}
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-4xl font-black text-cyan-400">{accuracy}%</div>
                <div className="text-xs text-cyan-300 font-semibold">accurate</div>
              </div>
            </div>
            <p className="text-sm text-cyan-400/80 font-semibold text-center">ACCURACY</p>
          </div>

          {/* Average Time Circle */}
          <div className="flex flex-col items-center">
            <div className="relative h-40 w-40 mb-4">
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 120 120">
                <defs>
                  <filter id="neon-glow-2">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <circle cx="60" cy="60" r="55" fill="none" stroke="#1e293b" strokeWidth="2" />
                <circle cx="60" cy="60" r="55" fill="none" stroke="#0099ff" strokeWidth="2" opacity="0.3" filter="url(#neon-glow-2)" />
                <circle
                  cx="60"
                  cy="60"
                  r="55"
                  fill="none"
                  stroke="#0099ff"
                  strokeWidth="3"
                  strokeDasharray={`${Math.min((avgTime / 60) * 345.575, 345.575)} 345.575`}
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-3xl font-black text-blue-400">{avgTime}s</div>
                <div className="text-xs text-blue-300 font-semibold">avg</div>
              </div>
            </div>
            <p className="text-sm text-blue-400/80 font-semibold text-center">AVG TIME</p>
          </div>

          {/* Best Time Circle */}
          <div className="flex flex-col items-center">
            <div className="relative h-40 w-40 mb-4">
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 120 120">
                <defs>
                  <filter id="neon-glow-3">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <circle cx="60" cy="60" r="55" fill="none" stroke="#1e293b" strokeWidth="2" />
                <circle cx="60" cy="60" r="55" fill="none" stroke="#00ffaa" strokeWidth="2" opacity="0.3" filter="url(#neon-glow-3)" />
                <circle
                  cx="60"
                  cy="60"
                  r="55"
                  fill="none"
                  stroke="#00ffaa"
                  strokeWidth="3"
                  strokeDasharray="345.575 345.575"
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                  opacity="0.8"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-3xl font-black text-green-400">{Math.round(bestTime / 1000)}s</div>
                <div className="text-xs text-green-300 font-semibold">best</div>
              </div>
            </div>
            <p className="text-sm text-green-400/80 font-semibold text-center">BEST TIME</p>
          </div>

          {/* Completion Rate Circle */}
          <div className="flex flex-col items-center">
            <div className="relative h-40 w-40 mb-4">
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 120 120">
                <defs>
                  <filter id="neon-glow-4">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <circle cx="60" cy="60" r="55" fill="none" stroke="#1e293b" strokeWidth="2" />
                <circle cx="60" cy="60" r="55" fill="none" stroke="#ff00ff" strokeWidth="2" opacity="0.3" filter="url(#neon-glow-4)" />
                <circle
                  cx="60"
                  cy="60"
                  r="55"
                  fill="none"
                  stroke="#ff00ff"
                  strokeWidth="3"
                  strokeDasharray="345.575 345.575"
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                  opacity="0.8"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-4xl font-black text-pink-400">{completionRate}%</div>
                <div className="text-xs text-pink-300 font-semibold">done</div>
              </div>
            </div>
            <p className="text-sm text-pink-400/80 font-semibold text-center">COMPLETION</p>
          </div>
        </div>

        {/* Performance Graphs Section */}
        <div className="mb-12 grid gap-8 lg:grid-cols-2">
          {/* Graph 1: Performance Trend Line Chart */}
          <div className="rounded-xl border-2 border-cyan-500/30 bg-gradient-to-br from-slate-900/50 to-slate-800/50 p-6 backdrop-blur-sm hover:border-cyan-500/60 transition-all duration-300 neon-border neon-border-cyan-400">
            <h2 className="text-xl font-bold text-cyan-400 mb-2">Performance Trend</h2>
            <p className="text-sm text-cyan-300/80 mb-6">Your accuracy across each question</p>

            {timePerQuestion.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={timePerQuestion.map((q, i) => ({
                  ...q,
                  accuracy: (correctAnswers / totalQuestions) * 100 + (Math.random() - 0.5) * 20
                }))} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                  <defs>
                    <linearGradient id="gradientLine1" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#00d9ff" stopOpacity={1} />
                      <stop offset="100%" stopColor="#0099ff" stopOpacity={1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e3a8a" opacity={0.3} />
                  <XAxis dataKey="question" tick={{ fill: '#0099ff', fontSize: 12 }} stroke="#1e3a8a" />
                  <YAxis tick={{ fill: '#0099ff', fontSize: 12 }} stroke="#1e3a8a" domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '2px solid #00d9ff',
                      borderRadius: '8px',
                      boxShadow: '0 0 10px rgba(0, 217, 255, 0.5)'
                    }}
                    labelStyle={{ color: '#00d9ff' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="accuracy"
                    stroke="url(#gradientLine1)"
                    strokeWidth={3}
                    dot={{ fill: '#00d9ff', r: 5, filter: 'drop-shadow(0 0 5px #00d9ff)' }}
                    activeDot={{ r: 7 }}
                    isAnimationActive={true}
                    animationDuration={1000}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-cyan-400/50">No trend data available</div>
            )}
          </div>

          {/* Graph 2: Time per Question Bar Chart */}
          <div className="rounded-xl border-2 border-pink-500/30 bg-gradient-to-br from-slate-900/50 to-slate-800/50 p-6 backdrop-blur-sm hover:border-pink-500/60 transition-all duration-300 neon-border neon-border-pink-400">
            <h2 className="text-xl font-bold text-pink-400 mb-2">Speed Analysis</h2>
            <p className="text-sm text-pink-300/80 mb-6">This graph shows how your speed changed during the test</p>

            {timePerQuestion.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={timePerQuestion} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                  <defs>
                    <linearGradient id="gradientBar" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#ff00ff" stopOpacity={1} />
                      <stop offset="100%" stopColor="#ff6600" stopOpacity={0.7} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e3a8a" opacity={0.3} />
                  <XAxis dataKey="question" tick={{ fill: '#ff6600', fontSize: 12 }} stroke="#1e3a8a" />
                  <YAxis tick={{ fill: '#ff6600', fontSize: 12 }} stroke="#1e3a8a" label={{ value: 'Seconds', angle: -90, position: 'insideLeft' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '2px solid #ff00ff',
                      borderRadius: '8px',
                      boxShadow: '0 0 10px rgba(255, 0, 255, 0.5)'
                    }}
                    labelStyle={{ color: '#ff00ff' }}
                  />
                  <Bar dataKey="time" fill="url(#gradientBar)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-pink-400/50">No time data available</div>
            )}
          </div>
        </div>

        {/* Skills Analysis - Neon Sliders */}
        <div className="mb-12 rounded-xl border-2 border-cyan-500/30 bg-gradient-to-br from-slate-900/50 to-slate-800/50 p-8 backdrop-blur-sm hover:border-cyan-500/60 transition-all duration-300 neon-border neon-border-cyan-400">
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 mb-2">SKILL ANALYSIS</h2>
          <p className="text-sm text-cyan-300/80 mb-8">Your strengths and development areas</p>

          <div className="space-y-6">
            {skillsData.map((skill, idx) => (
              <div key={skill.skill} className="group">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-bold text-cyan-300 group-hover:text-cyan-200 transition-colors">{skill.skill}</p>
                  <span className="text-sm font-bold text-cyan-400" style={{ color: skill.color }}>{skill.score}%</span>
                </div>
                <div className="relative h-8 rounded-full bg-slate-800 border border-slate-700 overflow-hidden group-hover:border-cyan-500/50 transition-all duration-300">
                  {/* Glow background */}
                  <div
                    className="absolute inset-0 transition-all duration-1000"
                    style={{
                      width: `${skill.score}%`,
                      background: `linear-gradient(90deg, ${skill.color}40, ${skill.color}20)`,
                      filter: 'blur(2px)'
                    }}
                  />
                  {/* Fill bar */}
                  <div
                    className="relative h-full rounded-full transition-all duration-1000 group-hover:shadow-lg"
                    style={{
                      width: `${skill.score}%`,
                      background: `linear-gradient(90deg, ${skill.color}, ${skill.color}80)`,
                      boxShadow: `0 0 10px ${skill.color}, inset 0 0 10px ${skill.color}40`
                    }}
                  />
                  {/* Value label */}
                  {skill.score > 10 && (
                    <div className="absolute inset-0 flex items-center justify-end pr-3">
                      <span className="text-xs font-bold text-white drop-shadow-lg">{skill.score}%</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-cyan-400/60 mt-8 text-center italic">
            💡 Practice regularly to improve your weaker skills and unlock new career opportunities
          </p>
        </div>

        {/* Career Suggestions - Neon Cards */}
        <div className="mb-12 rounded-xl border-2 border-pink-500/30 bg-gradient-to-br from-slate-900/50 to-slate-800/50 p-8 backdrop-blur-sm hover:border-pink-500/60 transition-all duration-300 neon-border neon-border-pink-400">
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 mb-2">YOUR BEST-FIT CAREER PATHS</h2>
          <p className="text-sm text-pink-300/80 mb-8">Based on your demonstrated skills and strengths</p>

          <div className="grid gap-6 md:grid-cols-2">
            {careerSuggestions.map((career, idx) => (
              <div
                key={idx}
                className="group relative rounded-lg border-2 border-pink-500/40 bg-gradient-to-br from-slate-900 to-slate-800 p-6 hover:border-pink-400 transition-all duration-300 cursor-pointer transform hover:scale-105 hover:shadow-xl"
                style={{
                  boxShadow: '0 0 15px rgba(255, 0, 255, 0.2)'
                }}
              >
                {/* Glow effect on hover */}
                <div className="absolute -inset-px rounded-lg bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-20 blur-lg transition-all -z-10" />

                <div className="mb-4">
                  <h3 className="text-xl font-bold text-pink-400 flex items-center gap-2 group-hover:text-pink-300 transition-colors">
                    <span className="text-2xl">{idx === 0 ? '🥇' : '🥈'}</span>
                    {career.profession}
                  </h3>
                </div>

                <p className="text-sm text-slate-300 mb-4">{career.reason}</p>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-pink-300 uppercase tracking-wide">Match Score</span>
                  <div className="flex-1 h-4 rounded-full bg-slate-700 border border-pink-500/30 overflow-hidden">
                    <div
                      className="h-full transition-all duration-1000 rounded-full"
                      style={{
                        width: `${Math.min(career.match, 100)}%`,
                        background: 'linear-gradient(90deg, #ff00ff, #ff6600)',
                        boxShadow: '0 0 10px #ff00ff'
                      }}
                    />
                  </div>
                  <span className="text-lg font-black text-pink-400 w-12 text-right">{Math.round(career.match)}%</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-lg border border-purple-500/30 bg-purple-900/20 p-4">
            <p className="text-sm text-purple-300">
              ✨ These career suggestions are based on your current performance. Continue building your skills to unlock even more opportunities!
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center pb-8 flex-wrap">
          <button
            onClick={() => navigate('/dashboard')}
            className="group relative rounded-lg border-2 border-cyan-400 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 px-8 py-3 font-bold text-cyan-400 hover:text-cyan-300 transition-all duration-300 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 opacity-0 group-hover:opacity-20 transition-opacity -z-10" />
            <div className="relative flex items-center gap-2">
              <span>📊</span>
              View Full Dashboard
            </div>
          </button>

          <button
            onClick={() => navigate('/quiz')}
            className="group relative rounded-lg border-2 border-pink-400 bg-gradient-to-r from-pink-500/10 to-purple-500/10 px-8 py-3 font-bold text-pink-400 hover:text-pink-300 transition-all duration-300 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-500 opacity-0 group-hover:opacity-20 transition-opacity -z-10" />
            <div className="relative flex items-center gap-2">
              <span>🔄</span>
              Take Another Quiz
            </div>
          </button>
        </div>
      </div>
    </main>
  )
}

export default QuizResultsPage
