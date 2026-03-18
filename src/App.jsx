import { useState } from 'react';
import { db } from './lib/db';
import Dashboard from './components/Dashboard';
import MonthEntry from './components/MonthEntry';
import Goals from './components/Goals';
import AIAdvisor from './components/AIAdvisor';
import Settings from './components/Settings';
import { LayoutDashboard, PlusCircle, Target, Bot, SlidersHorizontal } from 'lucide-react';

const NAV = [
  { id: 'dashboard', label: 'Dashboard',  Icon: LayoutDashboard },
  { id: 'entry',     label: 'Novo Mês',   Icon: PlusCircle },
  { id: 'goals',     label: 'Metas',      Icon: Target },
  { id: 'ai',        label: 'Consultor',  Icon: Bot },
  { id: 'settings',  label: 'Config',     Icon: SlidersHorizontal },
];

export default function App() {
  const [view, setView] = useState('dashboard');
  const [goals, setGoals] = useState(db.getGoals());
  const [months, setMonths] = useState(db.getMonths());
  const [settings, setSettings] = useState(db.getSettings());
  const [editMonth, setEditMonth] = useState(null);

  const refreshGoals  = () => setGoals(db.getGoals());
  const refreshMonths = () => setMonths(db.getMonths());
  const refreshSettings = () => setSettings(db.getSettings());

  function handleDeleteMonth(monthId) {
    const month = db.getMonths().find(m => m.id === monthId);
    if (!month) return;
    const updGoals = db.getGoals().map(g => {
      const dist = month.distribution?.find(d => d.id === g.id);
      return dist ? { ...g, saved: Math.max(0, g.saved - dist.amount) } : g;
    });
    db.saveGoals(updGoals);
    db.deleteMonth(monthId);
    refreshMonths();
    refreshGoals();
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#f0ede8', fontFamily: "'Sora', sans-serif", display: 'flex', flexDirection: 'column' }}>
      {/* TOP NAV */}
      <nav style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '0 1.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem', background: '#111', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.2rem', color: '#c8f04a', marginRight: '1.5rem', padding: '1rem 0', letterSpacing: '-0.01em' }}>
          fin<span style={{ color: '#fff' }}>.</span>
        </div>
        {NAV.map(({ id, label, Icon }) => (
          <button key={id} onClick={() => { if (id === 'entry') setEditMonth(null); setView(id); }} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '0.85rem 0.9rem', background: 'none', border: 'none',
            color: view === id ? '#c8f04a' : '#666', cursor: 'pointer',
            fontSize: '0.82rem', fontFamily: 'inherit', letterSpacing: '0.02em',
            borderBottom: view === id ? '2px solid #c8f04a' : '2px solid transparent',
            transition: 'color 0.2s', whiteSpace: 'nowrap',
          }}>
            <Icon size={15} />
            <span className="nav-label">{label}</span>
          </button>
        ))}
      </nav>

      {/* CONTENT */}
      <main style={{ flex: 1, maxWidth: 1100, width: '100%', margin: '0 auto', padding: '2rem 1.25rem' }}>
        {view === 'dashboard' && <Dashboard goals={goals} months={months} settings={settings} onGoTo={setView} onEditMonth={(m) => { setEditMonth(m); setView('entry'); }} onDeleteMonth={handleDeleteMonth} />}
        {view === 'entry'     && <MonthEntry key={editMonth?.id ?? 'new'} goals={goals} settings={settings} editMonth={editMonth} onSaved={() => { setEditMonth(null); refreshMonths(); refreshGoals(); setView('dashboard'); }} />}
        {view === 'goals'     && <Goals goals={goals} months={months} onChanged={refreshGoals} />}
        {view === 'ai'        && <AIAdvisor goals={goals} months={months} settings={settings} onApply={(g) => { db.saveGoals(g); refreshGoals(); }} />}
        {view === 'settings'  && <Settings settings={settings} onChanged={refreshSettings} />}
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,700;1,400&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0a; }
        input, textarea, select { font-family: 'Sora', sans-serif; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
        @media (max-width: 600px) { .nav-label { display: none; } }
      `}</style>
    </div>
  );
}
