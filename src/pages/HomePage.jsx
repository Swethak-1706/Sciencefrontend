import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { startSession } from '../services/api'

function HomePage() {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const onStart = async (event) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('Please enter your name')
      return
    }

    try {
      setLoading(true)
      setError('')
      
      // CRITICAL: Clear all old session data to prevent conflicts with new architecture
      localStorage.clear()
      sessionStorage.clear()
      
      const response = await startSession(name.trim())
      localStorage.setItem('session_id', response.session_id)
      localStorage.setItem('participant_name', name.trim())
      localStorage.setItem('current_round', '1')
      localStorage.setItem('current_test_type', 'quiz')
      navigate('/intro/quiz', {
        state: {
          moduleTitle: '🧠 Quiz Arena - Round 1',
          moduleDescription:
            'Step into Round 1: Logical Reasoning. Test your ability to think clearly, analyze patterns, and solve problems. Each question adapts to your performance, challenging your accuracy, speed, and consistency.',
          metrics: [
            'Logical accuracy',
            'Reaction time',
            'Answer consistency',
            'Adaptive problem-solving'
          ],
          nextRoute: '/quiz',
          round: 1
        }
      })
    } catch (err) {
      console.error('Session start error:', err)
      setError('Unable to start session. Please refresh and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-200/70 p-6">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-7xl items-stretch overflow-hidden rounded-[2rem] border border-white/70 bg-slate-100/70 shadow-2xl backdrop-blur-sm">
        
        {/* Left Panel - Animated Mascot */}
        <div className="relative hidden w-1/2 items-center justify-center overflow-hidden bg-gradient-to-br from-purple-100/50 to-blue-100/50 p-12 lg:flex lg:flex-col">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-200/30 to-blue-200/30"></div>
          
          {/* Animated Mascot Container */}
          <div className="relative z-10 mb-8 animate-float">
            <div className="flex h-64 w-64 items-center justify-center rounded-full bg-gradient-to-br from-purple-200/40 to-blue-200/40 shadow-2xl backdrop-blur-xl">
              {/* Placeholder for Panda/Mascot */}
              <div className="flex h-48 w-48 items-center justify-center rounded-full bg-white/60">
                <span className="text-8xl">🐼</span>
              </div>
            </div>
          </div>
          
          {/* Tagline */}
          <div className="relative z-10 text-center">
            <h2 className="text-4xl font-bold text-slate-800">
              EXPLORE.<br />
              LEARN.<br />
              GROW.
            </h2>
            <p className="mt-4 text-lg text-slate-600">An arena where minds level up.</p>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="flex w-full items-center justify-center p-8 lg:w-1/2 lg:p-12">
          <div className="w-full max-w-md">
            <div className="mb-8 text-center">
              <h1 className="text-4xl font-bold text-slate-900">EduVerse AI Arena</h1>
              <p className="mt-2 text-slate-600">Start your adaptive intelligence evaluation</p>
            </div>

            <form className="space-y-6" onSubmit={onStart}>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
                />
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white shadow-lg transition-all hover:bg-slate-800 hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? 'Starting...' : 'Begin Arena'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </main>
  )
}

export default HomePage
