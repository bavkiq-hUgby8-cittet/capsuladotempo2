/**
 * Dois visuais, mesma estrutura:
 *   noite = edição 2026 para 2027 (lata verde, clima de noite de Natal)
 *   festa = cápsulas de 2025, abertas em 25/12/2026 (massinha, colorida, brincalhona)
 */
window.temaDe = (evento) => (evento && evento.dataAbertura < '2026-12-26' ? 'festa' : 'noite');
window.TEMA = 'noite';
window.aplicarTema = (evento) => {
    window.TEMA = temaDe(evento);
    document.documentElement.classList.toggle('festa', TEMA === 'festa');
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', TEMA === 'festa' ? '#0b4a52' : '#0b1a14');
    if (TEMA === 'festa') Object.assign(CAPSULA_MIDIA, CAPSULA_MIDIA_FESTA);
    return TEMA;
};
/** Escolhe a frase do tema: formal na noite, solta na festa. */
window.dizer = (noite, festa) => (TEMA === 'festa' ? festa : noite);
/** Endereço da imagem no tema atual. */
window.imagem = (nome) => (TEMA === 'festa' ? { lata: 'img/f-lata.jpg', aberta: 'img/f-aberta.jpg', saude: 'img/fa-saude.jpg', amor: 'img/fa-panetone.jpg', casa: 'img/fa-amor.jpg' }
    : { lata: 'img/lata.jpg', aberta: 'img/aberta.jpg', saude: 'img/a-saude.jpg', amor: 'img/a-amor.jpg', casa: 'img/a-casa.jpg' })[nome];

/** Confete da versão festiva. */
window.festejar = () => {
    if (TEMA !== 'festa' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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
        alternarFaixas() { const f = preparar(), lista = [CAPSULA_MIDIA_FESTA.musica, 'https://d8j0ntlcm91z4.cloudfront.net/user_2waZwNCA8HrRlTOjeKdwXTdmW7Q/hf_20261223_153203_6bb1aa3b-a946-4225-99a2-83d7319659ff.mp3']; let i = 0, vezes = 0; f.loop = false; f.onended = () => { if (++vezes % 3 === 0) { i = 1 - i; f.src = lista[i]; } f.currentTime = 0; aplicar(); }; },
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
    if (TEMA === 'festa') return ['img/fa-amor.jpg', 'img/fa-saude.jpg', 'img/fa-panetone.jpg'][[...String(id)].reduce((s, c) => s + c.charCodeAt(0), 0) % 3];
    const artes = ['natal', 'virada', 'amor', 'saude', 'paz', 'casa'];
    return `img/a-${artes[[...String(id)].reduce((s, c) => s + c.charCodeAt(0), 0) % artes.length]}.jpg`;
};
