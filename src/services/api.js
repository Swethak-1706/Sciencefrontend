import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000',
})

export const startSession = async (name) => {
  const { data } = await api.post('/session/start', { name }, { timeout: 12000 })
  return data
}

export const getQuizQuestion = async (sessionId, round = 1, testType = 'quiz') => {
  const { data } = await api.get('/quiz/question', { 
    params: { 
      session_id: sessionId, 
      round: round,
      test_type: testType
    } 
  })
  return data
}

export const submitQuiz = async (payload) => {
  // Ensure payload includes round and test_type
  const completePayload = {
    ...payload,
    round: payload.round || 1,
    test_type: payload.test_type || 'quiz'
  }
  const { data } = await api.post('/quiz/submit', completePayload)
  return data
}

export const startScenario = async (sessionId) => {
  const { data } = await api.get('/scenario/question', { params: { session_id: sessionId } })
  return data
}

export const submitScenarioAnswer = async (payload) => {
  const { data } = await api.post('/scenario/submit', payload)
  return data
}

export const getCognitivePools = async (sessionId) => {
  const { data } = await api.get('/cognitive/pools', { params: { session_id: sessionId } })
  return data
}

export const submitPattern = async (payload) => {
  const { data } = await api.post('/cognitive/pattern', payload)
  return data
}

export const submitDistraction = async (payload) => {
  const { data } = await api.post('/cognitive/distraction', payload)
  return data
}

export const submitMemory = async (payload) => {
  const { data } = await api.post('/cognitive/memory', payload)
  return data
}

export const submitSpeedAccuracy = async (payload) => {
  const { data } = await api.post('/cognitive/speed_accuracy', payload)
  return data
}

export const getDashboard = async (sessionId) => {
  const { data } = await api.get(`/dashboard/${sessionId}`)
  return data
}

export const saveSurvivalResult = async (payload) => {
  const token =
    localStorage.getItem('token') ||
    localStorage.getItem('auth_token') ||
    localStorage.getItem('access_token') ||
    localStorage.getItem('jwt') ||
    ''

  const headers = token ? { Authorization: `Bearer ${token}` } : {}
  const { data } = await api.post('/api/save-survival-result', payload, { headers })
  return data
}

export default api
