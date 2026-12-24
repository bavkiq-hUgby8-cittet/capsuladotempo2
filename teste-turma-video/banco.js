/**
 * Banco de TESTE das turmas. Tudo fica só neste aparelho (localStorage): nada é lido nem gravado no Firebase.
 * Nomes, cartas e respostas são inventados, no mesmo formato das cápsulas de verdade.
 */
(function () {
    if (window.bancoCapsula) return; // prova.js já assumiu (Acqua Bella de verdade, só leitura)
    const CHAVE = 'capsula_teste_turma_video1';
    const AB = 'evt_teste_acqua_2025', AB2 = 'evt_teste_acqua_2027', VO = 'evt_teste_volei', N25 = 'evt_teste_natal_2025', N26 = 'evt_teste_natal_2026';
    const QAB = '2026-12-20T15:00:00.000Z', QAB2 = '2027-12-25T01:00:00.000Z', QVO = '2027-06-12T22:00:00.000Z', Q25 = '2026-12-25T15:00:00.000Z', Q26 = '2027-12-25T15:00:00.000Z';

    function inicial() {
        const antiga = (evento, quando, criada) => (chave, nome, extra) => [`cap_ex_${chave}`, Object.assign({ eventoId: evento, nome, sobrenome: 'Exemplo', desejos: ['Saúde', 'Viajar', 'Paz interior'], pessoas: ['Amigos'],
            dataCriacao: criada, dataAbertura: quando, liberada: false, aberta: false }, extra)];
        const ab = antiga(AB, QAB, '2025-12-13T01:20:00.000Z'), nt = antiga(N25, Q25, '2025-12-25T03:20:00.000Z');
        const textos = { palavra: 'Se a sua vida hoje coubesse numa palavra, qual seria?', riso: 'O que mais tem feito você rir?', aprendizado: 'O que este último ano ensinou para você?', premio: 'Quem da turma merece um troféu?', comida: 'O que não pode faltar quando a turma se junta?', lugar: 'Onde você quer pôr os pés até lá?', promessa: 'Uma promessa que a turma pode cobrar', natalOnde: 'Onde a turma vai se juntar para abrir?', atrasado: 'Quem vai chegar atrasado nesse dia?' };
        const nova = { eventoId: VO, versao: 2, edicao: '2026-2027', nome: 'Duda', sobrenome: 'Exemplo', foto: 'img/a-casa.jpg', desejos: ['Saúde', 'Viajar', 'Negócio próprio', 'Exercícios'], pessoas: ['Amigos', 'Família'],
            perguntas: { palavra: 'Garra', felicidade: 8, momento: 'O domingo em que viramos o jogo de 20 a 24 e ninguém acreditou.', conquista: 'Correr uma meia maratona.', previsao: 'A gente vai ganhar o torneio da praia.', riso: 'O saque do Téo que acertou o juiz.', aprendizado: 'Que descansar também é treino.', premio: 'A Lu, troféu de quem nunca falta.', comida: 'Açaí e a caixa de som.', lugar: 'Atins', promessa: 'Eu prometo que chego antes do aquecimento.', natalOnde: 'Na quadra da praia', atrasado: 'O Téo' }, textos,
            fotos: [{ img: 'img/a-virada.jpg', legenda: 'A virada na praia' }, { img: 'img/a-saude.jpg', legenda: 'Lanche do treino' }, { img: 'img/a-paz.jpg', legenda: 'Aquele fim de tarde' }],
            musica: { nome: 'Vento de Raposa', artista: 'Banda Inventada' }, recado: { para: 'Téo', texto: 'Se você estiver lendo isto, é porque chegou atrasado de novo.' },
            mensagemPessoal: 'Oi, Duda.\n\nHoje o joelho dói e a cabeça está leve. Espero que você ainda jogue com essa turma.\n\nNão esquece de agradecer a quem busca a bola.', dataCriacao: '2026-12-24T15:00:00.000Z', dataAbertura: QVO, liberada: false, aberta: false };
        return {
            eventos: {
                [AB]: { nome: 'Acqua Bella 2025', dataCriacao: '2025-12-13T00:35:00.000Z', dataAbertura: QAB, arquivado: true },
                [AB2]: { nome: 'Acqua Bella 2026', dataCriacao: '2026-12-24T12:00:00.000Z', dataAbertura: QAB2, arquivado: false, tema: 'turma', anterior: AB },
                [VO]: { nome: 'Vôlei de Domingo', dataCriacao: '2026-12-24T12:00:00.000Z', dataAbertura: QVO, arquivado: false, tema: 'turma' },
                [N25]: { nome: 'Natal 2025 (exemplo)', dataCriacao: '2025-12-24T15:00:00.000Z', dataAbertura: Q25, arquivado: true },
                [N26]: { nome: 'Natal 2026 (exemplo)', dataCriacao: '2026-12-23T15:00:00.000Z', dataAbertura: Q26, arquivado: false }
            },
            capsulas: Object.fromEntries([
                ab('caio', 'Caio', { foto: 'img/a-paz.jpg', audioUrl: 'https://d8j0ntlcm91z4.cloudfront.net/user_2waZwNCA8HrRlTOjeKdwXTdmW7Q/hf_20261223_153747_69f63a17-7578-473f-ba18-3672bf398047.mp3', desejos: ['Saúde', 'Viajar', 'Casa própria', 'Ler mais'], pessoas: ['Amigos', 'Família', 'Eu mesmo'],
                    perguntas: { palavra: 'Coragem', felicidade: 7, momento: 'A noite em que faltou luz no prédio e todo mundo desceu com vela e violão.', conquista: 'Aprender a velejar de verdade.', previsao: 'A piscina vai ficar pronta. Dessa vez vai.' },
                    mensagemPessoal: 'Oi, Caio.\n\nA festa acabou agora e o salão ainda está cheio de copo. Você ajudou a varrer, então pode se gabar.\n\nSe o ano foi difícil, desce e bate na porta de alguém. Se foi bom, chama todo mundo.' }),
                ab('nina', 'Nina', { foto: 'img/a-virada.jpg', perguntas: { palavra: 'Recomeço', felicidade: 8, previsao: 'Vou ganhar o campeonato de sinuca.' }, mensagemPessoal: 'Nina, para de adiar o curso.' }),
                ab('otto', 'Otto', { perguntas: { palavra: 'Paciência', felicidade: 4 }, desejos: ['Dormir melhor', 'Saúde'], mensagemPessoal: 'Respira. O elevador volta.' }),
                ab('bia', 'Bia', { foto: 'img/a-saude.jpg', perguntas: { palavra: 'Gratidão', felicidade: 10, conquista: 'Abrir a loja.' }, mensagemPessoal: 'Continua dando bom dia no corredor.' }),
                ab('leo', 'Leo', { foto: 'img/a-casa.jpg', perguntas: { palavra: 'Leveza', felicidade: 9 }, mensagemPessoal: 'Lembra de regar as plantas.' }),
                ['cap_ex_duda', nova],
                ['cap_ex_teo', { ...nova, nome: 'Téo', foto: null, fotos: null, musica: null, recado: null, perguntas: { palavra: 'Calma', felicidade: 6 }, textos: {}, mensagemPessoal: 'Chega cedo.' }],
                nt('ana', 'Ana', { foto: 'img/a-natal.jpg', perguntas: { palavra: 'Coragem', felicidade: 7, conquista: 'Terminar a faculdade.' }, mensagemPessoal: 'Oi, Ana. Lembra deste cheiro de rabanada.' }),
                ['cap_ex_noite', { ...nova, eventoId: N26, nome: 'Ana', dataAbertura: Q26, dataCriacao: '2026-12-25T22:10:00.000Z' }]
            ])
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
    window.CAPSULA_CONVITE = `jogador.html?evento=${N26}`; // como no site: o convite da família, que a turma não pode herdar
    window.CAPSULA_TESTE = { sufixo: '&quando=dia', evento: VO, eventoAntigo: AB, recomecar: () => { localStorage.removeItem(CHAVE); localStorage.removeItem('capsula_enviados_tv'); } };

    // ?quando=dia mostra como fica no dia da abertura.
    const params = new URLSearchParams(location.search);
    if (params.get('quando') === 'dia') {
        const d = ler(), quando = d.capsulas[params.get('id')]?.dataAbertura || d.eventos[params.get('evento')]?.dataAbertura || QAB;
        window.CAPSULA_RELOGIO = Math.max(Date.now(), Date.parse(quando) + 1000);
    }
    document.addEventListener('DOMContentLoaded', () => {
        const f = document.createElement('div');
        f.className = 'faixa-teste'; f.textContent = 'Teste: nomes e respostas inventados';
        document.body.append(f);
    });
})();
