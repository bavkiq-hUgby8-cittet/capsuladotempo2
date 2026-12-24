/**
 * Banco de TESTE do painel. Tudo fica só neste aparelho (localStorage): nada é lido nem gravado no Firebase.
 * Grupos, nomes e respostas são inventados.
 */
(function () {
    const CHAVE = 'capsula_teste_painel_v1', agora = Date.now(), iso = (ms) => new Date(ms).toISOString();
    const GI = 'evt_ex_girassol', IP = 'evt_ex_ipe', VO = 'evt_ex_volei', Q = '2027-12-25T01:00:00.000Z', QN = '2027-12-25T15:00:00.000Z', QV = '2027-06-12T22:00:00.000Z';
    function inicial() {
        const gente = (ev, quando, nomes) => nomes.map((nome, i) => [`cap_ex_${ev.slice(7)}_${i}`, { eventoId: ev, versao: 2, edicao: '2026-2027', nome, sobrenome: 'Exemplo', desejos: ['Saúde', 'Viajar'], pessoas: ['Família'], perguntas: { palavra: ['Coragem', 'Calma', 'Recomeço', 'Gratidão', 'Leveza'][i % 5], felicidade: 6 + i % 5 }, textos: {}, mensagemPessoal: 'Resposta inventada para o teste.', dataCriacao: iso(agora - 36e5), dataAbertura: quando, liberada: false, aberta: false }]);
        return {
            eventos: {
                [GI]: { nome: 'Família Girassol 2026', dataCriacao: iso(agora - 3 * 36e5), dataAbertura: Q, abreEm: Date.parse(Q), arquivado: false, tema: 'turma' },
                evt_prazo_ex: { nome: 'Contagem: Família Girassol 2026', prazoDe: GI, dataCriacao: iso(agora - 25 * 6e4), dataAbertura: iso(agora - 25 * 6e4 + 12 * 36e5), arquivado: false, tema: 'turma' },
                [IP]: { nome: 'Natal da Família Ipê', dataCriacao: iso(agora - 2 * 36e5), dataAbertura: QN, abreEm: Date.parse(QN), arquivado: false, tema: 'natal' },
                [VO]: { nome: 'Vôlei de Domingo', dataCriacao: iso(agora - 48 * 36e5), dataAbertura: QV, abreEm: Date.parse(QV), arquivado: true, tema: 'turma' }
            },
            capsulas: Object.fromEntries([...gente(GI, Q, ['Ana', 'Beto', 'Cecília', 'Davi']), ...gente(IP, QN, ['Lia', 'Marcos']), ...gente(VO, QV, ['Duda', 'Téo', 'Nando', 'Rute', 'Zeca'])])
        };
    }
    function ler() {
        try { const s = JSON.parse(localStorage.getItem(CHAVE)); if (s && s.eventos && s.capsulas) return s; } catch (e) { /* começa do zero */ }
        return inicial();
    }
    const ouvintes = [];
    const avisar = () => ouvintes.forEach(([c, fn]) => fn(foto(c)));
    function gravar(d) {
        try { localStorage.setItem(CHAVE, JSON.stringify(d)); }
        catch (e) { // sem espaço no teste: solta as cápsulas de teste mais antigas
            Object.keys(d.capsulas).filter((k) => /^cap_\d/.test(k)).sort().slice(0, -1).forEach((k) => { delete d.capsulas[k]; });
            localStorage.setItem(CHAVE, JSON.stringify(d));
        }
        setTimeout(avisar, 0);
    }
    window.addEventListener('storage', (e) => { if (e.key === CHAVE) avisar(); });
    const partes = (c) => String(c).split('/').filter(Boolean);
    function pegar(c) { const v = partes(c).reduce((o, p) => (o == null ? undefined : o[p]), ler()); return v === undefined ? null : v; }
    function por(c, valor) { const d = ler(), p = partes(c), ultimo = p.pop(); p.reduce((o, k) => (o[k] = o[k] || {}), d)[ultimo] = valor; gravar(d); }
    const foto = (c) => ({ val: () => pegar(c) });

    window.bancoCapsula = {
        ref: (c) => ({
            once: async () => foto(c),
            on: (_tipo, fn) => { ouvintes.push([c, fn]); setTimeout(() => fn(foto(c)), 0); },
            set: async (v) => por(c, v),
            update: async (campos) => Object.entries(campos).forEach(([k, v]) => por(`${c}/${k}`, v))
        })
    };
    window.CAPSULA_TESTE = { sufixo: '', evento: GI, eventoAntigo: GI, recomecar: () => { localStorage.removeItem(CHAVE); location.reload(); } };
    document.addEventListener('DOMContentLoaded', () => { const f = document.createElement('div'); f.className = 'faixa-teste'; f.textContent = 'Teste: fica só neste aparelho'; document.body.append(f); });
})();
