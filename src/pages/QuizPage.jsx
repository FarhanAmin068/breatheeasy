import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveQuizResult } from '../utils/sessionStorage';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';

const QUESTIONS = [
  {
    id: 1,
    text: 'How often do you feel overwhelmed by your responsibilities?',
    options: ['Almost never', 'Sometimes', 'Often', 'Almost always', 'Constantly'],
  },
  {
    id: 2,
    text: 'How would you rate your sleep quality recently?',
    options: ['Excellent', 'Good', 'Fair', 'Poor', 'Very poor'],
  },
  {
    id: 3,
    text: 'How often do you experience physical symptoms of stress (headache, tight chest, etc.)?',
    options: ['Never', 'Rarely', 'Sometimes', 'Frequently', 'Daily'],
  },
  {
    id: 4,
    text: 'How well can you concentrate on tasks during the day?',
    options: ['Very well', 'Well', 'Moderately', 'Poorly', 'Very poorly'],
  },
  {
    id: 5,
    text: 'How irritable or anxious have you felt this week?',
    options: ['Not at all', 'A little', 'Moderately', 'Quite a bit', 'Extremely'],
  },
  {
    id: 6,
    text: 'How often do you take breaks to relax during the day?',
    options: ['Multiple times', 'Once a day', 'Occasionally', 'Rarely', 'Never'],
  },
  {
    id: 7,
    text: 'How would you describe your overall stress level right now?',
    options: ['Very calm', 'Calm', 'Neutral', 'Stressed', 'Very stressed'],
  },
];

const RECOMMENDATIONS = {
  low:    { mode: 'resonant', label: 'Resonant Breathing', emoji: '💚', msg: "You're doing well! Try Resonant Breathing to maintain your calm." },
  medium: { mode: 'calm',    label: 'Calm Breathing',     emoji: '🌊', msg: "Moderate stress detected. Calm Breathing will help you unwind." },
  high:   { mode: 'box',     label: 'Box Breathing',      emoji: '⬜', msg: "Elevated stress. Box Breathing is proven to reset your nervous system." },
  crisis: { mode: 'breathing478', label: '4-7-8 Breathing', emoji: '🌙', msg: "High stress detected. 4-7-8 Breathing will calm you quickly." },
};

export default function QuizPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0); // 0 = intro, 1-7 = questions, 8 = result
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  const handleAnswer = (qId, score) => {
    const newAnswers = { ...answers, [qId]: score };
    setAnswers(newAnswers);

    if (step < QUESTIONS.length) {
      setStep(step + 1);
    }

    if (step === QUESTIONS.length) {
      finalize(newAnswers);
    }
  };

  const finalize = (ans) => {
    const total = Object.values(ans).reduce((a, b) => a + b, 0);
    let rec;
    if (total <= 9)  rec = RECOMMENDATIONS.low;
    else if (total <= 20) rec = RECOMMENDATIONS.medium;
    else if (total <= 27) rec = RECOMMENDATIONS.high;
    else rec = RECOMMENDATIONS.crisis;
    const r = { score: total, maxScore: 28, recommendation: rec };
    setResult(r);
    setStep(8);
    saveQuizResult({ score: total, mode: rec.mode });
  };

  const progress = step === 0 ? 0 : (step / QUESTIONS.length) * 100;

  return (
    <div className="app-layout">
      <Navbar />
      <main className="quiz-main">
        {/* Intro */}
        {step === 0 && (
          <div className="quiz-card intro-card">
            <div className="quiz-emoji">📝</div>
            <h1>Stress Assessment Quiz</h1>
            <p>Answer 7 quick questions to assess your current stress level and get a personalized breathing exercise recommendation.</p>
            <div className="quiz-info-row">
              <span>⏱ ~2 minutes</span>
              <span>❓ 7 questions</span>
              <span>🎯 Personalized result</span>
            </div>
            <button className="btn-primary" onClick={() => setStep(1)}>Start Quiz</button>
          </div>
        )}

        {/* Questions */}
        {step >= 1 && step <= QUESTIONS.length && (
          <div className="quiz-card question-card">
            <div className="quiz-progress-bar">
              <div className="quiz-progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <div className="quiz-step-label">Question {step} of {QUESTIONS.length}</div>

            <h2 className="question-text">{QUESTIONS[step - 1].text}</h2>

            <div className="options-grid">
              {QUESTIONS[step - 1].options.map((opt, i) => (
                <button
                  key={i}
                  className="option-btn"
                  onClick={() => handleAnswer(QUESTIONS[step - 1].id, i)}
                >
                  <span className="option-num">{i + 1}</span>
                  <span>{opt}</span>
                </button>
              ))}
            </div>

            {step > 1 && (
              <button className="back-btn" onClick={() => setStep(step - 1)}>← Back</button>
            )}
          </div>
        )}

        {/* Result */}
        {step === 8 && result && (
          <div className="quiz-card result-card">
            <div className="result-emoji">{result.recommendation.emoji}</div>
            <h1>Your Results</h1>

            <div className="score-display">
              <div className="score-ring">
                <svg viewBox="0 0 120 120" width="120" height="120">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="12" />
                  <circle
                    cx="60" cy="60" r="50" fill="none"
                    stroke={result.score <= 7 ? '#43e97b' : result.score <= 14 ? '#fda085' : result.score <= 21 ? '#f093fb' : '#f5576c'}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${(result.score / 28) * 314} 314`}
                    transform="rotate(-90 60 60)"
                  />
                  <text x="60" y="65" textAnchor="middle" fill="white" fontSize="22" fontWeight="bold">{result.score}</text>
                </svg>
              </div>
              <div className="score-info">
                <div className="score-label">Stress Score</div>
                <div className="score-sub">{result.score} / 28</div>
              </div>
            </div>

            <div className="rec-box">
              <h3>Recommended: {result.recommendation.label}</h3>
              <p>{result.recommendation.msg}</p>
            </div>

            <div className="result-actions">
              <button
                className="btn-primary"
                onClick={() => navigate(`/action-plan?score=${result.score}`)}
              >
                See My Action Plan →
              </button>
              <button
                className="btn-secondary"
                onClick={() => navigate(`/breathing?mode=${result.recommendation.mode}`)}
              >
                Start {result.recommendation.label}
              </button>
              <button className="btn-secondary" onClick={() => { setStep(0); setAnswers({}); }}>
                Retake Quiz
              </button>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
