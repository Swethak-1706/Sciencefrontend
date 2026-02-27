import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getDashboard } from '../services/api'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

function DashboardPage() {
  const sessionId = useMemo(() => localStorage.getItem('session_id'), [])
  const location = useLocation()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        if (!sessionId) {
          return
        }
        const response = await getDashboard(sessionId)
        setData(response)
      } catch (err) {
        console.error('Dashboard error:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [sessionId])

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-cyan-500 border-t-pink-500 mx-auto shadow-lg shadow-cyan-500/50"></div>
          <p className="text-cyan-300 font-medium">Loading your dashboard...</p>
        </div>
      </main>
    )
  }

  if (!data) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6 flex items-center justify-center">
        <div className="text-center text-cyan-400">Unable to load dashboard data. Please refresh.</div>
      </main>
    )
  }

  const profileName = data.participant_name || localStorage.getItem('participant_name') || 'Participant'
  const quizSummary = data.quiz_summary || {}
  const skillScores = data.skill_scores || {}
  const careers = data.career_recommendations || []
  
  const accuracy = quizSummary.accuracy || 0
  const avgTime = (quizSummary.avg_time_ms || 0) / 1000
  const bestTime = (quizSummary.best_time_ms || 0) / 1000
  const completionRate = quizSummary.completion_rate || 0
  const questionTimes = quizSummary.question_times || []
  
  const skills = [
    { skill: 'Logical Thinking', score: skillScores.logical_thinking || 0, color: '#00d9ff' },
    { skill: 'Focus & Attention', score: skillScores.focus_attention || 0, color: '#0099ff' },
    { skill: 'Strategic Thinking', score: skillScores.strategic_thinking || 0, color: '#00ffaa' },
    { skill: 'Quick Decision Making', score: skillScores.decision_making || 0, color: '#ff00ff' },
    { skill: 'Adaptability', score: skillScores.adaptability || 0, color: '#ff6600' },
    { skill: 'Leadership', score: skillScores.leadership || 0, color: '#ff0099' }
  ]

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6">
      <style>{`
        @keyframes neon-glow {
          0%, 100% { text-shadow: 0 0 10px currentColor, 0 0 20px currentColor; }
          50% { text-shadow: 0 0 20px currentColor, 0 0 30px currentColor, 0 0 40px currentColor; }
        }
        .neon-glow { animation: neon-glow 2s ease-in-out infinite; }
      `}</style>

      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-pink-400 mb-2 neon-glow">
            ANALYSIS COMPLETE
          </h1>
          <p className="text-cyan-300/80 text-lg">Hi, {profileName}! Your performance metrics and insights</p>
        </div>

        {/* 4 Circular Metrics */}
        <div className="mb-12 grid gap-6 md:grid-cols-4">
          {/* Accuracy */}
          <div className="flex flex-col items-center">
            <div className="relative h-40 w-40 mb-4">
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 120 120">
                <defs>
                  <filter id="glow1">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <circle cx="60" cy="60" r="55" fill="none" stroke="#1e293b" strokeWidth="2" />
                <circle cx="60" cy="60" r="55" fill="none" stroke="#00d9ff" strokeWidth="2" opacity="0.3" filter="url(#glow1)" />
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
                <div className="text-4xl font-black text-cyan-400">{Math.round(accuracy)}%</div>
                <div className="text-xs text-cyan-300 font-semibold">accurate</div>
              </div>
            </div>
            <p className="text-sm text-cyan-400/80 font-semibold">ACCURACY</p>
          </div>

          {/* Avg Time */}
          <div className="flex flex-col items-center">
            <div className="relative h-40 w-40 mb-4">
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="55" fill="none" stroke="#1e293b" strokeWidth="2" />
                <circle cx="60" cy="60" r="55" fill="none" stroke="#0099ff" strokeWidth="2" opacity="0.3" />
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
                <div className="text-3xl font-black text-blue-400">{Math.round(avgTime)}s</div>
                <div className="text-xs text-blue-300 font-semibold">avg</div>
              </div>
            </div>
            <p className="text-sm text-blue-400/80 font-semibold">AVG TIME</p>
          </div>

          {/* Best Time */}
          <div className="flex flex-col items-center">
            <div className="relative h-40 w-40 mb-4">
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="55" fill="none" stroke="#1e293b" strokeWidth="2" />
                <circle cx="60" cy="60" r="55" fill="none" stroke="#00ffaa" strokeWidth="2" opacity="0.3" />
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
                <div className="text-3xl font-black text-green-400">{Math.round(bestTime)}s</div>
                <div className="text-xs text-green-300 font-semibold">best</div>
              </div>
            </div>
            <p className="text-sm text-green-400/80 font-semibold">BEST TIME</p>
          </div>

          {/* Completion */}
          <div className="flex flex-col items-center">
            <div className="relative h-40 w-40 mb-4">
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="55" fill="none" stroke="#1e293b" strokeWidth="2" />
                <circle cx="60" cy="60" r="55" fill="none" stroke="#ff00ff" strokeWidth="2" opacity="0.3" />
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
                <div className="text-4xl font-black text-pink-400">{Math.round(completionRate)}%</div>
                <div className="text-xs text-pink-300 font-semibold">done</div>
              </div>
            </div>
            <p className="text-sm text-pink-400/80 font-semibold">COMPLETION</p>
          </div>
        </div>

        {/* Performance Graphs */}
        <div className="mb-12 grid gap-8 lg:grid-cols-2">
          {/* Performance Trend */}
          <div className="rounded-xl border-2 border-cyan-500/30 bg-gradient-to-br from-slate-900/50 to-slate-800/50 p-6 backdrop-blur-sm hover:border-cyan-500/60 transition-all duration-300">
            <h2 className="text-xl font-bold text-cyan-400 mb-2">Performance Trend</h2>
            <p className="text-sm text-cyan-300/80 mb-6">Your accuracy pattern across questions</p>

            {questionTimes.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={questionTimes.map((q, i) => ({
                  question: q.question,
                  accuracy: q.correct ? 100 : 0,
                  time: q.time
                }))}>
                  <defs>
                    <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#00d9ff" stopOpacity={1} />
                      <stop offset="100%" stopColor="#0099ff" stopOpacity={1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e3a8a" opacity={0.3} />
                  <XAxis dataKey="question" tick={{ fill: '#0099ff', fontSize: 11 }} stroke="#1e3a8a" />
                  <YAxis tick={{ fill: '#0099ff', fontSize: 11 }} stroke="#1e3a8a" domain={[0, 100]} />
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
                    stroke="url(#lineGrad)"
                    strokeWidth={3}
                    dot={{ fill: '#00d9ff', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-cyan-400/50">No data available</div>
            )}
          </div>

          {/* Speed Analysis */}
          <div className="rounded-xl border-2 border-pink-500/30 bg-gradient-to-br from-slate-900/50 to-slate-800/50 p-6 backdrop-blur-sm hover:border-pink-500/60 transition-all duration-300">
            <h2 className="text-xl font-bold text-pink-400 mb-2">Speed Analysis</h2>
            <p className="text-sm text-pink-300/80 mb-6">Time per question throughout the test</p>

            {questionTimes.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={questionTimes}>
                  <defs>
                    <linearGradient id="barGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#ff00ff" stopOpacity={1} />
                      <stop offset="100%" stopColor="#ff6600" stopOpacity={0.7} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e3a8a" opacity={0.3} />
                  <XAxis dataKey="question" tick={{ fill: '#ff6600', fontSize: 11 }} stroke="#1e3a8a" />
                  <YAxis tick={{ fill: '#ff6600', fontSize: 11 }} stroke="#1e3a8a" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '2px solid #ff00ff',
                      borderRadius: '8px',
                      boxShadow: '0 0 10px rgba(255, 0, 255, 0.5)'
                    }}
                    labelStyle={{ color: '#ff00ff' }}
                  />
                  <Bar dataKey="time" fill="url(#barGrad)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-pink-400/50">No data available</div>
            )}
          </div>
        </div>

        {/* Skills Analysis */}
        <div className="mb-12 rounded-xl border-2 border-cyan-500/30 bg-gradient-to-br from-slate-900/50 to-slate-800/50 p-8 backdrop-blur-sm hover:border-cyan-500/60 transition-all duration-300">
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 mb-2">SKILL ANALYSIS</h2>
          <p className="text-sm text-cyan-300/80 mb-8">Your strengths and development areas</p>

          <div className="space-y-6">
            {skills.map((skill) => (
              <div key={skill.skill} className="group">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-bold text-cyan-300 group-hover:text-cyan-200 transition-colors">{skill.skill}</p>
                  <span className="text-sm font-bold" style={{ color: skill.color }}>{skill.score}%</span>
                </div>
                <div className="relative h-8 rounded-full bg-slate-800 border border-slate-700 overflow-hidden group-hover:border-cyan-500/50 transition-all duration-300">
                  <div
                    className="absolute inset-0 transition-all duration-1000"
                    style={{
                      width: `${skill.score}%`,
                      background: `linear-gradient(90deg, ${skill.color}40, ${skill.color}20)`,
                      filter: 'blur(2px)'
                    }}
                  />
                  <div
                    className="relative h-full rounded-full transition-all duration-1000"
                    style={{
                      width: `${skill.score}%`,
                      background: `linear-gradient(90deg, ${skill.color}, ${skill.color}80)`,
                      boxShadow: `0 0 10px ${skill.color}`
                    }}
                  />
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
            💡 Practice regularly to improve your weaker skills
          </p>
        </div>

        {/* Career Suggestions */}
        {careers.length > 0 && (
          <div className="mb-12 rounded-xl border-2 border-pink-500/30 bg-gradient-to-br from-slate-900/50 to-slate-800/50 p-8 backdrop-blur-sm hover:border-pink-500/60 transition-all duration-300">
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 mb-2">YOUR BEST-FIT CAREER PATHS</h2>
            <p className="text-sm text-pink-300/80 mb-8">Based on your demonstrated skills</p>

            <div className="grid gap-6 md:grid-cols-2">
              {careers.slice(0, 2).map((career, idx) => (
                <div
                  key={idx}
                  className="gruppe relative rounded-lg border-2 border-pink-500/40 bg-gradient-to-br from-slate-900 to-slate-800 p-6 hover:border-pink-400 transition-all duration-300 cursor-pointer transform hover:scale-105"
                  style={{ boxShadow: '0 0 15px rgba(255, 0, 255, 0.2)' }}
                >
                  <h3 className="text-xl font-bold text-pink-400 flex items-center gap-2 mb-3">
                    <span className="text-2xl">{idx === 0 ? '🥇' : '🥈'}</span>
                    {career.title || 'Career Path'}
                  </h3>
                  <p className="text-sm text-slate-300 mb-4">{career.reason || 'Based on your skills'}</p>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-pink-300 uppercase">Match</span>
                    <div className="flex-1 h-4 rounded-full bg-slate-700 border border-pink-500/30 overflow-hidden">
                      <div
                        className="h-full transition-all duration-1000 rounded-full"
                        style={{
                          width: `${Math.min(career.match || 0, 100)}%`,
                          background: 'linear-gradient(90deg, #ff00ff, #ff6600)',
                          boxShadow: '0 0 10px #ff00ff'
                        }}
                      />
                    </div>
                    <span className="text-lg font-black text-pink-400 w-12 text-right">{Math.round(career.match || 0)}%</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-lg border border-purple-500/30 bg-purple-900/20 p-4">
              <p className="text-sm text-purple-300">
                ✨ Continue building skills to unlock more opportunities!
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

export default DashboardPage
