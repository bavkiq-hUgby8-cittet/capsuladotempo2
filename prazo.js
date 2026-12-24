/**
 * Contagem para lacrar. Quem lacra é o guardião; a contagem só avisa.
 * O banco não deixa mudar um grupo já criado, então cada "começar" ou "esticar" grava um registro novo e só dele,
 * com prazoDe = código do grupo. Vale sempre o mais recente. Não pede regra nova no banco.
 */
window.Prazo = (function () {
    const H = 36e5;
    /** Instante do prazo atual do grupo, ou null se a contagem não começou. */
    const de = (eventos, id) => {
        const r = Object.values(eventos || {}).filter((e) => e && e.prazoDe === id && Number.isFinite(Date.parse(e.dataAbertura))).sort((a, b) => (a.dataCriacao < b.dataCriacao ? 1 : -1))[0];
        return r ? Date.parse(r.dataAbertura) : null;
    };
    /** Só os grupos de verdade, sem os registros de contagem. */
    const grupos = (eventos) => Object.fromEntries(Object.entries(eventos || {}).filter(([, e]) => e && !e.prazoDe));
    const partes = (ms, agora) => { const d = Math.max(0, ms - agora); return { horas: Math.floor(d / H), minutos: Math.floor(d % H / 6e4), segundos: Math.floor(d % 6e4 / 1000), acabou: d <= 0 }; };
    const dois = (n) => String(n).padStart(2, '0');
    /** "11h 20min", e "4min 09s" na última hora. */
    const curto = (ms, agora) => { const p = partes(ms, agora); return p.horas ? `${p.horas}h ${dois(p.minutos)}min` : `${p.minutos}min ${dois(p.segundos)}s`; };
    const quando = (ms) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(ms)).replace(', ', ' às ');
    const registro = (id, nome, ms, agora) => [`evt_prazo_${agora}_${Math.random().toString(36).slice(2, 9)}`, { nome: `Contagem: ${nome}`.slice(0, 120), prazoDe: id, dataAbertura: new Date(ms).toISOString(), dataCriacao: new Date(agora).toISOString(), arquivado: false, tema: 'turma' }];
    return { H, de, grupos, partes, curto, dois, quando, registro };
})();
