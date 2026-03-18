export async function askAdvisor(userMessage, context) {
  const systemPrompt = `Você é um consultor financeiro pessoal direto, simpático e prático, que fala português brasileiro informal.
Você tem acesso ao contexto financeiro completo do usuário e dá conselhos personalizados e objetivos.

Contexto atual do usuário:
- Dízimo: ${context.settings.tithe}% da renda bruta
- Custos fixos mensais: R$ ${context.settings.fixedCosts.toLocaleString('pt-BR')}
- Metas ativas: ${context.goals.filter(g => g.active).map(g => `${g.name} (${g.pct}% da sobra, salvo: R$ ${g.saved.toLocaleString('pt-BR')}${g.target ? `, meta: R$ ${g.target.toLocaleString('pt-BR')}` : ''}`).join('; ')}
- Histórico de meses: ${context.months.length > 0 ? context.months.slice(0, 6).map(m => `${m.label}: R$ ${m.income.toLocaleString('pt-BR')} bruto, R$ ${m.totalSaved.toLocaleString('pt-BR')} guardado`).join('; ') : 'Nenhum mês registrado ainda'}

Ao sugerir mudanças de percentuais, sempre retorne um JSON no final assim (somente se o usuário pedir para alterar %):
<SUGGEST_ALLOC>{"goalId": "pct_novo", ...}</SUGGEST_ALLOC>

Seja conciso — máximo 3-4 parágrafos. Fale como um amigo que entende de finanças.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }),
  });

  const data = await response.json();
  const text = data.content?.find(b => b.type === 'text')?.text || 'Erro ao consultar a IA.';

  let suggestion = null;
  const match = text.match(/<SUGGEST_ALLOC>([\s\S]*?)<\/SUGGEST_ALLOC>/);
  if (match) {
    try { suggestion = JSON.parse(match[1]); } catch {}
  }
  const cleanText = text.replace(/<SUGGEST_ALLOC>[\s\S]*?<\/SUGGEST_ALLOC>/g, '').trim();

  return { text: cleanText, suggestion };
}
