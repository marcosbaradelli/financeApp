import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Minus, ArrowRight, Edit3, Trash2 } from 'lucide-react';

const fmt = (n) => 'R$ ' + Math.round(n).toLocaleString('pt-BR');
const pct = (a, b) => b === 0 ? 0 : ((a - b) / b * 100).toFixed(1);

const card = {
  background: '#161616',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: 14,
  padding: '1.25rem 1.5rem',
};

function StatCard({ label, value, sub, trend }) {
  const Icon = trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus;
  const col = trend > 0 ? '#c8f04a' : trend < 0 ? '#ff5e5e' : '#666';
  return (
    <div style={card}>
      <div style={{ fontSize: '0.7rem', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>{label}</div>
      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.9rem', color: '#f0ede8', lineHeight: 1.1 }}>{value}</div>
      {sub && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, fontSize: '0.75rem', color: col }}>
          <Icon size={13} />
          {sub}
        </div>
      )}
    </div>
  );
}

function GoalProgress({ goal }) {
  const p = goal.target ? Math.min(100, (goal.saved / goal.target) * 100) : null;
  return (
    <div style={{ ...card, padding: '1rem 1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '1.2rem' }}>{goal.emoji}</span>
          <span style={{ fontSize: '0.9rem', color: '#ddd' }}>{goal.name}</span>
        </div>
        <span style={{ fontSize: '0.75rem', color: goal.color, fontWeight: 600 }}>
          {p !== null ? `${p.toFixed(1)}%` : `${goal.pct}% da sobra`}
        </span>
      </div>
      {p !== null && (
        <>
          <div style={{ background: '#222', borderRadius: 99, height: 6, overflow: 'hidden', marginBottom: 6 }}>
            <div style={{ height: '100%', width: `${p}%`, background: goal.color, borderRadius: 99, transition: 'width 0.6s ease' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#555' }}>
            <span>{fmt(goal.saved)} guardado</span>
            <span>meta: {fmt(goal.target)}</span>
          </div>
        </>
      )}
      {p === null && (
        <div style={{ fontSize: '0.72rem', color: '#555' }}>{fmt(goal.saved)} acumulado</div>
      )}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1e1e1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '0.75rem 1rem', fontSize: '0.8rem' }}>
      <div style={{ color: '#888', marginBottom: 4 }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color }}>{p.name}: {fmt(p.value)}</div>
      ))}
    </div>
  );
};

