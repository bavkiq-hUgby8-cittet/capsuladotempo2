/**
 * PROVA DAS CÁPSULAS REAIS: SÓ LEITURA.
 * Ligada apenas com ?prova=1 e depois da senha do guardião (prova.html).
 * - Lê o banco com GET e mais nada. O Firebase não é iniciado, então nenhuma gravação tem por onde sair.
 * - "Marcar como aberta" e "guardar reflexão" ficam na memória desta página e somem ao fechar.
 * - Os links que a família recebe não passam por aqui: continuam travados até 25/12/2026 ao meio-dia.
 * Para retirar: apague prova.js e prova.html.
 */
(function () {
    if (new URLSearchParams(location.search).get('prova') !== '1') return;
    const BANCO = 'https://capsuladotempo-f86bf-default-rtdb.firebaseio.com';
    const liberado = sessionStorage.getItem('capsula_guardiao') === 'ok';
    const memoria = new Map(), ouvintes = [];
    const caminho = (c) => String(c).split('/').map(encodeURIComponent).join('/');
    async function ler(c) {
        if (!liberado) return null;
        if (memoria.has(c)) return memoria.get(c);
        const r = await fetch(`${BANCO}/${caminho(c)}.json${c === 'capsulas' ? '?shallow=true' : ''}`, { method: 'GET', cache: 'no-store' });
        if (!r.ok) throw new Error(`Banco respondeu ${r.status}`);
        return r.json();
    }
    const guardar = async (c, v) => { memoria.set(c, v); ouvintes.forEach(([o, fn]) => { if (o === c) fn({ val: () => v }); }); };
    window.bancoCapsula = {
        ref: (c) => ({
            once: async () => { const v = await ler(c); return { val: () => v }; },
            on: (_t, fn) => { ouvintes.push([c, fn]); ler(c).then((v) => fn({ val: () => v })).catch(() => {}); },
            set: (v) => guardar(c, v),
            update: async (campos) => { for (const [k, v] of Object.entries(campos)) await guardar(`${c}/${k}`, v); }
        })
    };
    window.CAPSULA_TESTE = { prova: true, sufixo: '&prova=1', eventoAntigo: 'evt_1766622258729_6n25ck4jk', recomecar() {} };
    window.CAPSULA_CONVITE = 'jogador.html?evento=evt_teste_natal_2026'; // convite de teste
    window.CAPSULA_RELOGIO = Date.parse('2026-12-25T15:00:01.000Z');
    if (!liberado) { location.replace(`prova.html?voltar=${encodeURIComponent(location.pathname.split('/').pop() + location.search)}`); return; }
    document.addEventListener('DOMContentLoaded', () => {
        const f = document.createElement('div');
        f.className = 'faixa-teste';
        f.textContent = 'Prova: só leitura, nada é gravado';
        document.body.append(f);
        const v = document.createElement('a');
        v.href = 'prova.html'; v.textContent = 'Lista'; v.className = 'voltar-lista';
        document.body.append(v);
    });
})();
