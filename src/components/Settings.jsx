import { useState } from 'react';
import { db } from '../lib/db';
import { Save, AlertTriangle } from 'lucide-react';

const inp = {
  background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 10, color: '#f0ede8', padding: '0.7rem 1rem',
  fontSize: '0.95rem', outline: 'none', fontFamily: 'inherit', width: '100%',
};

export default function Settings({ settings, onChanged }) {
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    db.saveSettings(form);
    onChanged();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleReset() {
    if (!confirm('Isso apagará TODOS os dados (meses, metas, configurações). Continuar?')) return;
    db.reset();
    window.location.reload();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 480 }}>
      <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.6rem', fontWeight: 400 }}>Configurações</h1>

      <div style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '1.5rem' }}>
        <div style={{ fontSize: '0.7rem', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>Perfil financeiro</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: '#888', marginBottom: 6 }}>Dízimo (%)</label>
            <input type="number" value={form.tithe} min={0} max={100}
              onChange={e => setForm(p => ({ ...p, tithe: +e.target.value }))} style={inp} />
            <div style={{ fontSize: '0.72rem', color: '#444', marginTop: 4 }}>Percentual descontado antes de qualquer cálculo.</div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: '#888', marginBottom: 6 }}>Custos fixos mensais (R$)</label>
            <input type="number" value={form.fixedCosts}
              onChange={e => setForm(p => ({ ...p, fixedCosts: +e.target.value }))} style={inp} />
            <div style={{ fontSize: '0.72rem', color: '#444', marginTop: 4 }}>Aluguel, contas, alimentação, cartão, etc.</div>
          </div>
        </div>
      </div>

      <button onClick={handleSave} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: saved ? '#34d399' : '#c8f04a', color: '#0a0a0a', border: 'none', borderRadius: 12, padding: '0.9rem', cursor: 'pointer', fontSize: '0.95rem', fontWeight: 600, fontFamily: 'inherit', transition: 'background 0.3s' }}>
        <Save size={16} />
        {saved ? 'Salvo!' : 'Salvar configurações'}
      </button>

      <div style={{ background: '#161616', border: '1px solid rgba(255,94,94,0.2)', borderRadius: 14, padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: '#ff5e5e', fontSize: '0.78rem', fontWeight: 600 }}>
          <AlertTriangle size={14} /> Zona de perigo
        </div>
        <div style={{ fontSize: '0.82rem', color: '#666', marginBottom: 12 }}>
          Apaga todos os meses, metas e configurações. Essa ação é irreversível.
        </div>
        <button onClick={handleReset} style={{ background: 'rgba(255,94,94,0.1)', border: '1px solid rgba(255,94,94,0.3)', borderRadius: 10, color: '#ff5e5e', cursor: 'pointer', fontSize: '0.82rem', padding: '0.6rem 1.2rem', fontFamily: 'inherit' }}>
          Resetar tudo
        </button>
      </div>

      <div style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '1.25rem 1.5rem', fontSize: '0.78rem', color: '#555', lineHeight: 1.8 }}>
        <div style={{ color: '#888', marginBottom: 6, fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Sobre o app</div>
        Todos os dados ficam salvos no seu navegador (localStorage). Nenhuma informação é enviada para servidores externos além das consultas ao Claude.<br />
        <br />
        <strong style={{ color: '#666' }}>fin.</strong> — seu plano financeiro pessoal.
      </div>
    </div>
  );
}
