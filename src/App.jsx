import { Navigate, Route, Routes } from 'react-router-dom'
import CognitivePage from './pages/CognitivePage'
import DashboardPage from './pages/DashboardPage'
import HomePage from './pages/HomePage'
import ModuleIntroPage from './pages/ModuleIntroPage'
import QuizPage from './pages/QuizPage'
import QuizResultsPage from './pages/QuizResultsPage'
import ScenarioPage from './pages/ScenarioPage'
import SurvivalGame from './pages/SurvivalGame'

function App() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/intro/:module" element={<ModuleIntroPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/quiz-results" element={<QuizResultsPage />} />
        <Route path="/scenario" element={<ScenarioPage />} />
        <Route path="/cognitive" element={<CognitivePage />} />
        <Route path="/arena/survival" element={<SurvivalGame />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App
