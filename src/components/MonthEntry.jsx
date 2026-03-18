import { useState, useMemo } from 'react';
import { db } from '../lib/db';
import { Save, AlertTriangle } from 'lucide-react';

const fmt = (n) => 'R$ ' + Math.round(n).toLocaleString('pt-BR');

const MONTHS_PT = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

const inp = {
  background: '#1a1a1a',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 10,
  color: '#f0ede8',
  padding: '0.7rem 1rem',
  fontSize: '0.95rem',
  width: '100%',
  outline: 'none',
  fontFamily: 'inherit',
};

export default function MonthEntry({ goals, settings, onSaved, editMonth }) {
  const now = new Date();
  const initYear  = editMonth ? parseInt(editMonth.id.split('-')[0]) : now.getFullYear();
  const initMonth = editMonth ? parseInt(editMonth.id.split('-')[1]) - 1 : now.getMonth();

  const [income, setIncome] = useState(editMonth ? String(editMonth.income) : '');
  const [month, setMonth] = useState(initMonth);
  const [year, setYear] = useState(initYear);
  const [allocs, setAllocs] = useState(() => {
    const activeGoals = goals.filter(g => g.active);
    if (editMonth?.distribution) {
      return activeGoals.map(g => {
        const prev = editMonth.distribution.find(d => d.id === g.id);
        return prev ? { ...g, pct: prev.pct } : { ...g };
      });
    }
    return activeGoals.map(g => ({ ...g }));
  });
  const [manualSaved, setManualSaved] = useState({});
  const [saving, setSaving] = useState(false);

  const raw = parseFloat(income) || 0;
  const tithe = raw * (settings.tithe / 100);
  const afterTithe = raw - tithe;
  const surplus = Math.max(0, afterTithe - settings.fixedCosts);

  const totalPct = allocs.reduce((s, a) => s + a.pct, 0);
  const pctOk = Math.abs(totalPct - 100) < 0.1;

  const distribution = useMemo(() =>
    allocs.map(a => ({
      ...a,
      amount: manualSaved[a.id] !== undefined ? parseFloat(manualSaved[a.id]) || 0 : surplus * a.pct / 100,
    })), [allocs, surplus, manualSaved]);

  const totalSaved = distribution.reduce((s, d) => s + d.amount, 0);

  function updatePct(id, val) {
    setAllocs(prev => prev.map(a => a.id === id ? { ...a, pct: Math.max(0, Math.min(100, parseFloat(val) || 0)) } : a));
  }

  function handleSave() {
    if (!raw || raw <= 0) return;
    setSaving(true);
    const label = `${MONTHS_PT[month]} ${year}`;
    const id = `${year}-${String(month+1).padStart(2,'0')}`;

    // Check if this month already exists to avoid double-counting
    const existingMonth = db.getMonths().find(m => m.id === id);

    const entry = {
      id, label, ts: new Date(year, month, 1).getTime(),
      income: raw, tithe, fixedCosts: settings.fixedCosts,
      surplus, totalSaved, distribution: distribution.map(d => ({ id: d.id, name: d.name, emoji: d.emoji, pct: d.pct, amount: d.amount })),
    };
    db.addMonth(entry);

    // update goals saved amounts using delta to handle re-saves correctly
    const updGoals = db.getGoals().map(g => {
      const newDist = distribution.find(x => x.id === g.id);
      const oldDist = existingMonth?.distribution?.find(x => x.id === g.id);
      const delta = (newDist?.amount ?? 0) - (oldDist?.amount ?? 0);
      return delta !== 0 ? { ...g, saved: Math.max(0, g.saved + delta) } : g;
    });
    db.saveGoals(updGoals);

    setTimeout(() => { setSaving(false); onSaved(); }, 600);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 680 }}>
      <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.6rem', fontWeight: 400 }}>
        {editMonth ? `Editar: ${editMonth.label}` : 'Registrar mês'}
      </h1>

      {/* PERIOD */}
      <div style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '1.25rem 1.5rem' }}>
        <div style={{ fontSize: '0.7rem', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Período</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <select value={month} onChange={e => setMonth(+e.target.value)} style={inp}>
            {MONTHS_PT.map((m, i) => <option key={i} value={i}>{m}</option>)}
          </select>
          <select value={year} onChange={e => setYear(+e.target.value)} style={inp}>
            {[2023,2024,2025,2026,2027].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* INCOME */}
      <div style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '1.25rem 1.5rem' }}>
        <div style={{ fontSize: '0.7rem', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Renda bruta do mês</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '2px solid #c8f04a', paddingBottom: 8 }}>
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.8rem', color: '#c8f04a' }}>R$</span>
          <input type="number" value={income} onChange={e => setIncome(e.target.value)}
            placeholder="0" style={{ ...inp, border: 'none', background: 'none', padding: 0, fontSize: '2.5rem', fontFamily: "'Playfair Display', serif", letterSpacing: '-0.02em' }} />
        </div>

        {raw > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginTop: 16 }}>
            {[
              { l: `Dízimo (${settings.tithe}%)`, v: tithe, c: '#ff5e5e' },
              { l: 'Fixos', v: settings.fixedCosts, c: '#ff5e5e' },
              { l: 'Sobra p/ guardar', v: surplus, c: '#c8f04a' },
            ].map(x => (
              <div key={x.l} style={{ background: '#1a1a1a', borderRadius: 10, padding: '0.75rem' }}>
                <div style={{ fontSize: '0.65rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{x.l}</div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.1rem', color: x.c }}>{fmt(x.v)}</div>
              </div>
            ))}
          </div>
        )}

        {raw > 0 && afterTithe < settings.fixedCosts && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, color: '#ff9999', fontSize: '0.82rem', background: 'rgba(255,94,94,0.08)', borderRadius: 8, padding: '0.6rem 1rem' }}>
            <AlertTriangle size={14} /> Renda abaixo dos custos fixos. Mês difícil.
          </div>
        )}
      </div>

      {/* DISTRIBUTION */}
      {raw > 0 && surplus > 0 && (
        <div style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '1.25rem 1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ fontSize: '0.7rem', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Distribuição da sobra</div>
            <span style={{ fontSize: '0.75rem', color: pctOk ? '#c8f04a' : '#ff5e5e', background: pctOk ? 'rgba(200,240,74,0.1)' : 'rgba(255,94,94,0.1)', borderRadius: 99, padding: '2px 10px' }}>
              {totalPct.toFixed(0)}% {pctOk ? '✓' : '≠ 100%'}
            </span>
          </div>

          {distribution.map(d => (
            <div key={d.id} style={{ display: 'grid', gridTemplateColumns: '32px 1fr 80px 120px', alignItems: 'center', gap: '0.75rem', padding: '0.7rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <span style={{ fontSize: '1.1rem', textAlign: 'center' }}>{d.emoji}</span>
              <span style={{ fontSize: '0.88rem', color: '#ccc' }}>{d.name}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <input type="number" value={d.pct} onChange={e => updatePct(d.id, e.target.value)}
                  style={{ ...inp, padding: '0.4rem 0.5rem', fontSize: '0.85rem', textAlign: 'right', width: 52 }} />
                <span style={{ fontSize: '0.75rem', color: '#555' }}>%</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: '0.7rem', color: '#555' }}>R$</span>
                <input type="number"
                  value={manualSaved[d.id] !== undefined ? manualSaved[d.id] : Math.round(d.amount)}
                  onChange={e => setManualSaved(prev => ({ ...prev, [d.id]: e.target.value }))}
                  style={{ ...inp, padding: '0.4rem 0.6rem', fontSize: '0.85rem', textAlign: 'right' }} />
              </div>
            </div>
          ))}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.2rem', color: '#c8f04a' }}>
              Total: {fmt(totalSaved)}
            </div>
          </div>
        </div>
      )}

      {/* BAR PREVIEW */}
      {raw > 0 && (
        <div style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '1rem 1.5rem' }}>
          <div style={{ display: 'flex', height: 10, borderRadius: 99, overflow: 'hidden', gap: 1 }}>
            {[{ v: tithe, c: '#444' }, { v: settings.fixedCosts, c: '#ff5e5e' }, ...distribution.map(d => ({ v: d.amount, c: d.color }))].map((s, i) => (
              <div key={i} style={{ height: '100%', width: `${(s.v / raw * 100).toFixed(1)}%`, background: s.c }} />
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1rem', marginTop: 10 }}>
            {[{ l: 'Dízimo', c: '#444' }, { l: 'Fixos', c: '#ff5e5e' }, ...distribution.map(d => ({ l: d.name, c: d.color }))].map(x => (
              <span key={x.l} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: '#666' }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: x.c }} />
                {x.l}
              </span>
            ))}
          </div>
        </div>
      )}

      <button onClick={handleSave} disabled={!raw || raw <= 0 || saving}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: raw > 0 ? '#c8f04a' : '#2a2a2a', color: raw > 0 ? '#0a0a0a' : '#444', border: 'none', borderRadius: 12, padding: '1rem', cursor: raw > 0 ? 'pointer' : 'not-allowed', fontSize: '0.95rem', fontWeight: 600, fontFamily: 'inherit', transition: 'all 0.2s' }}>
        <Save size={16} />
        {saving ? 'Salvando...' : 'Salvar mês'}
      </button>
    </div>
  );
}
