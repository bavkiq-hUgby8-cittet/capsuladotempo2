/**
 * Três visuais, mesma estrutura:
 *   noite = Natal, edição 2026 para 2027 em diante (lata verde, clima de noite de Natal)
 *   festa = Natal de 2025, aberto em 25/12/2026 (massinha, colorida, brincalhona)
 *   turma = qualquer outro grupo ou data (a mesma lata de massinha, sem nada de Natal)
 * Quem decide é o evento: vale o campo "tema" ('turma' ou 'natal'), gravado ao criar em criar.html.
 * Evento sem o campo é de Natal se tiver "Natal" no nome ou abrir em 24 ou 25 de dezembro; o resto é turma.
 */
window.ehNatal = (evento) => {
    if (!evento) return true;
    if (evento.tema) return evento.tema !== 'turma';
    if (/natal/i.test(evento.nome || '')) return true;
    const q = Date.parse(evento.dataAbertura);
    return Number.isFinite(q) && /^(24|25)\/12$/.test(new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }).format(new Date(q)));
};
window.temaDe = (evento) => (!ehNatal(evento) ? 'turma' : evento && evento.dataAbertura < '2026-12-26' ? 'festa' : 'noite');
window.TEMA = 'noite';
/** Verdadeiro nos dois visuais de massinha (festa e turma): retrospectiva, confete, mural vivo e vídeo 3D. */
window.FESTIVO = false;
window.aplicarTema = (evento) => {
    window.TEMA = temaDe(evento);
    window.FESTIVO = TEMA !== 'noite';
    document.documentElement.classList.toggle('festa', FESTIVO);
    document.documentElement.classList.toggle('grupo', TEMA === 'turma');
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', FESTIVO ? '#0b4a52' : '#0b1a14');
    if (FESTIVO) Object.assign(CAPSULA_MIDIA, TEMA === 'turma' ? CAPSULA_MIDIA_TURMA : CAPSULA_MIDIA_FESTA);
    return TEMA;
};
/** Escolhe a frase do tema: formal na noite, solta na festa. A turma usa a da festa, a não ser que tenha a sua. */
window.dizer = (noite, festa, turma = festa) => (TEMA === 'turma' ? turma : TEMA === 'festa' ? festa : noite);
/** Endereço da imagem no tema atual. */
window.imagem = (nome) => (TEMA === 'turma' ? { lata: 'img/t-lata.jpg', aberta: 'img/t-aberta.jpg', larga: 'img/t-larga.jpg', saude: 'img/fa-saude.jpg', amor: 'img/fa-amor.jpg', casa: 'img/t-fogos.jpg', virada: 'img/t-fogos.jpg', natal: 'img/t-perto.jpg', paz: 'img/t-perto.jpg' } : TEMA === 'festa' ? { lata: 'img/f-lata.jpg', aberta: 'img/f-aberta.jpg', saude: 'img/fa-saude.jpg', amor: 'img/fa-panetone.jpg', casa: 'img/fa-amor.jpg' }
    : { lata: 'img/lata.jpg', aberta: 'img/aberta.jpg', saude: 'img/a-saude.jpg', amor: 'img/a-amor.jpg', casa: 'img/a-casa.jpg' })[nome] || `img/${nome === 'larga' ? '' : 'a-'}${nome}.jpg`;

