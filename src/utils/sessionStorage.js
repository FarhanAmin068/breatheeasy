const STORAGE_KEY = 'breatheeasy_sessions';
const USER_KEY = 'breatheeasy_user';
const QUIZ_KEY = 'breatheeasy_quiz';
const JOURNAL_KEY = 'breatheeasy_journal';
const STREAK_KEY = 'breatheeasy_streak';

export function saveSession(session) {
  const sessions = getSessions();
  sessions.unshift({
    id: Date.now(),
    date: new Date().toISOString(),
    ...session,
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 50)));
}

export function getSessions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export function clearSessions() {
  localStorage.removeItem(STORAGE_KEY);
}

export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function removeUser() {
  localStorage.removeItem(USER_KEY);
}

export function saveQuizResult(result) {
  const results = getQuizResults();
  results.unshift({ id: Date.now(), date: new Date().toISOString(), ...result });
  localStorage.setItem(QUIZ_KEY, JSON.stringify(results.slice(0, 20)));
}

export function getQuizResults() {
  try {
    return JSON.parse(localStorage.getItem(QUIZ_KEY)) || [];
  } catch {
    return [];
  }
}

export function getAverageStress() {
  const sessions = getSessions();
  if (!sessions.length) return 50;
  const sum = sessions.reduce((acc, s) => acc + (s.finalStress ?? 50), 0);
  return Math.round(sum / sessions.length);
}

// ===== MOOD JOURNAL =====
export function saveMoodEntry(entry) {
  const entries = getMoodEntries();
  const today = new Date().toDateString();
  const filtered = entries.filter(e => new Date(e.date).toDateString() !== today);
  filtered.unshift({ id: Date.now(), date: new Date().toISOString(), ...entry });
  localStorage.setItem(JOURNAL_KEY, JSON.stringify(filtered.slice(0, 60)));
}

export function getMoodEntries() {
  try { return JSON.parse(localStorage.getItem(JOURNAL_KEY)) || []; }
  catch { return []; }
}

export function getTodayMood() {
  const entries = getMoodEntries();
  const today = new Date().toDateString();
  return entries.find(e => new Date(e.date).toDateString() === today) || null;
}

// ===== STREAK =====
export function updateStreak() {
  const today = new Date().toDateString();
  let data = {};
  try { data = JSON.parse(localStorage.getItem(STREAK_KEY)) || {}; } catch {}
  if (data.lastDate === today) return data.streak || 1;
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const streak = data.lastDate === yesterday ? (data.streak || 0) + 1 : 1;
  localStorage.setItem(STREAK_KEY, JSON.stringify({ streak, lastDate: today }));
  return streak;
}

export function getStreak() {
  try {
    const data = JSON.parse(localStorage.getItem(STREAK_KEY)) || {};
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const today = new Date().toDateString();
    if (data.lastDate === today || data.lastDate === yesterday) return data.streak || 0;
    return 0;
  } catch { return 0; }
}
