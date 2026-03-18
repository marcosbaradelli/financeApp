import { useState, useRef, useEffect } from 'react';
import { askAdvisor } from '../lib/ai';
import { Send, Bot, User, Check, Sparkles } from 'lucide-react';

const SUGGESTIONS = [
  'Como estou me saindo financeiramente?',
  'Me sugira como redistribuir meus percentuais',
  'Em quanto tempo vou atingir minha meta da casa?',
  'Quanto preciso guardar por mês para me aposentar com 60 anos?',
  'Meu lazer está muito alto, o que você acha?',
  'Qual meta devo priorizar agora?',
];

export default function AIAdvisor({ goals, months, settings, onApply }) {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    text: `Olá! Sou seu consultor financeiro pessoal. Tenho acesso a todo o seu histórico e metas. 💬\n\nMe pergunte qualquer coisa — posso analisar seus gastos, sugerir redistribuições de percentuais, calcular quanto tempo falta para suas metas, e muito mais.`,
    suggestion: null,
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(text) {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: msg }]);
    setLoading(true);
    try {
      const { text: aiText, suggestion } = await askAdvisor(msg, { goals, months, settings });
      setMessages(prev => [...prev, { role: 'assistant', text: aiText, suggestion }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Erro ao conectar com a IA. Tente novamente.', suggestion: null }]);
    }
    setLoading(false);
  }

  function applySuggestion(suggestion) {
    const updGoals = goals.map(g => {
      const newPct = suggestion[g.id];
      return newPct !== undefined ? { ...g, pct: newPct } : g;
    });
    onApply(updGoals);
    setMessages(prev => [...prev, { role: 'assistant', text: '✅ Percentuais atualizados nas suas metas! Vá para a aba Metas para conferir.', suggestion: null }]);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 140px)', maxWidth: 720 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.25rem' }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(200,240,74,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Sparkles size={18} color="#c8f04a" />
        </div>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.4rem', fontWeight: 400, lineHeight: 1 }}>Consultor IA</h1>
          <div style={{ fontSize: '0.72rem', color: '#555', marginTop: 2 }}>Powered by Claude · contexto completo do seu perfil</div>
        </div>
      </div>

      {/* MESSAGES */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', paddingRight: 4, marginBottom: '1rem' }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexDirection: m.role === 'user' ? 'row-reverse' : 'row' }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: m.role === 'assistant' ? 'rgba(200,240,74,0.12)' : '#222', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
              {m.role === 'assistant' ? <Bot size={14} color="#c8f04a" /> : <User size={14} color="#888" />}
            </div>
            <div style={{ maxWidth: '80%' }}>
              <div style={{
                background: m.role === 'assistant' ? '#161616' : '#1e1e1e',
                border: `1px solid ${m.role === 'assistant' ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.05)'}`,
                borderRadius: m.role === 'assistant' ? '4px 14px 14px 14px' : '14px 4px 14px 14px',
                padding: '0.85rem 1.1rem',
                fontSize: '0.88rem',
                color: '#ccc',
                lineHeight: 1.7,
                whiteSpace: 'pre-wrap',
              }}>
                {m.text}
              </div>
              {m.suggestion && (
                <button onClick={() => applySuggestion(m.suggestion)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, background: 'rgba(200,240,74,0.1)', border: '1px solid rgba(200,240,74,0.3)', borderRadius: 8, color: '#c8f04a', cursor: 'pointer', fontSize: '0.78rem', padding: '0.5rem 0.9rem', fontFamily: 'inherit' }}>
                  <Check size={13} /> Aplicar sugestão de percentuais
                </button>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: 'rgba(200,240,74,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={14} color="#c8f04a" />
            </div>
            <div style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '4px 14px 14px 14px', padding: '0.85rem 1.1rem' }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#c8f04a', animation: `pulse 1.2s ${i*0.2}s ease-in-out infinite`, opacity: 0.6 }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* SUGGESTIONS */}
      {messages.length <= 1 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: '0.75rem' }}>
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => send(s)} style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 99, color: '#888', cursor: 'pointer', fontSize: '0.75rem', padding: '0.4rem 0.8rem', fontFamily: 'inherit', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.target.style.borderColor='rgba(200,240,74,0.4)'; e.target.style.color='#c8f04a'; }}
              onMouseLeave={e => { e.target.style.borderColor='rgba(255,255,255,0.08)'; e.target.style.color='#888'; }}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* INPUT */}
      <div style={{ display: 'flex', gap: 8, background: '#161616', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 14, padding: '0.6rem 0.6rem 0.6rem 1rem' }}>
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Pergunte qualquer coisa sobre suas finanças..."
          style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: '#f0ede8', fontSize: '0.9rem', fontFamily: 'inherit' }} />
        <button onClick={() => send()} disabled={!input.trim() || loading}
          style={{ width: 36, height: 36, borderRadius: 10, background: input.trim() ? '#c8f04a' : '#222', border: 'none', cursor: input.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background 0.2s' }}>
          <Send size={15} color={input.trim() ? '#0a0a0a' : '#444'} />
        </button>
      </div>
      <style>{`@keyframes pulse { 0%,100%{transform:scale(1);opacity:0.6} 50%{transform:scale(1.3);opacity:1} }`}</style>
    </div>
  );
}