/** Confete da versão festiva. */
window.festejar = () => {
    if (!FESTIVO || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = innerWidth; c.height = innerHeight;
    c.style.cssText = 'position:fixed;inset:0;z-index:50;pointer-events:none';
    document.body.append(c);
    const cores = ['#ffd23f', '#ff5a3c', '#ff5fa2', '#2ed3c6', '#fff3d6', '#7ddc5a'];
    const p = Array.from({ length: Math.min(170, innerWidth / 5) }, (_, i) => ({ x: Math.random() * c.width, y: -Math.random() * c.height * .7 - 20, l: 7 + Math.random() * 9, a: 5 + Math.random() * 7,
        v: 2.2 + Math.random() * 3.4, d: Math.random() * 2 - 1, g: Math.random() * 6, r: .05 + Math.random() * .12, cor: cores[i % cores.length] }));
    const t0 = performance.now(), dura = 5200;
    (function quadro(t) {
        x.clearRect(0, 0, c.width, c.height);
        x.globalAlpha = Math.max(0, Math.min(1, (dura - (t - t0)) / 900));
        for (const f of p) { f.y += f.v; f.x += f.d + Math.sin(f.g) * .8; f.g += f.r; x.save(); x.translate(f.x, f.y); x.rotate(f.g); x.scale(1, Math.cos(f.g * 1.7)); x.fillStyle = f.cor; x.fillRect(-f.l / 2, -f.a / 2, f.l, f.a); x.restore(); }
        if (t - t0 < dura) requestAnimationFrame(quadro); else c.remove();
    })(t0);
};

/** Música e vídeo da abertura. Se algum não carregar, a página segue com as fotos. */
window.CAPSULA_MIDIA_FESTA = {
    video: 'https://d8j0ntlcm91z4.cloudfront.net/user_2waZwNCA8HrRlTOjeKdwXTdmW7Q/hf_20261223_184236_18b44c7b-bb3c-4be8-a23c-075085ac0995.mp4',
    musica: 'https://d8j0ntlcm91z4.cloudfront.net/user_2waZwNCA8HrRlTOjeKdwXTdmW7Q/hf_20261223_184238_98ee6647-7f32-4681-b189-e68c8678ba74.mp3'
};
window.CAPSULA_MIDIA_TURMA = {
    video: 'https://d2ol7oe51mr4n9.cloudfront.net/user_2waZwNCA8HrRlTOjeKdwXTdmW7Q/f4c8b52e-3d08-430f-83b5-a6a068a9b341.mp4',
    musica: 'https://d2ol7oe51mr4n9.cloudfront.net/user_2waZwNCA8HrRlTOjeKdwXTdmW7Q/5fad8abc-5183-4e13-b866-2a5eb0faa464.mp3'
};
window.CAPSULA_MIDIA = {
    video: 'https://d8j0ntlcm91z4.cloudfront.net/user_2waZwNCA8HrRlTOjeKdwXTdmW7Q/hf_20261223_153322_f8f22e07-8eca-444a-a81e-acc2296172fe.mp4',
    musica: 'https://d8j0ntlcm91z4.cloudfront.net/user_2waZwNCA8HrRlTOjeKdwXTdmW7Q/hf_20261223_153203_6bb1aa3b-a946-4225-99a2-83d7319659ff.mp3'
};
window.CapsulaSom = (function () {
    let faixa = null, querTocar = false, emSilencio = false, ctx = null;
    function preparar() {
        if (!faixa) { faixa = new Audio(window.CAPSULA_MIDIA.musica); faixa.loop = true; faixa.volume = 0.7; faixa.preload = 'auto'; }
        return faixa;
    }
    const aplicar = () => { if (querTocar && !emSilencio) preparar().play().catch(() => {}); else if (faixa) faixa.pause(); };
    return {
        preparar,
        tocar() { querTocar = true; aplicar(); },
        pausar() { querTocar = false; aplicar(); },
        /** TV: reveza a música festiva com a da noite, para não cansar em horas de festa. */
        alternarFaixas() { const f = preparar(), lista = [CAPSULA_MIDIA.musica, 'https://d8j0ntlcm91z4.cloudfront.net/user_2waZwNCA8HrRlTOjeKdwXTdmW7Q/hf_20261223_153203_6bb1aa3b-a946-4225-99a2-83d7319659ff.mp3']; let i = 0, vezes = 0; f.loop = false; f.onended = () => { if (++vezes % 3 === 0) { i = 1 - i; f.src = lista[i]; } f.currentTime = 0; aplicar(); }; },
        contexto() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; },
        /** Ritmo da retrospectiva: 0 é calmo (voz, carta), 5 é festa. */
        ritmo(n) { const f = preparar(); f.playbackRate = n ? .96 + n * .032 : .9; f.volume = n ? .5 + n * .09 : .28; },
        /** Batida de zabumba com um sininho que sobe a cada peça. Gerada na hora, sem arquivo. */
        tum(i = 0) {
            if (emSilencio || document.hidden) return;
            try {
                ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
                if (ctx.state === 'suspended') ctx.resume();
                const t = ctx.currentTime, nota = (f0, f1, dur, vol, tipo) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * .6); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur); };
                nota(165, 48, .26, .55, 'sine');
                const f = 523.25 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5) % 2);
                nota(f, f, .4, .12, 'triangle');
            } catch (e) { /* sem áudio, segue a festa */ }
        },
        alternar() { emSilencio = !emSilencio; aplicar(); return emSilencio; }
    };
})();

/* Quem não mandou foto ganha uma pintura, sempre a mesma para a mesma cápsula. */
window.arteDe = (id) => {
    if (TEMA === 'turma') return ['img/fa-amor.jpg', 'img/fa-saude.jpg', 'img/t-fogos.jpg'][[...String(id)].reduce((s, c) => s + c.charCodeAt(0), 0) % 3];
    if (TEMA === 'festa') return ['img/fa-amor.jpg', 'img/fa-saude.jpg', 'img/fa-panetone.jpg'][[...String(id)].reduce((s, c) => s + c.charCodeAt(0), 0) % 3];
    const artes = ['natal', 'virada', 'amor', 'saude', 'paz', 'casa'];
    return `img/a-${artes[[...String(id)].reduce((s, c) => s + c.charCodeAt(0), 0) % artes.length]}.jpg`;
};

/**
 * A próxima cápsula da mesma turma, para o convite do fim: a criada com "anterior" apontando para esta
 * ou a que tem o mesmo nome tirando o ano ("Acqua Bella 2025" e "Acqua Bella 2027"). Sem ela, não há convite.
 */
window.proximaEdicao = (eventos, id, agora) => {
    const base = (n) => String(n || '').normalize('NFD').replace(/[\u0300-\u036f\d]/g, '').toLowerCase().replace(/\W+/g, ' ').trim();
    const este = eventos?.[id];
    if (!este) return null;
    const achados = Object.entries(eventos).filter(([k, e]) => k !== id && e && !e.prazoDe && !e.arquivado && Date.parse(e.dataAbertura) > agora && !ehNatal(e) && (e.anterior === id || (base(e.nome) && base(e.nome) === base(este.nome))));
    achados.sort((a, b) => (b[1].anterior === id) - (a[1].anterior === id) || (a[1].dataAbertura < b[1].dataAbertura ? -1 : 1));
    return achados[0] ? { id: achados[0][0], ...achados[0][1] } : null;
};
