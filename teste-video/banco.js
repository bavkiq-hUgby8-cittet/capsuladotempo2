/**
 * Banco de TESTE da Cápsula do Tempo.
 * Tudo fica só neste aparelho (localStorage). Nada é lido nem gravado no Firebase,
 * e as cápsulas reais da família não aparecem aqui. Os nomes são inventados e, no lugar das fotos, há pinturas.
 */
(function () {
    if (window.bancoCapsula) return; // prova.js já assumiu (cápsulas reais, só leitura)
    const CHAVE = 'capsula_teste_video1';
    const E25 = 'evt_teste_natal_2025', E26 = 'evt_teste_natal_2026';
    const ABRE25 = '2026-12-25T15:00:00.000Z', ABRE26 = '2027-12-25T15:00:00.000Z';

    function inicial() {
        const ARTE = { ana: 'natal', bruno: 'virada', lucia: 'amor', rafa: 'saude', antonio: 'casa', marina: 'paz' };
        const cap = (chave, nome, extra) => ['cap_exemplo_' + chave, Object.assign({
            eventoId: E25, nome, sobrenome: 'Exemplo', foto: `img/a-${ARTE[chave]}.jpg`,
            desejos: ['Saúde', 'Viajar', 'Paz interior'], pessoas: ['Família'],
            dataCriacao: '2025-12-25T03:20:00.000Z', dataAbertura: ABRE25, liberada: false, aberta: false
        }, extra)];
        const base = {
            eventos: {
                [E25]: { nome: 'Natal 2025 (exemplo)', dataCriacao: '2025-12-24T15:00:00.000Z', dataAbertura: ABRE25, arquivado: true },
                [E26]: { nome: 'Natal 2026 para 2027 (teste)', dataCriacao: '2026-12-23T15:00:00.000Z', dataAbertura: ABRE26, arquivado: false }
            },
            capsulas: Object.fromEntries([
                cap('ana', 'Ana', {
                    audioUrl: 'https://d8j0ntlcm91z4.cloudfront.net/user_2waZwNCA8HrRlTOjeKdwXTdmW7Q/hf_20261223_153747_69f63a17-7578-473f-ba18-3672bf398047.mp3',
                    desejos: ['Saúde', 'Viajar', 'Casa própria', 'Ler mais'], pessoas: ['Família', 'Filhos', 'Eu mesmo'],
                    perguntas: { palavra: 'Coragem', felicidade: 7, momento: 'O dia em que a vó voltou do hospital e pediu café com bolo antes de sentar.', conquista: 'Terminar a faculdade e parar de deixar tudo para segunda-feira.', previsao: 'No próximo Natal a mesa vai estar mais cheia.' },
                    mensagemPessoal: 'Oi, Ana.\n\nSão quase meia-noite e meia e todo mundo ainda está na varanda. O vô contou a história do barco pela décima vez e a gente riu como se fosse a primeira.\n\nEu queria que você lembrasse deste cheiro de rabanada e do barulho dos meninos correndo.\n\nSe o ano foi difícil, volta aqui. Se foi bom, agradece. De um jeito ou de outro, você conseguiu chegar.\n\nCom carinho,\nvocê mesma'
                }),
                cap('bruno', 'Bruno', { perguntas: { palavra: 'Recomeço', felicidade: 8, previsao: 'Vou aprender a cozinhar.' }, mensagemPessoal: 'Bruno, trabalha menos e liga mais para a tua mãe.' }),
                cap('lucia', 'Lúcia', { perguntas: { palavra: 'Gratidão', felicidade: 10, momento: 'Ver todos os netos juntos.' }, mensagemPessoal: 'Que Deus guarde esta família. Já ganhei tudo o que pedi.' }),
                cap('rafa', 'Rafa', { perguntas: { palavra: 'Foco', felicidade: 6, conquista: 'Passar no concurso.' }, mensagemPessoal: 'Se passou, comemora. Se não passou, tenta de novo.' }),
                cap('antonio', 'Antônio', { perguntas: { palavra: 'Paciência', felicidade: 9 }, mensagemPessoal: 'O barco existiu, sim.' }),
                cap('marina', 'Marina', { perguntas: { palavra: 'Leveza', felicidade: 8, previsao: 'Vou morar perto do mar.' }, mensagemPessoal: 'Lembra de rir de olho fechado.' }),
                // A mesma turma, já na edição 2026 para 2027
                ...['ana', 'bruno', 'lucia', 'rafa', 'antonio', 'marina'].map((k, n) => [`cap_noite_${k}`, k, n])
                    .map(([chaveCompleta, k]) => [chaveCompleta, { copia: `cap_exemplo_${k}`, eventoId: E26, dataCriacao: '2026-12-25T22:10:00.000Z', dataAbertura: ABRE26 }])
            ])
        };
        for (const [k, c] of Object.entries(base.capsulas)) if (c.copia) { const { copia, ...resto } = c; base.capsulas[k] = { ...base.capsulas[copia], ...resto }; }
        return base;
    }

    function ler() {
        try { const s = JSON.parse(localStorage.getItem(CHAVE)); if (s && s.eventos && s.capsulas) return s; } catch (e) { /* começa do zero */ }
        return inicial();
    }
    const ouvintes = [];
    const avisar = () => ouvintes.forEach(([c, fn]) => fn(foto(c)));
    function gravar(d) {
        try { localStorage.setItem(CHAVE, JSON.stringify(d)); }
        catch (e) { // sem espaço no teste: solta as fotos e a voz das cápsulas de teste mais antigas
            const minhas = Object.keys(d.capsulas).filter((k) => /^cap_\d/.test(k)).sort(); minhas.slice(0, -1).forEach((k) => { delete d.capsulas[k]; });
            localStorage.setItem(CHAVE, JSON.stringify(d));
        }
        setTimeout(avisar, 0);
    }
    window.addEventListener('storage', (e) => { if (e.key === CHAVE) avisar(); });

    const partes = (c) => String(c).split('/').filter(Boolean);
    function pegar(c) { const v = partes(c).reduce((o, p) => (o == null ? undefined : o[p]), ler()); return v === undefined ? null : v; }
    function por(c, valor) {
        const d = ler(), p = partes(c), ultimo = p.pop();
        p.reduce((o, k) => (o[k] = o[k] || {}), d)[ultimo] = valor;
        gravar(d);
    }
    const foto = (c) => ({ val: () => pegar(c) });

    window.bancoCapsula = {
        ref: (c) => ({
            once: async () => foto(c),
            on: (_tipo, fn) => { ouvintes.push([c, fn]); setTimeout(() => fn(foto(c)), 0); },
            set: async (v) => por(c, v),
            update: async (campos) => Object.entries(campos).forEach(([k, v]) => por(`${c}/${k}`, v))
        })
    };
    window.CAPSULA_CONVITE = `jogador.html?evento=${E26}`; // no site de verdade, o evento da edição 2026 para 2027
    window.CAPSULA_TESTE = { sufixo: '&quando=dia', evento: E26, eventoAntigo: E25, recomecar: () => { localStorage.removeItem(CHAVE); localStorage.removeItem('capsula_enviados_video'); } };

    // ?quando=dia mostra como fica no dia da abertura, ao meio-dia.
    const params = new URLSearchParams(location.search);
    if (params.get('quando') === 'dia') {
        const d = ler(), quando = d.capsulas[params.get('id')]?.dataAbertura || d.eventos[params.get('evento')]?.dataAbertura || ABRE25;
        window.CAPSULA_RELOGIO = Date.parse(quando) + 1000;
    }

    document.addEventListener('DOMContentLoaded', () => {
        const f = document.createElement('div');
        f.className = 'faixa-teste';
        f.textContent = 'Teste: tudo fica só neste aparelho';
        document.body.append(f);
    });
})();
