const KEYS = {
  months: 'fin_months',
  goals: 'fin_goals',
  settings: 'fin_settings',
};

const DEFAULT_GOALS = [
  { id: 'casa',      name: 'Casa',              emoji: '🏠', target: 150000, saved: 0, color: '#60a5fa', pct: 35, active: true },
  { id: 'carro',     name: 'Carro',             emoji: '🚗', target: 60000,  saved: 0, color: '#34d399', pct: 25, active: true },
  { id: 'casamento', name: 'Casamento',         emoji: '💍', target: 40000,  saved: 0, color: '#f472b6', pct: 20, active: true },
  { id: 'reserva',   name: 'Reserva de emerg.', emoji: '🛡️', target: 30000,  saved: 0, color: '#fbbf24', pct: 15, active: true },
  { id: 'lazer',     name: 'Lazer / namorada',  emoji: '❤️', target: null,   saved: 0, color: '#a78bfa', pct: 5,  active: true },
];

const DEFAULT_SETTINGS = {
  tithe: 10,
  fixedCosts: 5000,
};

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

export const db = {
  getGoals: () => load(KEYS.goals, DEFAULT_GOALS),
  saveGoals: (g) => save(KEYS.goals, g),

  getMonths: () => load(KEYS.months, []),
  saveMonths: (m) => save(KEYS.months, m),

  getSettings: () => load(KEYS.settings, DEFAULT_SETTINGS),
  saveSettings: (s) => save(KEYS.settings, s),

  addMonth(entry) {
    const months = db.getMonths();
    const idx = months.findIndex(m => m.id === entry.id);
    if (idx >= 0) months[idx] = entry; else months.unshift(entry);
    months.sort((a, b) => b.ts - a.ts);
    save(KEYS.months, months);
  },

  deleteMonth(id) {
    const months = db.getMonths().filter(m => m.id !== id);
    save(KEYS.months, months);
  },

  reset() {
    localStorage.removeItem(KEYS.months);
    localStorage.removeItem(KEYS.goals);
    localStorage.removeItem(KEYS.settings);
  }
};
