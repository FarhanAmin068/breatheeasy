import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage    from './pages/LandingPage';
import LoginPage      from './pages/LoginPage';
import RegisterPage   from './pages/RegisterPage';
import DashboardPage  from './pages/DashboardPage';
import BreathingPage  from './pages/BreathingPage';
import EducationPage  from './pages/EducationPage';
import QuizPage       from './pages/QuizPage';
import HistoryPage    from './pages/HistoryPage';
import ActionPlanPage from './pages/ActionPlanPage';
import JournalPage    from './pages/JournalPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/"            element={<LandingPage />} />
        <Route path="/login"       element={<LoginPage />} />
        <Route path="/register"    element={<RegisterPage />} />
        <Route path="/dashboard"   element={<DashboardPage />} />
        <Route path="/breathing"   element={<BreathingPage />} />
        <Route path="/education"   element={<EducationPage />} />
        <Route path="/quiz"        element={<QuizPage />} />
        <Route path="/history"     element={<HistoryPage />} />
        <Route path="/action-plan" element={<ActionPlanPage />} />
        <Route path="/journal"     element={<JournalPage />} />
      </Routes>
    </Router>
  );
}

export default App;
