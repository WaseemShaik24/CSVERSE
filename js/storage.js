const STORAGE_KEY = 'csverse_state_v1';

const DEFAULT_STATE = {
  theme: 'dark',
  exploredConcepts: [],
  completedModules: [],
  bookmarks: [],
  quizHistory: [],
  solvedChallenges: [],
  recentActivity: [],
  totalSeconds: 0,
  streakDays: 1,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  onboardingSeen: false,
  simulationsRun: 0
};

class StorageService {
  constructor() {
    this.state = this.load();
    this.updateStreak();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore quota errors gracefully
    }
  }

  updateStreak() {
    const today = new Date().toISOString().slice(0, 10);
    const last = this.state.lastActiveDate;
    if (last !== today) {
      const diff = (new Date(today) - new Date(last)) / (1000 * 60 * 60 * 24);
      this.state.streakDays = diff === 1 ? this.state.streakDays + 1 : 1;
      this.state.lastActiveDate = today;
      this.save();
    }
  }

  setTheme(theme) {
    this.state.theme = theme;
    this.save();
  }

  getTheme() {
    return this.state.theme || 'dark';
  }

  recordConcept(id, label, route) {
    if (!id) return;
    if (!this.state.exploredConcepts.includes(id)) {
      this.state.exploredConcepts.push(id);
    }
    this.state.recentActivity = [
      { id, label, route, timestamp: Date.now() },
      ...this.state.recentActivity.filter(a => a.id !== id)
    ].slice(0, 15);
    this.save();
  }

  recordSimulation(label) {
    this.state.simulationsRun += 1;
    if (label) {
      this.state.recentActivity = [
        { id: `sim-${Date.now()}`, label: `Simulated: ${label}`, route: location.hash.slice(1) || '/home', timestamp: Date.now() },
        ...this.state.recentActivity
      ].slice(0, 15);
    }
    this.save();
  }

  markModuleCompleted(moduleId) {
    if (!this.state.completedModules.includes(moduleId)) {
      this.state.completedModules.push(moduleId);
      this.save();
    }
  }

  toggleBookmark(route, title) {
    const exists = this.state.bookmarks.some(b => b.route === route);
    if (exists) {
      this.state.bookmarks = this.state.bookmarks.filter(b => b.route !== route);
    } else {
      this.state.bookmarks.unshift({ route, title, savedAt: Date.now() });
    }
    this.save();
    return !exists;
  }

  isBookmarked(route) {
    return this.state.bookmarks.some(b => b.route === route);
  }

  recordQuiz(category, score, total) {
    this.state.quizHistory.unshift({
      category,
      score,
      total,
      pct: Math.round((score / Math.max(1, total)) * 100),
      timestamp: Date.now()
    });
    this.state.quizHistory = this.state.quizHistory.slice(0, 30);
    this.save();
  }

  markChallengeSolved(challengeId) {
    if (!this.state.solvedChallenges.includes(challengeId)) {
      this.state.solvedChallenges.push(challengeId);
      this.save();
    }
  }

  addSeconds(sec) {
    this.state.totalSeconds += sec;
    this.save();
  }

  setOnboardingSeen() {
    this.state.onboardingSeen = true;
    this.save();
  }

  resetAll() {
    this.state = structuredClone(DEFAULT_STATE);
    this.save();
  }
}

export const storage = new StorageService();
