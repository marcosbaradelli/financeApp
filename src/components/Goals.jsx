import { useState } from 'react';
import { db } from '../lib/db';
import { Plus, Trash2, Edit3, Check, X } from 'lucide-react';

const fmt = (n) => 'R$ ' + Math.round(n).toLocaleString('pt-BR');

const COLORS = ['#60a5fa','#34d399','#f472b6','#fbbf24','#a78bfa','#fb923c','#22d3ee','#f87171'];
const EMOJIS = ['🏠','🚗','💍','🛡️','❤️','✈️','📚','💻','🎓','🏖️','👶','💰','🎯','🏋️'];

const inp = {
  background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 10, color: '#f0ede8', padding: '0.6rem 0.9rem',
  fontSize: '0.88rem', outline: 'none', fontFamily: 'inherit',
};

function GoalCard({ goal, onEdit, onDelete, onToggle, onUpdateSaved }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(goal);
  const [savedEdit, setSavedEdit] = useState('');
  const [editingSaved, setEditingSaved] = useState(false);

  const p = goal.target ? Math.min(100, goal.saved / goal.target * 100) : null;

  function save() {
    onEdit({ ...draft });
    setEditing(false);
  }

  return (
    <div style={{ background: '#161616', border: `1px solid ${goal.active ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)'}`, borderRadius: 14, overflow: 'hidden', opacity: goal.active ? 1 : 0.5, transition: 'opacity 0.2s' }}>
      <div style={{ width: '100%', height: 3, background: goal.color }} />
      <div style={{ padding: '1.1rem 1.25rem' }}>
        {!editing ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '1.3rem' }}>{goal.emoji}</span>
                <span style={{ fontSize: '0.95rem', color: '#ddd', fontWeight: 500 }}>{goal.name}</span>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => setEditing(true)} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', padding: 4, borderRadius: 6, transition: 'color 0.2s' }}
                  onMouseEnter={e => e.target.style.color='#c8f04a'} onMouseLeave={e => e.target.style.color='#555'}>
                  <Edit3 size={14} />
                </button>
                <button onClick={() => onToggle(goal.id)} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', padding: 4, borderRadius: 6, fontSize: '0.7rem' }}>
                  {goal.active ? 'desativar' : 'ativar'}
                </button>
                <button onClick={() => onDelete(goal.id)} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', padding: 4, borderRadius: 6, transition: 'color 0.2s' }}
                  onMouseEnter={e => e.target.style.color='#ff5e5e'} onMouseLeave={e => e.target.style.color='#555'}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#555', marginBottom: 6 }}>
              <span>{goal.pct}% da sobra mensal</span>
              {goal.target && <span>Meta: {fmt(goal.target)}</span>}
            </div>

            {p !== null && (
              <>
                <div style={{ background: '#222', borderRadius: 99, height: 6, overflow: 'hidden', marginBottom: 8 }}>
                  <div style={{ height: '100%', width: `${p}%`, background: goal.color, borderRadius: 99, transition: 'width 0.6s ease' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
                  <span style={{ color: goal.color }}>{fmt(goal.saved)}</span>
                  <span style={{ color: '#444' }}>{p.toFixed(1)}%</span>
                </div>
              </>
            )}
            {p === null && <div style={{ fontSize: '0.78rem', color: goal.color }}>{fmt(goal.saved)} acumulado</div>}

            {/* MANUAL SAVED EDIT */}
            {!editingSaved ? (
              <button onClick={() => { setSavedEdit(goal.saved); setEditingSaved(true); }}
                style={{ marginTop: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, color: '#666', cursor: 'pointer', fontSize: '0.72rem', padding: '4px 10px', fontFamily: 'inherit' }}>
                editar valor salvo
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                <input type="number" value={savedEdit} onChange={e => setSavedEdit(e.target.value)}
                  style={{ ...inp, flex: 1, padding: '0.4rem 0.6rem', fontSize: '0.82rem' }} />
                <button onClick={() => { onUpdateSaved(goal.id, parseFloat(savedEdit) || 0); setEditingSaved(false); }}
                  style={{ background: '#c8f04a', border: 'none', borderRadius: 8, padding: '0 12px', cursor: 'pointer', color: '#0a0a0a' }}>
                  <Check size={14} />
                </button>
                <button onClick={() => setEditingSaved(false)}
                  style={{ background: '#222', border: 'none', borderRadius: 8, padding: '0 10px', cursor: 'pointer', color: '#666' }}>
                  <X size={14} />
                </button>
              </div>
            )}
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <select value={draft.emoji} onChange={e => setDraft(p => ({ ...p, emoji: e.target.value }))} style={{ ...inp, width: 60 }}>
                {EMOJIS.map(em => <option key={em}>{em}</option>)}
              </select>
              <input value={draft.name} onChange={e => setDraft(p => ({ ...p, name: e.target.value }))} style={{ ...inp, flex: 1 }} placeholder="Nome da meta" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
              <div>
                <div style={{ fontSize: '0.65rem', color: '#555', marginBottom: 3 }}>% da sobra</div>
                <input type="number" value={draft.pct} onChange={e => setDraft(p => ({ ...p, pct: +e.target.value }))} style={inp} />
              </div>
              <div>
                <div style={{ fontSize: '0.65rem', color: '#555', marginBottom: 3 }}>Meta (R$)</div>
                <input type="number" value={draft.target || ''} onChange={e => setDraft(p => ({ ...p, target: +e.target.value || null }))} style={inp} placeholder="Sem meta" />
              </div>
              <div>
                <div style={{ fontSize: '0.65rem', color: '#555', marginBottom: 3 }}>Cor</div>
                <select value={draft.color} onChange={e => setDraft(p => ({ ...p, color: e.target.value }))} style={inp}>
                  {COLORS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={save} style={{ flex: 1, background: '#c8f04a', border: 'none', borderRadius: 8, padding: '0.5rem', cursor: 'pointer', color: '#0a0a0a', fontWeight: 600, fontSize: '0.82rem', fontFamily: 'inherit' }}>Salvar</button>
              <button onClick={() => setEditing(false)} style={{ flex: 1, background: '#222', border: 'none', borderRadius: 8, padding: '0.5rem', cursor: 'pointer', color: '#888', fontFamily: 'inherit' }}>Cancelar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Goals({ goals, months, onChanged }) {
  const [adding, setAdding] = useState(false);
  const [newGoal, setNewGoal] = useState({ name: '', emoji: '🎯', target: '', pct: 5, color: '#60a5fa' });

  function handleEdit(updated) {
    const gs = db.getGoals().map(g => g.id === updated.id ? { ...g, ...updated } : g);
    db.saveGoals(gs); onChanged();
  }

  function handleDelete(id) {
    if (!confirm('Excluir esta meta?')) return;
    db.saveGoals(db.getGoals().filter(g => g.id !== id)); onChanged();
  }

  function handleToggle(id) {
    const gs = db.getGoals().map(g => g.id === id ? { ...g, active: !g.active } : g);
    db.saveGoals(gs); onChanged();
  }

  function handleUpdateSaved(id, val) {
    const gs = db.getGoals().map(g => g.id === id ? { ...g, saved: val } : g);
    db.saveGoals(gs); onChanged();
  }

  function handleAdd() {
    if (!newGoal.name) return;
    const gs = db.getGoals();
    gs.push({ id: `goal_${Date.now()}`, name: newGoal.name, emoji: newGoal.emoji, target: parseFloat(newGoal.target) || null, pct: parseFloat(newGoal.pct) || 5, color: newGoal.color, saved: 0, active: true });
    db.saveGoals(gs); onChanged();
    setAdding(false);
    setNewGoal({ name: '', emoji: '🎯', target: '', pct: 5, color: '#60a5fa' });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.6rem', fontWeight: 400 }}>Metas</h1>
        <button onClick={() => setAdding(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#c8f04a', color: '#0a0a0a', border: 'none', borderRadius: 10, padding: '0.6rem 1.1rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, fontFamily: 'inherit' }}>
          <Plus size={15} /> Nova meta
        </button>
      </div>

      {adding && (
        <div style={{ background: '#161616', border: '1px solid rgba(200,240,74,0.3)', borderRadius: 14, padding: '1.25rem 1.5rem' }}>
          <div style={{ fontSize: '0.7rem', color: '#c8f04a', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Nova meta</div>
          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <select value={newGoal.emoji} onChange={e => setNewGoal(p => ({ ...p, emoji: e.target.value }))}
                style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#f0ede8', padding: '0.6rem', fontSize: '1rem', outline: 'none' }}>
                {EMOJIS.map(em => <option key={em}>{em}</option>)}
              </select>
              <input value={newGoal.name} onChange={e => setNewGoal(p => ({ ...p, name: e.target.value }))}
                placeholder="Nome da meta" style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#f0ede8', padding: '0.6rem 0.9rem', fontSize: '0.88rem', outline: 'none', fontFamily: 'inherit', flex: 1 }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              {[
                { l: 'Valor da meta (R$)', k: 'target', t: 'number', ph: 'Sem meta' },
                { l: '% da sobra', k: 'pct', t: 'number' },
              ].map(f => (
                <div key={f.k}>
                  <div style={{ fontSize: '0.65rem', color: '#555', marginBottom: 3 }}>{f.l}</div>
                  <input type={f.t} placeholder={f.ph} value={newGoal[f.k]}
                    onChange={e => setNewGoal(p => ({ ...p, [f.k]: e.target.value }))}
                    style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#f0ede8', padding: '0.6rem 0.9rem', fontSize: '0.88rem', outline: 'none', fontFamily: 'inherit', width: '100%' }} />
                </div>
              ))}
              <div>
                <div style={{ fontSize: '0.65rem', color: '#555', marginBottom: 3 }}>Cor</div>
                <select value={newGoal.color} onChange={e => setNewGoal(p => ({ ...p, color: e.target.value }))}
                  style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#f0ede8', padding: '0.6rem 0.9rem', fontSize: '0.88rem', outline: 'none', fontFamily: 'inherit', width: '100%' }}>
                  {COLORS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handleAdd} style={{ flex: 1, background: '#c8f04a', border: 'none', borderRadius: 10, padding: '0.7rem', cursor: 'pointer', color: '#0a0a0a', fontWeight: 600, fontFamily: 'inherit' }}>Adicionar</button>
              <button onClick={() => setAdding(false)} style={{ flex: 1, background: '#222', border: 'none', borderRadius: 10, padding: '0.7rem', cursor: 'pointer', color: '#888', fontFamily: 'inherit' }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.75rem' }}>
        {goals.map(g => (
          <GoalCard key={g.id} goal={g} onEdit={handleEdit} onDelete={handleDelete} onToggle={handleToggle} onUpdateSaved={handleUpdateSaved} />
        ))}
      </div>
    </div>
  );
}