export default function Dashboard({ goals, months, settings, onGoTo, onEditMonth, onDeleteMonth }) {
  const activeGoals = goals.filter(g => g.active);

  const stats = useMemo(() => {
    if (!months.length) return null;
    const last = months[0];
    const prev = months[1];
    const totalIncome = months.reduce((s, m) => s + m.income, 0);
    const totalSaved  = months.reduce((s, m) => s + m.totalSaved, 0);
    const avgIncome   = totalIncome / months.length;
    const avgSaved    = totalSaved / months.length;
    return { last, prev, totalIncome, totalSaved, avgIncome, avgSaved };
  }, [months]);

  const chartData = useMemo(() =>
    [...months].reverse().map(m => ({
      name: m.label,
      Renda: m.income,
      Guardado: m.totalSaved,
    })), [months]);

  const pieData = activeGoals.filter(g => g.target && g.saved > 0).map(g => ({
    name: g.name, value: g.saved, color: g.color,
  }));

  if (!months.length) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, gap: 16, textAlign: 'center' }}>
        <div style={{ fontSize: '3rem' }}>📊</div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.8rem', color: '#f0ede8' }}>Bem-vindo ao fin.</div>
        <div style={{ color: '#666', maxWidth: 380, lineHeight: 1.7 }}>
          Registre seu primeiro mês para começar a acompanhar sua evolução financeira.
        </div>
        <button onClick={() => onGoTo('entry')} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#c8f04a', color: '#0a0a0a', border: 'none',
          borderRadius: 10, padding: '0.75rem 1.5rem', cursor: 'pointer',
          fontFamily: 'inherit', fontSize: '0.9rem', fontWeight: 600,
        }}>
          Registrar primeiro mês <ArrowRight size={16} />
        </button>
      </div>
    );
  }

  const incomeTrend = stats?.prev ? parseFloat(pct(stats.last.income, stats.prev.income)) : null;
  const savedTrend  = stats?.prev ? parseFloat(pct(stats.last.totalSaved, stats.prev.totalSaved)) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.6rem', fontWeight: 400 }}>
          Visão geral
        </h1>
        <span style={{ fontSize: '0.75rem', color: '#555' }}>{months.length} {months.length === 1 ? 'mês' : 'meses'} registrados</span>
      </div>

      {/* STAT CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
        <StatCard label="Renda este mês" value={fmt(stats.last.income)}
          sub={incomeTrend !== null ? `${incomeTrend > 0 ? '+' : ''}${incomeTrend}% vs mês anterior` : null} trend={incomeTrend ?? 0} />
        <StatCard label="Guardado este mês" value={fmt(stats.last.totalSaved)}
          sub={savedTrend !== null ? `${savedTrend > 0 ? '+' : ''}${savedTrend}% vs mês anterior` : null} trend={savedTrend ?? 0} />
        <StatCard label="Total acumulado" value={fmt(goals.reduce((s, g) => s + g.saved, 0))}
          sub={`em ${months.length} ${months.length === 1 ? 'mês' : 'meses'}`} trend={0} />
        <StatCard label="Média mensal guardado" value={fmt(stats.avgSaved)}
          sub={`média de renda: ${fmt(stats.avgIncome)}`} trend={0} />
      </div>

      {/* CHART */}
      {chartData.length > 1 && (
        <div style={card}>
          <div style={{ fontSize: '0.7rem', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>Evolução mensal</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="gRenda" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gGuardado" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c8f04a" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#c8f04a" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" tick={{ fill: '#555', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#555', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Renda" stroke="#60a5fa" strokeWidth={2} fill="url(#gRenda)" />
              <Area type="monotone" dataKey="Guardado" stroke="#c8f04a" strokeWidth={2} fill="url(#gGuardado)" />
            </AreaChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: 8 }}>
            {[{ c: '#60a5fa', l: 'Renda' }, { c: '#c8f04a', l: 'Guardado' }].map(x => (
              <span key={x.l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#666' }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: x.c, display: 'inline-block' }} />
                {x.l}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* GOALS + PIE */}
      <div style={{ display: 'grid', gridTemplateColumns: pieData.length ? '1fr 280px' : '1fr', gap: '1rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ fontSize: '0.7rem', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>Progresso das metas</div>
          {activeGoals.map(g => <GoalProgress key={g.id} goal={g} />)}
        </div>
        {pieData.length > 0 && (
          <div style={{ ...card, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: '0.7rem', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12, alignSelf: 'flex-start' }}>Distribuição salvo</div>
            <PieChart width={180} height={180}>
              <Pie data={pieData} cx={90} cy={90} innerRadius={55} outerRadius={80} dataKey="value" strokeWidth={0}>
                {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip formatter={(v) => fmt(v)} />
            </PieChart>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8, width: '100%' }}>
              {pieData.map(d => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#999' }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: d.color, display: 'inline-block' }} />
                    {d.name}
                  </span>
                  <span style={{ color: d.color }}>{fmt(d.value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* RECENT MONTHS */}
      <div style={card}>
        <div style={{ fontSize: '0.7rem', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Histórico recente</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {months.slice(0, 8).map(m => (
            <div key={m.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto auto', gap: '1rem', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <span style={{ fontSize: '0.88rem', color: '#bbb' }}>{m.label}</span>
              <span style={{ fontSize: '0.82rem', color: '#666' }}>{fmt(m.income)}</span>
              <span style={{ fontSize: '0.82rem', color: '#c8f04a' }}>+{fmt(m.totalSaved)}</span>
              <span style={{ fontSize: '0.72rem', color: '#444', background: '#1e1e1e', borderRadius: 6, padding: '2px 8px' }}>
                {((m.totalSaved / m.income) * 100).toFixed(0)}% guardado
              </span>
              <div style={{ display: 'flex', gap: 2 }}>
                <button onClick={() => onEditMonth(m)} title="Editar mês"
                  style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', padding: '3px 5px', borderRadius: 6, transition: 'color 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.color='#c8f04a'} onMouseLeave={e => e.currentTarget.style.color='#555'}>
                  <Edit3 size={13} />
                </button>
                <button onClick={() => { if (confirm(`Excluir ${m.label}?`)) onDeleteMonth(m.id); }} title="Excluir mês"
                  style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', padding: '3px 5px', borderRadius: 6, transition: 'color 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.color='#ff5e5e'} onMouseLeave={e => e.currentTarget.style.color='#555'}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
