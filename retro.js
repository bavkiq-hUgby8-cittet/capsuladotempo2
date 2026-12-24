/**
 * Retrospectiva da versão festiva: transforma o que a cápsula tem em telas curtas e animadas.
 * Campo vazio não vira tela. O ritmo sobe até as apostas, baixa para a voz e a carta, e explode no fim.
 */
window.Retro = (function () {
    const CORES = [['#d5311f', '#fff'], ['#0b4a52', '#fff'], ['#fffaf0', '#23305c'], ['#ff5fa2', '#fff'], ['#23305c', '#fff']];
    let timers = [];
    const parar = () => { timers.forEach(clearTimeout); timers = []; };
    /** Toca uma batida para cada peça que entra na tela. */
    const batidas = (inicio, passo, n) => { for (let i = 0; i < n; i++) timers.push(setTimeout(() => CapsulaSom.tum(i), (inicio + i * passo) * 1000)); };
    const depois = (s, fn) => timers.push(setTimeout(fn, s * 1000));

    /**
     * Devolve a lista de cenas { cor: [fundo, texto, destaque], ritmo: 0 a 5, toque: avança com toque, montar }.
     * x traz o que a página já sabe: el, cap, primeiro, ano, dia, foto, temFoto, polaroide, apostas, voz, carta, fim, agora.
     */
    function cenas(x) {
        const { el, cap } = x, p = cap.perguntas || {}, lista = [];
        const nova = (cor, ritmo, toque, montar) => lista.push({ cor, ritmo, toque, montar });
        const t = (s, extra = '') => ({ style: `--t:${s.toFixed(2)}s;${extra}` });

        nova(['#0b4a52', '#fffaf0', '#ffd23f'], 0, true, () => {
            const luzes = el('div', { classe: 'lampadas' });
            const k = ['#ffd23f', '#ff5a3c', '#2ed3c6', '#ff5fa2'];
            for (let i = 0; i < 24; i++) { const lado = Math.floor(i / 6), a = (i % 6) * 20 + '%'; luzes.append(el('i', { style: `--n:${i % 4};--k:${k[i % 4]};${['top:0;left:' + a, 'left:100%;top:' + a, 'top:100%;right:' + a, 'left:0;bottom:' + a][lado]}` })); }
            const pal = el('div', { classe: 'palquinho bate' }, x.polaroide(`${x.primeiro()}, ${x.ano}`), luzes);
            batidas(.1, .9, 2);
            return el('div', { style: 'display:contents' }, el('div', { classe: 'fundo-retrato', style: `background-image:url("${x.foto.replace(/["\\]/g, encodeURIComponent)}")` }),
                el('article', { classe: 'r meio' }, pal, el('h2', { classe: 'bate', ...t(.9) }, x.temFoto ? 'Olha só quem apareceu!' : `${x.primeiro()}, é a sua vez!`),
                    el('p', { classe: 'fala sobe', ...t(1.5) }, x.temFoto ? `${x.primeiro()}, isso foi você em ${x.dia}.` : `Você fechou esta lata em ${x.dia}.`)));
        });

        const dias = Math.round((x.agora - Date.parse(cap.dataCriacao)) / 864e5);
        if (dias > 1) nova(['#d5311f', '#fffaf0', '#ffd23f'], 1, true, () => {
            const n = el('span', {}, '0'), ini = performance.now();
            (function conta(a) { const q = Math.min(1, Math.max(0, (a - ini - 500) / 1500)); n.textContent = Math.round(dias * (1 - (1 - q) ** 3)).toLocaleString('pt-BR'); if (q < 1 && !n.dataset.fim) requestAnimationFrame(conta); })(ini);
            batidas(.5, .18, 8); depois(2, () => CapsulaSom.tum(9));
            return el('article', { classe: 'r meio' }, el('div', { classe: 'cara danca' }), el('p', { classe: 'fala sobe' }, 'Desde aquele dia passaram'),
                el('p', { classe: 'grita bate', ...t(.4) }, n), el('h2', { classe: 'bate', ...t(2) }, 'dias!'), el('p', { classe: 'fala sobe', ...t(2.7) }, 'E a lata guardou segredo o tempo todo.'));
        });

        if ((p.palavra || '').trim()) nova(['#0f8f84', '#fffaf0', '#ffd23f'], 2, true, () => {
            const w = p.palavra.trim(), curto = w.length <= 16;
            // mede de verdade para a palavra caber inteira numa linha
            const m = document.createElement('canvas').getContext('2d'); let largura = w.length * 62; if (m) { m.font = "100px 'Titan One', sans-serif"; largura = m.measureText(w).width; }
            const util = Math.min(innerWidth, 600) - 56, tam = Math.min(150, util / largura * 100);
            const fundo = el('div', { classe: 'letreiro', 'aria-hidden': 'true' }, ...Array.from({ length: 7 }, () => el('p', {}, `${w}  `.repeat(Math.max(8, Math.ceil(120 / w.length))))));
            batidas(1, .35, 3);
            return el('div', { style: 'display:contents' }, fundo, el('article', { classe: 'r' }, el('p', { classe: 'fala sobe' }, dizer('', `Se ${x.ano} coubesse numa palavra, a sua era`, 'A sua palavra naquele dia era')),
                el('p', { classe: `grita bate${curto ? ' inteira' : ''}`, style: `--t:1s;font-size:${curto ? `${tam.toFixed(0)}px` : 'clamp(1.8rem, 9vw, 3.4rem)'}` }, w),
                el('p', { classe: 'fala sobe', ...t(1.9) }, 'Ainda combina com você?')));
        });

        const nota = Math.max(0, Math.min(10, Number(p.felicidade) || 0));
        if (nota) nova(['#e8407f', '#fffaf0', '#ffd23f'], 3, false, () => {
            const bolas = el('div', { classe: `bolas${nota < 5 ? ' calma' : ''}` }, ...Array.from({ length: 10 }, (_, i) => el('i', i < nota ? { classe: 'sim bate', ...t(.5 + i * .16) } : {})));
            batidas(.5, .16, nota);
            const hoje = el('b', {}, '?'), frase = el('p', { classe: 'fala' }, 'E hoje? Arraste e responda.');
            const faixa = el('input', { type: 'range', min: 1, max: 10, value: nota, id: 'hoje', 'aria-label': 'Sua felicidade hoje, de 1 a 10' });
            faixa.addEventListener('input', () => { const d = faixa.value - nota; hoje.textContent = faixa.value; CapsulaSom.tum(+faixa.value);
                frase.textContent = d > 0 ? 'Subiu! Que ano, hein?' : d === 0 ? 'Igualzinho. Você segurou essa.' : 'Tem ano que pesa mais. Conta isso para alguém aí perto.'; });
            faixa.addEventListener('change', () => { if (faixa.value > nota) festejar(); });
            return el('article', { classe: 'r' }, el('h2', { classe: 'bate' }, `Sua felicidade era ${nota} de 10`), bolas,
                el('div', { classe: 'hoje sobe', ...t(.7 + nota * .16) }, el('label', { for: 'hoje' }, 'Hoje'), faixa, hoje), frase);
        });

        if (cap.desejos?.length) nova(['#edc04b', '#23305c', '#d5311f'], 4, true, () => {
            const d = cap.desejos, passo = Math.min(.42, 2.8 / d.length);
            batidas(.9, passo, d.length);
            return el('article', { classe: 'r' }, el('div', { classe: 'turma danca' }, el('img', { src: 'img/fa-saude.jpg', alt: '' })), el('h2', { classe: 'bate' }, dizer('', 'Você pediu para o ano:', 'Você queria muito:')),
                el('ul', { classe: `tijolos${d.length > 5 ? ' muitos' : ''}` }, ...d.map((v, i) => { const c = CORES[i % CORES.length]; return el('li', { classe: i % 2 ? 'dir' : 'esq', ...t(.9 + i * passo, `--b:${c[0]};--f:${c[1]};--g:${i % 2 ? 1.6 : -1.6}deg`) }, v); })));
        });

        if (cap.pessoas?.length) nova(['#3fa0b0', '#0a2f36', '#d5311f'], 4, true, () => {
            const d = cap.pessoas, passo = Math.min(.42, 2.6 / d.length);
            batidas(.9, passo, d.length);
            return el('article', { classe: 'r meio' }, el('div', { classe: 'turma danca' }, el('img', { src: 'img/fa-amor.jpg', alt: '' })), el('h2', { classe: 'bate' }, 'E queria estar mais perto de:'),
                el('ul', { classe: 'baloes' }, ...d.map((v, i) => { const c = CORES[(i + 2) % CORES.length]; return el('li', { classe: 'bate', ...t(.9 + i * passo, `--b:${c[0]};--f:${c[1]};--g:${i % 2 ? 12 : -12}deg`) }, el('span', {}, v)); })));
        });

        const apostas = [['Você queria conquistar', p.conquista], ['Você apostou que', p.previsao]].filter(([, v]) => (v || '').trim());
        if (apostas.length) nova(['#ff8a3c', '#2b1207', '#fffaf0'], 5, false, () => {
            batidas(.1, .6, 1 + apostas.length);
            const blocos = x.apostas(apostas);
            blocos.forEach((b, i) => { b.classList.add(i % 2 ? 'dir' : 'esq'); b.style.setProperty('--t', `${.6 + i * .6}s`); });
            return el('article', { classe: 'r' }, el('h2', { classe: 'bate' }, 'E aí, acertou?'), el('p', { classe: 'fala sobe', ...t(.4) }, 'Toque e confesse.'), ...blocos);
        });

        // Campos da cápsula nova. Cada resposta traz a própria pergunta, então perguntas novas aparecem sozinhas.
        if (cap.fotos?.length) nova(['#0f8f84', '#fffaf0', '#ffd23f'], 3, true, () => {
            batidas(.6, .35, cap.fotos.length);
            return el('article', { classe: 'r' }, el('h2', { classe: 'bate' }, dizer('', `O seu ${x.ano} em fotos`, 'Os seus momentos em fotos')), el('div', { classe: 'album' }, ...cap.fotos.map((f, i) => el('figure', { classe: 'instantanea', ...t(.6 + i * .35) }, el('div', { classe: 'quadro' }, el('img', { src: f.img, alt: f.legenda || `Foto ${i + 1}` })), el('figcaption', {}, f.legenda || '')))));
        });
        if (cap.musica?.nome) nova(['#e8407f', '#fffaf0', '#ffd23f'], 4, true, () => { batidas(.5, .4, 2); return el('article', { classe: 'r meio' }, el('div', { classe: 'vinil' }), el('p', { classe: 'fala sobe' }, 'A música que era a sua cara'), el('p', { classe: 'musica bate', ...t(.5) }, cap.musica.nome), cap.musica.artista ? el('p', { classe: 'fala sobe', ...t(1) }, cap.musica.artista) : ''); });
        const ditas = ['palavra', 'felicidade', 'momento', 'conquista', 'previsao'], outras = Object.entries(cap.textos || {}).filter(([k]) => !ditas.includes(k) && p[k]);
        for (let i = 0; i < outras.length; i += 3) nova([['#f0a92b', '#2b1207', '#fffaf0'], ['#3fa0b0', '#0a2f36', '#fffaf0'], ['#23305c', '#fffaf0', '#ffd23f']][i / 3 % 3], 3, false, () => {
            const g = outras.slice(i, i + 3); batidas(.4, .45, g.length);
            return el('article', { classe: 'r' }, el('h2', { classe: 'bate' }, i ? 'E tem mais!' : 'Você também contou'), ...g.map(([k, q], n) => el('section', { classe: `aposta ${n % 2 ? 'dir' : 'esq'}`, ...t(.4 + n * .45) }, el('h3', {}, q), el('p', {}, String(p[k])))));
        });
        if (cap.recado?.texto) nova(['#c9341f', '#fffaf0', '#ffd23f'], 1, false, () => el('article', { classe: 'r' }, el('h2', { classe: 'bate' }, cap.recado.para ? `Você deixou um recado para ${cap.recado.para}` : 'Você deixou um recado'), el('div', { classe: 'papel sobe', ...t(.7) }, cap.recado.texto), el('p', { classe: 'fala sobe', ...t(1.2) }, 'Que tal mostrar agora?')));

        if ((p.momento || '').trim()) nova(['#23305c', '#fffaf0', '#ffd23f'], 1, false, () =>
            el('article', { classe: 'r' }, el('h2', { classe: 'bate' }, dizer('', `Uma parte de ${x.ano} que você quis guardar`, 'Um momento que você quis guardar')), el('div', { classe: 'papel sobe', ...t(.7) }, p.momento)));

        if (x.audio.length) nova(['#0b4a52', '#fffaf0', '#ffd23f'], 0, false, () => {
            const a = x.voz(x.audio); a.className = 'r meio';
            a.insertBefore(el('div', { classe: 'ondas', 'aria-hidden': 'true' }, ...Array.from({ length: 15 }, (_, i) => el('i', { style: `--n:${i * 3 % 7}` }))), a.querySelector('.barra'));
            return a;
        });
        if ((cap.mensagemPessoal || '').trim()) nova(['#123c5a', '#fffaf0', '#ffd23f'], 0, false, x.carta);
        nova(['#06343a', '#fffaf0', '#ffd23f'], 5, false, () => { depois(.2, () => { CapsulaSom.tum(4); CapsulaSom.tum(7); festejar(); }); return el('div', { style: 'display:contents' }, el('div', { classe: 'fundo-fim' }), x.fim()); });
        return lista;
    }
    return { cenas, parar };
})();
