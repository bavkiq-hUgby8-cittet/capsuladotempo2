/**
 * O que a cápsula nova tem a mais: vídeo selfie, desenho com o dedo, escolhas rápidas, preços de hoje,
 * perguntas extras e o cofre (o conteúdo só pode ser lido depois da hora de abrir).
 * Serve ao site da família e ao das turmas. Usado por jogador.html (escrever) e capsula.html (abrir).
 */
window.Mais = (function () {
    const LIMITE = 20;               // segundos de vídeo
    const PRONTO_ATE = 12e6;         // até este tamanho o arquivo escolhido vai como está
    const PASTA = 'videos';
    const TIPOS_VIDEO = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
    const teste = () => !!window.bancoCapsula;

    function el(tag, dados = {}, ...filhos) {
        const e = document.createElement(tag);
        for (const [k, v] of Object.entries(dados)) { if (k === 'aoTocar') e.addEventListener('click', v); else if (k === 'classe') e.className = v; else if (v !== false && v != null) e.setAttribute(k, v); }
        e.append(...filhos.filter((f) => f != null)); return e;
    }
    const botao = (t, fn, classe = '') => el('button', { type: 'button', classe: `botao ${classe}`, aoTocar: fn }, t);

    /* ---------- vídeos guardados neste aparelho enquanto a cápsula não é lacrada ---------- */
    const caixa = () => new Promise((ok, nao) => { const p = indexedDB.open('capsula-video', 1); p.onupgradeneeded = () => p.result.createObjectStore('v'); p.onsuccess = () => ok(p.result); p.onerror = () => nao(p.error); });
    const memoria = {}; // se o aparelho não deixar guardar (aba anônima), vale enquanto a página estiver aberta
    async function local(modo, chave, blob) {
        try {
            const b = await caixa(), valor = blob && { bytes: await blob.arrayBuffer(), tipo: blob.type };
            const r = await new Promise((ok, nao) => { const s = b.transaction('v', modo === 'ler' ? 'readonly' : 'readwrite').objectStore('v'), p = modo === 'ler' ? s.get(chave) : modo === 'apagar' ? s.delete(chave) : s.put(valor, chave); p.onsuccess = () => ok(p.result); p.onerror = () => nao(p.error); });
            if (modo === 'apagar') delete memoria[chave];
            return modo === 'ler' ? (r ? new Blob([r.bytes], { type: r.tipo }) : memoria[chave] || null) : true;
        } catch (e) { if (modo === 'gravar') memoria[chave] = blob; else if (modo === 'apagar') delete memoria[chave]; return modo === 'ler' ? memoria[chave] || null : false; }
    }

    /* ---------- perguntas a mais ---------- */
    const TEXTOS = ['vicio', 'gratidao', 'deixar', 'novidade', 'pergunta'];
    /** Quem está com pressa responde só estas. */
    const RAPIDA = ['nome', 'foto', 'palavra', 'felicidade', 'desejos', 'previsao', 'video', 'mensagemPessoal', 'conferir'];
    /** Ordem das perguntas até 24/12/2026: serve para quem parou no meio continuar no mesmo lugar. */
    const ANTIGAS = ['nome', 'foto', 'palavra', 'felicidade', 'momento', 'riso', 'aprendizado', 'musica', 'fotos', 'premio', 'comida', 'pessoas', 'recado', 'desejos', 'conquista', 'lugar', 'promessa', 'previsao', 'natalOnde', 'atrasado', 'audio', 'mensagemPessoal', 'conferir'];
    const DUELOS = [['Praia', 'Serra'], ['Doce', 'Salgado'], ['Acordar cedo', 'Dormir tarde'], ['Festa', 'Sofá'], ['Café', 'Suco'], ['Falar', 'Ouvir']];
    const PRECOS = ['Litro da gasolina', 'Quilo da picanha', 'Refrigerante de 2 litros'];
    const quem = (q) => q.chave || q.tipo;
    function juntar(lista, { A, B, turma }) {
        const n = (natal, outra) => (turma ? outra : natal), passado = lista.find((q) => q.chave === 'palavra').bloco, palpites = lista.find((q) => q.chave === 'previsao').bloco;
        const novas = {
            aprendizado: [
                { bloco: passado, chave: 'vicio', tipo: 'linha', max: 60, titulo: n(`Qual foi o seu vício de ${A}?`, 'Qual é o seu vício do momento?'), dica: 'Uma série, um jogo, uma comida' },
                { bloco: passado, chave: 'gratidao', tipo: 'texto', titulo: n(`Quem merece um obrigado seu em ${A}?`, 'Quem merece um obrigado seu hoje?'), dica: 'Diga quem, e por quê' },
                { bloco: passado, chave: 'deixar', tipo: 'texto', titulo: n(`O que você quer deixar em ${A}?`, 'O que você quer deixar para trás?'), dica: 'Um hábito, uma preocupação, uma briga boba' }],
            fotos: [
                { bloco: 'Retrato de hoje', chave: 'duelo', tipo: 'duelo', titulo: 'Escolha rápido, sem pensar', sub: n('No ano que vem você vê se mudou.', 'Na abertura você vê se mudou.') },
                { bloco: 'Retrato de hoje', chave: 'precos', tipo: 'precos', titulo: 'Quanto está custando hoje?', sub: n('Pode chutar. No ano que vem dá para rir ou chorar.', 'Pode chutar. Na abertura dá para rir ou chorar.') }],
            atrasado: [
                { bloco: palpites, chave: 'novidade', tipo: 'texto', titulo: n(`Que novidade a família vai ter até o Natal de ${B}?`, 'Que novidade a turma vai ter até lá?'), dica: 'Uma mudança, um emprego, um casamento, um bichinho' },
                { bloco: palpites, chave: 'pergunta', tipo: 'linha', max: 140, titulo: n(`Uma pergunta para você responder em ${B}`, 'Uma pergunta para você responder na abertura'), dica: 'E aí, você já...?' }],
            audio: [
                { bloco: 'Para fechar', chave: 'desenho', tipo: 'desenho', titulo: 'Assine ou desenhe com o dedo', sub: 'Um coração, um rabisco, a sua assinatura de hoje.' }],
            mensagemPessoal: [
                { bloco: 'Para fechar', chave: 'video', tipo: 'video', titulo: 'Um vídeo para o eu do futuro', sub: `Até ${LIMITE} segundos, olhando para a câmera. Diga onde você está, quem está por perto e o que quer que dê certo.` }]
        };
        return lista.flatMap((q) => [q, ...(novas[q.chave] || [])]);
    }
    const nomes = { vicio: 'O vício do momento', gratidao: 'O meu obrigado', deixar: 'O que deixo para trás', duelo: 'Escolhas rápidas', precos: 'Quanto custa hoje', novidade: 'A novidade que vem', pergunta: 'A pergunta para mim', desenho: 'Meu desenho', video: 'O vídeo para o futuro' };
    const dinheiro = (t) => { t = (t || '').replace(/^[.,]+|[.,]+$/g, ''); if (!t) return ''; const m = t.match(/^(.*)[.,](\d{1,2})$/), n = m ? +`${m[1].replace(/\D/g, '')}.${m[2]}` : +t.replace(/\D/g, ''); return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    const tem = (k, v) => (k === 'duelo' ? !!v?.some(Boolean) : k === 'precos' ? !!v?.some((t) => (t || '').trim()) : null);
    /** Campos extras que entram na cápsula. O vídeo entra depois, já com o endereço dele. */
    const campos = (r) => ({
        duelo: tem('duelo', r.duelo) ? DUELOS.map(([a, b], i) => ({ a, b, escolha: r.duelo[i] || '' })).filter((d) => d.escolha) : null,
        precos: tem('precos', r.precos) ? PRECOS.map((oque, i) => ({ oque, valor: dinheiro(r.precos[i]) })).filter((p) => p.valor) : null,
        desenho: r.desenho || null
    });

    /* ---------- gravação ---------- */
    let camera = null, largar = null;
    /** Desliga a câmera e o que estiver em andamento. Chamado ao mudar de pergunta. */
    function sair() { largar?.(); largar = null; camera?.getTracks().forEach((t) => t.stop()); camera = null; document.body.classList.remove('filmando'); }
    const gravadorDe = (fluxo) => {
        const tipo = TIPOS_VIDEO.find((t) => MediaRecorder.isTypeSupported?.(t));
        return new MediaRecorder(fluxo, { ...(tipo && { mimeType: tipo }), videoBitsPerSecond: 2.4e6, audioBitsPerSecond: 96e3 });
    };
    const juntarPartes = (partes, g) => new Blob(partes, { type: ((g.mimeType || partes[0]?.type || 'video/mp4').split(';')[0]) });
    const medidas = (w, h) => { const e = Math.min(1, 1280 / Math.max(w, h), 720 / Math.min(w, h)); return [Math.round(w * e / 2) * 2, Math.round(h * e / 2) * 2]; };
    function retratoDe(v) {
        try { const w = v.videoWidth, h = v.videoHeight; if (!w) return ''; const e = 400 / Math.max(w, h), c = el('canvas', { width: Math.round(w * e), height: Math.round(h * e) }); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .7); } catch (e) { return ''; }
    }

    /** Refaz o vídeo escolhido: corta em 20 segundos e reduz para caber no envio. Toca uma vez enquanto prepara. */
    async function preparar(v, ini, dura, progresso) {
        const Ctx = window.AudioContext || window.webkitAudioContext, ctx = new Ctx();
        v.muted = false; v.loop = false;
        // dentro do toque da pessoa: libera o som e o play no iPhone
        const liberado = v.play(); ctx.resume();
        await liberado; v.pause();
        const fonte = ctx.createMediaElementSource(v), saida = ctx.createMediaStreamDestination(); fonte.connect(saida);
        await new Promise((ok) => { let f = false; const fim = () => { if (!f) { f = true; ok(); } }; v.addEventListener('seeked', fim, { once: true }); v.currentTime = ini; setTimeout(fim, 2500); });
        const [w, h] = medidas(v.videoWidth, v.videoHeight), c = el('canvas', { width: w, height: h }), x = c.getContext('2d');
        x.drawImage(v, 0, 0, w, h);
        const fluxo = c.captureStream(30); saida.stream.getAudioTracks().forEach((t) => fluxo.addTrack(t));
        const g = gravadorDe(fluxo), partes = []; let capa = '';
        g.ondataavailable = (e) => { if (e.data.size) partes.push(e.data); };
        const pronto = new Promise((ok, nao) => {
            let parado = false, ultimo = ini, desde = performance.now();
            const encerrar = (erro) => { if (parado) return; parado = true; clearInterval(vigia); v.pause(); largar = null; if (erro) { try { g.stop(); } catch (e) { /* já parou */ } nao(erro); } };
            g.onstop = () => { ctx.close().catch(() => {}); if (!partes.length) nao(new Error('vazio')); else ok(); };
            g.onerror = () => encerrar(new Error('gravador'));
            largar = () => encerrar(new Error('saiu'));
            const vigia = setInterval(() => {
                const t = v.currentTime; if (t !== ultimo) { ultimo = t; desde = performance.now(); }
                progresso(Math.min(1, (t - ini) / dura));
                if (!capa && t - ini > .7) capa = retratoDe(v);
                if (t - ini >= dura || v.ended) { encerrar(); setTimeout(() => { try { g.stop(); } catch (e) { /* já parou */ } }, 120); } else if (performance.now() - desde > 8000 || document.hidden) encerrar(new Error('parou'));
            }, 100);
            const quadro = () => { if (parado) return; x.drawImage(v, 0, 0, w, h); if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(quadro); else requestAnimationFrame(quadro); };
            quadro();
        });
        pronto.catch(() => {});
        g.start(1000); await v.play(); await pronto;
        return { blob: juntarPartes(partes, g), capa: capa || retratoDe(v), dura };
    }

    /* ---------- telas do formulário ---------- */
    /** c = { r, guardar, pintar, avisar, id } vem de jogador.html. */
    function telas(c) {
        const chave = () => `rascunho:${c.id}`;
        return {
            video() {
                const { r } = c, caixaV = el('div', { classe: 'selfie' });
                const mostrar = (...f) => caixaV.replaceChildren(...f.filter(Boolean));
                const limpar = () => document.querySelector('#cartao .erro')?.remove();
                const falhou = (t) => { inicio(); c.avisar(t); };
                async function aceitar(blob, dura, capa) {
                    if (!blob || blob.size < 15000) { falhou('O vídeo saiu vazio. Tente gravar de novo.'); return; }
                    await local('gravar', chave(), blob);
                    r.video = { dura: Math.min(LIMITE, Math.max(1, Math.round(dura))), tipo: blob.type, tam: blob.size, capa: capa || '' }; delete r.videoNome; c.guardar(); document.body.classList.remove('filmando'); if (caixaV.isConnected) previa(blob);
                }
                function previa(blob) {
                    const v = el('video', { controls: '', playsinline: '', preload: 'metadata', poster: r.video.capa || null, src: URL.createObjectURL(blob) });
                    v.setAttribute('aria-label', 'O seu vídeo');
                    mostrar(el('div', { classe: 'moldura' }, v), el('p', { classe: 'sub meio' }, `${r.video.dura} segundos, ${(blob.size / 1048576).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB. Assista antes de lacrar.`),
                        el('div', { classe: 'dupla' }, botao('Fazer de novo', () => { limpar(); inicio(); }, 'vazado'), botao('Tirar o vídeo', async () => { await local('apagar', chave()); r.video = null; c.guardar(); inicio(); }, 'vazado')));
                }
                function arquivo(texto, classe, naCamera) {
                    const i = el('input', { type: 'file', accept: 'video/*', capture: naCamera ? 'user' : null, 'aria-label': texto });
                    i.addEventListener('change', () => { const f = i.files[0]; i.value = ''; if (f) escolhido(f); });
                    return el('label', { classe: `botao arquivo ${classe}` }, texto, i);
                }
                function inicio() {
                    sair();
                    const grava = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
                    mostrar(grava ? botao('Ligar a câmera', ligar, 'largo') : arquivo('Gravar com a câmera', 'largo', true), arquivo('Escolher do aparelho', 'largo vazado'),
                        r.video ? el('button', { type: 'button', classe: 'pular', aoTocar: async () => { const b = await local('ler', chave()); if (b) previa(b); } }, 'Ficar com o vídeo que já fiz') : null);
                }
                async function ligar() {
                    limpar(); mostrar(el('p', { classe: 'sub meio' }, 'Ligando a câmera. Se o celular perguntar, toque em permitir.'));
                    let fluxo;
                    try { fluxo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } }, audio: { echoCancellation: true, noiseSuppression: true } }); }
                    catch (e) {
                        inicio(); // o aplicativo de câmera do celular costuma funcionar mesmo quando o navegador não deixa
                        caixaV.firstChild.replaceWith(arquivo('Gravar com a câmera do celular', 'largo', true));
                        c.avisar(e.name === 'NotFoundError' ? 'Não achei uma câmera neste aparelho. Você pode escolher um vídeo pronto.' : 'O navegador não liberou a câmera e o microfone. Permita nas configurações, use a câmera do celular ou escolha um vídeo pronto.'); return;
                    }
                    if (!caixaV.isConnected) { fluxo.getTracks().forEach((t) => t.stop()); return; }
                    camera = fluxo; aoVivo();
                }
                function aoVivo() {
                    const v = el('video', { playsinline: '', autoplay: '', muted: '', classe: 'espelho' }); v.muted = true; v.srcObject = camera; v.play().catch(() => {});
                    const conta = el('b', { classe: 'contagem', hidden: '' }), falta = el('span', { classe: 'falta' }, `${LIMITE} s`);
                    const b = el('button', { type: 'button', classe: 'disparo', 'aria-label': 'Começar a gravar' }, el('i'));
                    const nota = el('p', { classe: 'sub meio' }, 'Toque no botão vermelho e olhe para a câmera.');
                    document.body.classList.add('filmando'); // sem Continuar nem Pular na tela: um toque errado jogaria o vídeo fora
                    const chega = el('button', { type: 'button', classe: 'pular', aoTocar: inicio }, 'Desligar a câmera');
                    mostrar(el('div', { classe: 'moldura' }, v, conta, falta, b), nota, chega);
                    let g = null, contando = false;
                    b.addEventListener('click', async () => {
                        if (g) { if (Date.now() - g.ini > 1000) g.stop(); return; }
                        if (contando) return; contando = true; b.disabled = true; conta.hidden = false;
                        for (const n of [3, 2, 1]) { conta.textContent = n; await esperar(800); if (!camera || !v.isConnected) return; }
                        conta.hidden = true; b.disabled = false;
                        const partes = []; let capa = '', relogio;
                        try { g = gravadorDe(camera); } catch (e) { console.error(e); falhou('Este navegador não grava vídeo. Use a câmera do celular e depois escolha o vídeo.'); return; }
                        g.ini = Date.now();
                        const este = g; let fora = false;
                        este.ondataavailable = (e) => { if (e.data.size) partes.push(e.data); };
                        este.onstop = () => { clearInterval(relogio); const dura = (Date.now() - este.ini) / 1000; largar = null; if (fora) return; sair(); mostrar(el('p', { classe: 'sub meio' }, 'Guardando o seu vídeo...')); aceitar(juntarPartes(partes, este), dura, capa); };
                        este.onerror = () => { fora = true; falhou('A gravação parou no meio. Tente de novo.'); };
                        largar = () => { fora = true; clearInterval(relogio); try { este.stop(); } catch (e) { /* já parou */ } };
                        este.start(1000); b.classList.add('on'); b.setAttribute('aria-label', 'Parar a gravação'); nota.textContent = 'Gravando. Toque no botão para parar antes.'; chega.textContent = 'Cancelar';
                        relogio = setInterval(() => {
                            const s = (Date.now() - este.ini) / 1000; falta.textContent = `${Math.max(0, Math.ceil(LIMITE - s))} s`; b.style.setProperty('--p', Math.min(1, s / LIMITE));
                            if (!capa && s > 1) capa = retratoDe(v);
                            if (s >= LIMITE && este.state === 'recording') este.stop();
                        }, 100);
                    });
                }
                async function escolhido(f) {
                    limpar(); sair(); document.body.classList.add('filmando'); mostrar(el('p', { classe: 'sub meio' }, 'Abrindo o vídeo...'));
                    const v = el('video', { playsinline: '', preload: 'auto', controls: '' }); v.src = URL.createObjectURL(f);
                    const abriu = await new Promise((ok) => { v.addEventListener('loadeddata', () => ok(true), { once: true }); v.addEventListener('error', () => ok(false), { once: true }); setTimeout(() => ok(v.readyState > 0), 12000); v.load(); });
                    if (!abriu || !v.videoWidth) { falhou('Este navegador não conseguiu abrir esse vídeo. Tente outro ou grave por aqui.'); return; }
                    let total = v.duration; if (!Number.isFinite(total)) { v.currentTime = 1e6; await new Promise((ok) => { v.addEventListener('durationchange', ok, { once: true }); setTimeout(ok, 2500); }); total = Number.isFinite(v.duration) ? v.duration : LIMITE; v.currentTime = 0; }
                    if (total <= LIMITE + .6 && f.size <= PRONTO_ATE && /mp4|webm/.test(f.type)) { v.currentTime = Math.min(.8, total / 2); await esperar(350); aceitar(f, total, retratoDe(v)); return; }
                    let ini = 0; const dura = Math.min(LIMITE, total), longo = total > LIMITE + .6;
                    const faixa = longo ? el('input', { type: 'range', min: 0, max: Math.max(0, total - LIMITE).toFixed(1), step: .1, value: 0, 'aria-label': 'Onde o vídeo começa' }) : null;
                    faixa?.addEventListener('input', () => { ini = +faixa.value; v.pause(); v.currentTime = ini; });
                    const usar = botao(longo ? 'Usar estes 20 segundos' : 'Usar este vídeo', async () => {
                        const barra = el('i'), dizer = el('p', { classe: 'sub meio' }, 'Preparando o vídeo. Ele toca uma vez, deixe esta tela aberta.'); v.removeAttribute('controls');
                        mostrar(el('div', { classe: 'moldura' }, v), el('div', { classe: 'andamento' }, barra), dizer, el('button', { type: 'button', classe: 'pular', aoTocar: inicio }, 'Cancelar'));
                        try { const p = await preparar(v, ini, dura, (n) => { barra.style.width = `${n * 100}%`; }); await aceitar(p.blob, p.dura, p.capa); }
                        catch (e) { console.error(e); if (e.message === 'saiu') return; if (f.size <= 2e7 && !longo) { await aceitar(f, total, ''); return; } falhou(document.hidden || e.message === 'parou' ? 'A preparação parou no meio. Escolha de novo e deixe esta tela aberta.' : 'Não consegui preparar esse vídeo aqui. Tente um mais curto ou grave por aqui.'); }
                    }, 'largo');
                    mostrar(el('div', { classe: 'moldura' }, v), longo ? el('p', { classe: 'sub meio' }, `O vídeo tem ${Math.round(total)} segundos. Arraste para escolher onde começam os ${LIMITE}.`) : null, faixa, usar, el('button', { type: 'button', classe: 'pular', aoTocar: inicio }, 'Escolher outro'));
                }
                (async () => { if (r.video) { const b = await local('ler', chave()); if (b) { previa(b); return; } r.video = null; c.guardar(); } inicio(); })();
                return [caixaV];
            },
            desenho() {
                const { r } = c, W = 900, H = 600, t = el('canvas', { width: W, height: H, classe: 'quadro-dedo', role: 'img', 'aria-label': 'Espaço para desenhar com o dedo' }), x = t.getContext('2d');
                x.lineCap = x.lineJoin = 'round'; let cor = '#2b2620', ant = null; const passos = [];
                const papel = () => { x.fillStyle = '#fbf8f1'; x.fillRect(0, 0, W, H); };
                papel(); if (r.desenho) { const i = new Image(); i.onload = () => x.drawImage(i, 0, 0, W, H); i.src = r.desenho; }
                const onde = (e) => { const q = t.getBoundingClientRect(); return [(e.clientX - q.left) / q.width * W, (e.clientY - q.top) / q.height * H]; };
                const risco = (a, b) => { x.strokeStyle = cor; x.lineWidth = 9; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); };
                t.addEventListener('pointerdown', (e) => { e.preventDefault(); t.setPointerCapture(e.pointerId); if (passos.length > 14) passos.shift(); passos.push(x.getImageData(0, 0, W, H)); ant = onde(e); risco(ant, ant); });
                t.addEventListener('pointermove', (e) => { if (!ant) return; for (const m of e.getCoalescedEvents?.() || [e]) { const p = onde(m); risco(ant, p); ant = p; } });
                const fim = () => { if (!ant) return; ant = null; r.desenho = t.toDataURL('image/png'); c.guardar(); }; t.addEventListener('pointerup', fim); t.addEventListener('pointercancel', fim);
                const cores = el('div', { classe: 'tintas', role: 'group', 'aria-label': 'Cor' }, ...[['#2b2620', 'Preto'], ['#c23a50', 'Vermelho'], ['#1f6b4d', 'Verde'], ['#2b5fa8', 'Azul']].map(([k, nome]) => el('button', { type: 'button', style: `--k:${k}`, 'aria-label': nome, 'aria-pressed': String(k === cor), aoTocar: (e) => { cor = k; [...cores.children].forEach((o) => o.setAttribute('aria-pressed', String(o === e.currentTarget))); } })));
                return [t, el('div', { classe: 'barra-dedo' }, cores, botao('Desfazer', () => { const p = passos.pop(); if (p) { x.putImageData(p, 0, 0); r.desenho = passos.length ? t.toDataURL('image/png') : null; c.guardar(); } }, 'vazado'), botao('Limpar', () => { passos.length = 0; papel(); r.desenho = null; c.guardar(); }, 'vazado'))];
            },
            duelo() {
                const { r } = c; r.duelo ||= [];
                return [el('div', { classe: 'duelos' }, ...DUELOS.map((par, i) => { const linha = el('div', { role: 'group', 'aria-label': par.join(' ou ') }, ...par.map((o) => el('button', { type: 'button', 'aria-pressed': String(r.duelo[i] === o), aoTocar: (e) => { r.duelo[i] = r.duelo[i] === o ? '' : o; for (let k = 0; k < DUELOS.length; k++) r.duelo[k] ||= ''; [...linha.children].forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === r.duelo[i]))); c.guardar(); } }, o))); return linha; }))];
            },
            precos() {
                const { r } = c; r.precos ||= [];
                return PRECOS.map((o, i) => { const e = el('input', { type: 'text', inputmode: 'decimal', maxlength: 9, id: `preco-${i}`, placeholder: '0,00' }); e.value = r.precos[i] || ''; e.addEventListener('input', () => { r.precos[i] = e.value.replace(/[^\d.,]/g, ''); if (e.value !== r.precos[i]) e.value = r.precos[i]; for (let k = 0; k < PRECOS.length; k++) r.precos[k] ||= ''; c.guardar(); }); return el('div', { classe: 'campo preco' }, el('label', { for: `preco-${i}` }, o), el('span', {}, 'R$'), e); });
            }
        };
    }

    /* ---------- lacrar: vídeo primeiro, depois a cápsula ---------- */
    const codigo = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
    let pecaStorage = null;
    const carregarStorage = () => (firebase.storage ? Promise.resolve() : (pecaStorage ||= new Promise((ok, nao) => { const s = el('script', { src: 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage-compat.js' }); s.onload = ok; s.onerror = () => { pecaStorage = null; nao(new Error('storage')); }; document.head.append(s); })));
    async function enviar(blob, nome, progresso) {
        if (teste()) { await local('gravar', `guardado:${nome}`, blob); progresso(1); return `local:${nome}`; }
        await carregarStorage();
        const st = firebase.storage(); st.setMaxUploadRetryTime(240000);
        const ref = st.ref(`${PASTA}/${nome}`), url = `https://firebasestorage.googleapis.com/v0/b/${ref.bucket}/o/${encodeURIComponent(ref.fullPath)}?alt=media`;
        const jaFoi = () => ref.getMetadata().then((m) => m.size === blob.size, () => false);
        try { await new Promise((ok, nao) => { ref.put(blob, { contentType: blob.type }).on('state_changed', (s) => progresso(s.bytesTransferred / s.totalBytes), nao, ok); }); }
        catch (e) { if (!(await jaFoi())) throw e; } // a resposta se perdeu, mas o vídeo chegou
        return url;
    }
    const comPrazo = (p, ms) => Promise.race([p, new Promise((_, nao) => setTimeout(() => nao(new Error('demorou')), ms))]);
    /**
     * Guarda tudo. Pode ser chamado de novo com o mesmo rascunho depois de uma falha: o código da cápsula e o nome do
     * vídeo são os mesmos, então nada se repete. Fora do cofre ficam só o nome e as datas.
     */
    async function lacrar({ banco, r, capsula, evento, chave, progresso, semVideo }) {
        const id = r.id;
        const chegou = async () => (await comPrazo(banco.ref(`capsulas/${id}/dataAbertura`).once('value'), 30000)).val() === evento.dataAbertura;
        if (r.tentou && await chegou().catch(() => false)) return id;
        if (r.video && !semVideo) {
            const blob = await local('ler', `rascunho:${chave}`);
            if (!blob) { const e = new Error('sem vídeo'); e.video = true; throw e; }
            r.videoNome ||= `${codigo()}.${/webm/.test(blob.type) ? 'webm' : 'mp4'}`;
            try { capsula.video = { url: await enviar(blob, r.videoNome, progresso), tipo: blob.type, dura: r.video.dura, capa: r.video.capa || '' }; }
            catch (e) { e.video = true; throw e; }
        }
        progresso(null); r.tentou = true;
        if (teste()) await banco.ref(`capsulas/${id}`).set(capsula);
        else {
            const { eventoId, versao, edicao, nome, sobrenome, dataCriacao, dataAbertura, liberada, aberta, ...dentro } = capsula;
            await comPrazo(banco.ref().update({
                [`capsulas/${id}`]: { eventoId, versao: 3, edicao, nome, sobrenome, dataCriacao, dataAbertura, liberada, aberta, cofre: true },
                [`cofre/${id}`]: { ...dentro, eventoId, abre: Date.parse(dataAbertura) }
            }), 120000);
        }
        if (!(await chegou())) throw new Error('não conferiu');
        return id;
    }

    /* ---------- abrir ---------- */
    /** Junta o que estava no cofre. Antes da hora o banco recusa, e a cápsula segue só com o nome e a data. */
    async function abrirCofre(banco, id, cap) {
        if (!cap.cofre || cap.cofreAberto) return cap;
        const dentro = (await banco.ref(`cofre/${id}`).once('value')).val();
        return { ...dentro, ...cap, cofreAberto: true };
    }
    const enderecoVideo = async (url) => (url.startsWith('local:') ? URL.createObjectURL(await local('ler', `guardado:${url.slice(6)}`) || new Blob()) : url);

    /** Encaixa os capítulos novos na abertura: antes da carta, e o vídeo logo depois dela. x = { cap, ano, primeiro, festivo }. */
    function encaixar(caps, x) {
        const { cap } = x, f = x.festivo, art = (...n) => el('article', { classe: f ? 'r' : 'cap' }, ...n), h = (t) => el('h2', { classe: f ? 'bate' : '' }, t);
        const vira = (montar, cor) => (f ? { cor, ritmo: 1, toque: false, montar } : montar), antes = [], depois = [];
        if (cap.duelo?.length) antes.push(vira(() => art(h('Você ainda escolhe igual?'), el('p', { classe: f ? 'fala' : 'sub' }, 'Toque no que você escolheria hoje.'), el('div', { classe: 'duelos rever' }, ...cap.duelo.map((d) => {
            const nota = el('small', { 'aria-live': 'polite' }), linha = el('div', { role: 'group', 'aria-label': `${d.a} ou ${d.b}` }, ...[d.a, d.b].map((o) => el('button', { type: 'button', 'aria-pressed': 'false', aoTocar: (e) => { [...linha.children].forEach((b) => { b.setAttribute('aria-pressed', String(b === e.currentTarget)); b.classList.toggle('antes', b.textContent === d.escolha); }); nota.textContent = o === d.escolha ? 'Continua igual.' : `Mudou! Era ${d.escolha.toLowerCase()}.`; } }, o)));
            return el('section', {}, linha, nota);
        }))), ['#0f8f84', '#fffaf0', '#ffd23f']));
        if (cap.precos?.length) antes.push(vira(() => art(h('Naquele dia custava'), ...cap.precos.map((p) => el('section', { classe: 'preco-antigo' }, el('span', {}, p.oque), el('b', {}, `R$ ${p.valor}`))), el('p', { classe: f ? 'fala' : 'sub' }, 'E hoje, quanto está?')), ['#edc04b', '#23305c', '#d5311f']));
        if (cap.desenho) antes.push(vira(() => art(h('Isto saiu do seu dedo'), el('figure', { classe: 'instantanea dedo' }, el('img', { src: cap.desenho, alt: 'O desenho que você fez' }), el('figcaption', {}, `${x.primeiro}, ${x.ano}`))), ['#23305c', '#fffaf0', '#ffd23f']));
        if (cap.video?.url) depois.push(vira(() => {
            const v = el('video', { playsinline: '', preload: 'metadata', poster: cap.video.capa || null }), nota = el('p', { classe: f ? 'fala' : 'sub' }, 'Toque para se ver.');
            const b = el('button', { type: 'button', classe: 'tocar-video', 'aria-label': 'Ver o vídeo' }); b.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12-7.5z"/></svg>';
            enderecoVideo(cap.video.url).then((u) => { v.src = u; });
            b.addEventListener('click', () => { window.CapsulaSom?.pausar(); v.play().catch(() => {}); });
            v.addEventListener('play', () => { window.CapsulaSom?.pausar(); b.hidden = true; v.controls = true; nota.textContent = `Gravado em ${new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(cap.dataCriacao))}.`; });
            v.addEventListener('ended', () => { b.hidden = false; v.controls = false; window.CapsulaSom?.tocar(); window.festejar?.(); });
            v.addEventListener('error', () => { if (v.src) nota.textContent = 'Não consegui tocar o vídeo neste aparelho. Ele continua guardado; tente em outro celular.'; });
            const salvar = botao('Guardar no celular', async () => { salvar.disabled = true; try { const blob = await (await fetch(v.src)).blob(), a = new File([blob], `meu-video-de-${x.ano}.${/webm/.test(cap.video.tipo) ? 'webm' : 'mp4'}`, { type: cap.video.tipo }); if (navigator.canShare?.({ files: [a] })) await navigator.share({ files: [a] }); else el('a', { href: URL.createObjectURL(blob), download: a.name }).click(); } catch (e) { if (e.name !== 'AbortError') nota.textContent = 'Não consegui guardar agora. Tente de novo.'; } salvar.disabled = false; }, 'vazado');
            return art(h('E agora, você em pessoa'), el('div', { classe: 'moldura' }, v, b), nota, salvar);
        }, ['#06343a', '#fffaf0', '#ffd23f']));
        const fim = caps.length - 1; caps.splice(fim, 0, ...depois); caps.splice((cap.mensagemPessoal || '').trim() ? fim - 1 : fim, 0, ...antes);
        return caps;
    }

    return { LIMITE, TEXTOS, RAPIDA, ANTIGAS, quem, juntar, nomes, tem, campos, telas, sair, lacrar, abrirCofre, encaixar, apagar: (id) => local('apagar', `rascunho:${id}`), codigo };
})();
