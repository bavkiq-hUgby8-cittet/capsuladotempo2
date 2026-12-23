/**
 * Banco de TESTE da edição 2027.
 * Tudo fica só neste aparelho (localStorage). Nada é lido nem gravado no Firebase,
 * e as cápsulas reais da família não aparecem aqui.
 */
(function () {
    const CHAVE = 'capsula_teste_2027';
    const EVENTO = 'evt_teste_natal_2026';
    const ABRE = '2027-12-25T15:00:00.000Z';

    function inicial() {
        const cap = (nome, extra) => Object.assign({
            eventoId: EVENTO, nome, sobrenome: 'Exemplo', foto: null,
            desejos: ['Família', 'Saúde'], pessoas: ['Família'],
            perguntas: { conquista: 'Aprender algo novo', momento: 'O Natal em família', palavra: 'Gratidão', felicidade: 9, previsao: 'Mais tempo juntos' },
            mensagemPessoal: 'Esta é uma carta de exemplo.',
            dataCriacao: '2026-12-25T18:00:00.000Z', dataAbertura: ABRE, liberada: false, aberta: false
        }, extra);
        return {
            eventos: { [EVENTO]: { nome: 'Natal 2026 Veloso (teste)', dataCriacao: '2026-12-23T15:00:00.000Z', dataAbertura: ABRE, arquivado: false } },
            capsulas: { cap_exemplo_ana: cap('Ana'), cap_exemplo_bruno: cap('Bruno'), cap_exemplo_clara: cap('Clara', { aberta: true }) }
        };
    }

    function ler() {
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE));
            if (salvo && salvo.eventos && salvo.capsulas) return salvo;
        } catch (e) { /* começa do zero */ }
        return inicial();
    }
    function gravar(dados) { localStorage.setItem(CHAVE, JSON.stringify(dados)); }

    const partes = (caminho) => String(caminho).split('/').filter(Boolean);
    function pegar(caminho) {
        const v = partes(caminho).reduce((o, p) => (o == null ? undefined : o[p]), ler());
        return v === undefined ? null : v;
    }
    function por(caminho, valor) {
        const dados = ler();
        const p = partes(caminho);
        const ultimo = p.pop();
        const alvo = p.reduce((o, k) => (o[k] = o[k] || {}), dados);
        alvo[ultimo] = valor;
        gravar(dados);
    }
    const foto = (caminho) => ({ val: () => pegar(caminho) });

    window.bancoCapsula = {
        ref: (caminho) => ({
            once: async () => foto(caminho),
            on: (_tipo, fn) => fn(foto(caminho)),
            set: async (valor) => por(caminho, valor),
            update: async (campos) => Object.entries(campos).forEach(([k, v]) => por(`${caminho}/${k}`, v))
        })
    };
    window.CAPSULA_TESTE = { evento: EVENTO, recomecar: () => localStorage.removeItem(CHAVE) };

    // ?quando=dia mostra como fica em 25/12/2027 ao meio-dia.
    if (new URLSearchParams(location.search).get('quando') === 'dia') {
        window.CAPSULA_RELOGIO = Date.parse(ABRE) + 1000;
    }

    document.addEventListener('DOMContentLoaded', () => {
        const faixa = document.createElement('div');
        faixa.textContent = 'TESTE: nada daqui vai para as cápsulas da família';
        faixa.style.cssText = 'position:relative;z-index:50;background:#ffd700;color:#0a0e14;text-align:center;font:600 14px/1.4 Poppins,system-ui,sans-serif;padding:8px 12px';
        document.body.prepend(faixa);
    });
})();
