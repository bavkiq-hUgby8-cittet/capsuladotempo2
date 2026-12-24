/**
 * Cartaz animado para Stories e para mandar a alguém (versão festiva).
 * Tudo é montado dentro do celular: a foto não vai para nenhum outro serviço e o rosto não é alterado.
 * O filme é em 3D (cartaz3d.js); celular sem 3D cai no desenho em camadas daqui.
 * Sai um vídeo (ou uma imagem), nunca o link que abre a cápsula. Carta e pessoas começam desmarcadas.
 */
window.Cartaz = (function () {
    const L = 720, A = 1280;
    const fonte = (t) => `${t}px 'Titan One', sans-serif`;
    const puxa = (q) => { q = Math.max(0, Math.min(1, q)); return 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2; }; // chega com um pulinho
    const lim = (q) => Math.max(0, Math.min(1, q));
    let motor = null, versao = 0, pronto = null, melhorFoto = 0;
    let janela, tela, x, dados, imgs = {}, retrato = null, cenas = [], total = 0, quadro = 0, inicio = 0, gravando = null;

    const imagem = (url, livre) => new Promise((ok) => { const i = new Image(); if (livre) i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });
    /** A foto guardada na internet só entra no vídeo se o servidor deixar a página copiá-la. */
    async function buscarFoto(url) {
        const u = new URL(url, location.href);
        if (u.protocol === 'data:' || u.origin === location.origin) return imagem(url);
        u.searchParams.set('cartaz', '1'); // evita reaproveitar do cache a cópia sem permissão
        return imagem(u.href, true);
    }

    /* ---------- desenho ---------- */
    function cobrir(im, a, b, l, h, zoom = 1, fx = .5, fy = .5) {
        const w = im.naturalWidth || im.width, k = im.naturalHeight || im.height, e = Math.max(l / w, h / k) * zoom, sw = l / e, sh = h / e;
        x.drawImage(im, (w - sw) * fx, (k - sh) * fy, sw, sh, a, b, l, h);
    }
    function linhas(txt, max, corpo) {
        x.font = corpo;
        const out = []; let atual = '';
        for (const p of String(txt).split(/\s+/)) { const j = atual ? `${atual} ${p}` : p; if (x.measureText(j).width > max && atual) { out.push(atual); atual = p; } else atual = j; }
        return atual ? [...out, atual] : out;
    }
    function escreve(txt, y, tam, cor, q, { max = 620, giro = 0, corpo = fonte, entre = 1.1, maxLinhas = 6 } = {}) {
        let ls = linhas(txt, max, corpo(tam));
        while ((ls.length > maxLinhas || ls.some((l) => x.measureText(l).width > max)) && tam > 26) { tam -= 4; ls = linhas(txt, max, corpo(tam)); }
        const k = puxa(q);
        if (q <= 0) return y + ls.length * tam * entre;
        x.save(); x.translate(L / 2, y); x.rotate(giro + (1 - lim(q * 1.6)) * -.12); x.scale(k * (1 + (1 - lim(q * 2)) * .8), k * (1 + (1 - lim(q * 2)) * .8));
        x.globalAlpha *= lim(q * 4); x.fillStyle = cor; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = corpo(tam);
        ls.forEach((l, i) => x.fillText(l, 0, (i - (ls.length - 1) / 2) * tam * entre));
        x.restore();
        return y + ls.length * tam * entre;
    }
    const CONF = Array.from({ length: 70 }, (_, i) => ({ x: (i * 137.5) % L, f: (i * 0.618) % 1, v: 150 + (i * 53) % 170, g: i, c: ['#ffd23f', '#ff5a3c', '#ff5fa2', '#2ed3c6', '#fff3d6'][i % 5], l: 9 + i % 9 }));
    function confete(t, forca = 1) {
        for (const c of CONF.slice(0, 70 * forca)) { const y = ((c.f * (A + 80) + t * c.v) % (A + 80)) - 40; x.save(); x.translate(c.x + Math.sin(t * 2 + c.g) * 26, y); x.rotate(t * 3 + c.g); x.scale(1, Math.cos(t * 5 + c.g)); x.fillStyle = c.c; x.fillRect(-c.l / 2, -c.l / 3, c.l, c.l * .66); x.restore(); }
    }
    /** Passinho de massinha: 9 poses por segundo. */
    function redondo(im, cx, cy, raio, t, zoom, fx, fy) {
        const p = Math.floor(t * 9) / 9;
        x.save(); x.translate(cx, cy - Math.abs(Math.sin(p * 5)) * 16); x.rotate(Math.sin(p * 5) * .07);
        x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(0, 0, raio + 13, 0, 7); x.fill();
        x.beginPath(); x.arc(0, 0, raio, 0, 7); x.clip(); if (im) cobrir(im, -raio, -raio, raio * 2, raio * 2, zoom, fx, fy); x.restore();
    }
    const fundo = (cor) => { x.fillStyle = cor; x.fillRect(0, 0, L, A); };

    function roteiro2d() {
        const d = dados, quer = (n) => janela.querySelector(`[name=${n}]`)?.checked, c = [];
        c.push([2.6, (t) => { fundo('#d5311f'); confete(t, .6); redondo(imgs.lata, L / 2, 500, 235, t, 2.05, .46, .64); escreve('Abri a minha', 860, 78, '#fffaf0', (t - .3) * 2); escreve('cápsula do tempo!', 960, 78, '#ffd23f', (t - .7) * 2, { max: 660 }); }]);
        const figura = quer('foto') ? retrato : arteDela;
        if (figura) c.push([4.2, (t) => {
            fundo('#0b4a52'); x.save(); x.globalAlpha = .33; cobrir(figura, -40, -40, L + 80, A + 80, 1.1 + t * .03); x.restore(); x.fillStyle = 'rgba(11,74,82,.5)'; x.fillRect(0, 0, L, A);
            confete(t, .5);
            const k = puxa(t * 1.6), v = Math.sin(t * 1.3);
            x.save(); x.translate(L / 2, 590); x.rotate(v * .035 - .02); x.scale(k * (1 - Math.abs(v) * .035), k); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; x.shadowOffsetY = 18;
            x.fillStyle = '#fbf8f1'; x.fillRect(-285, -315, 570, 690); x.shadowColor = 'transparent';
            x.beginPath(); x.rect(-255, -285, 510, 510); x.clip(); cobrir(figura, -255, -285, 510, 510, 1.02 + t * .035);
            const b = -500 + ((t * 520) % 2100), g = x.createLinearGradient(b, -285, b + 260, 225); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-255, -285, 510, 510); x.restore();
            x.save(); x.translate(L / 2, 590); x.rotate(v * .035 - .02); x.scale(k * (1 - Math.abs(v) * .035), k); x.fillStyle = '#23305c'; x.textAlign = 'center'; x.textBaseline = 'middle'; let tam = 58; do { x.font = `700 ${tam}px Kalam, cursive`; tam -= 3; } while (x.measureText(`${d.nome}, ${d.ano}`).width > 500 && tam > 24); x.fillText(`${d.nome}, ${d.ano}`, 0, 302); x.restore();
            escreve(dela && quer('foto') ? 'Olha eu aqui!' : `Guardei em ${d.ano}`, 1090, 76, '#ffd23f', (t - .8) * 2);
        }]);
        const palavra = (d.cap.perguntas?.palavra || '').trim();
        if (quer('palavra') && palavra) c.push([2.9, (t) => {
            fundo('#0f8f84'); x.save(); x.globalAlpha = .14; x.fillStyle = '#fff'; x.translate(L / 2, A / 2); x.rotate(-.16); x.font = fonte(150); x.textAlign = 'left';
            const f = `${palavra}  `, w = Math.max(60, x.measureText(f).width); for (let i = -6; i < 7; i++) { const off = ((t * 90 * (i % 2 ? 1 : -1)) % w + w) % w; for (let a = -L - w; a < L + w; a += w) x.fillText(f, a + off, i * 170); } x.restore();
            escreve(`Minha palavra em ${d.ano} era`, 470, 46, '#fffaf0', t * 2); escreve(palavra, 650, 170, '#ffd23f', (t - .6) * 2, { max: 640, maxLinhas: 3 });
        }]);
        const lista = (titulo, itens, cor, letra, im) => c.push([2 + Math.min(itens.length, 5) * .42, (t) => {
            fundo(cor); redondo(im, L / 2, 285, 175, t, 1.02, .5, .5); escreve(titulo, 560, 62, letra, t * 2, { maxLinhas: 2 });
            const pal = [['#d5311f', '#fff'], ['#0b4a52', '#fff'], ['#fffaf0', '#23305c'], ['#e8407f', '#fff'], ['#23305c', '#fff']];
            itens.slice(0, 5).forEach((v, i) => {
                const q = (t - .7 - i * .38) * 2.4; if (q <= 0) return; const k = puxa(q), y = 700 + i * 98; let tam = 50; x.font = fonte(tam); while (x.measureText(v).width > 560 && tam > 22) x.font = fonte(tam -= 2);
                const w = x.measureText(v).width + 60; x.save(); x.translate(L / 2 + (1 - k) * (i % 2 ? 700 : -700), y); x.rotate(i % 2 ? .025 : -.025); x.fillStyle = pal[i % 5][0]; x.beginPath(); x.roundRect(-w / 2, -39, w, 78, 18); x.fill(); x.fillStyle = pal[i % 5][1]; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(v, 0, 3); x.restore();
            });
        }]);
        if (quer('desejos') && d.cap.desejos?.length) lista(`Em ${d.ano} eu pedi`, d.cap.desejos, '#edc04b', '#23305c', imgs.saude);
        if (quer('pessoas') && d.cap.pessoas?.length) lista('Quem eu queria por perto', d.cap.pessoas, '#3fa0b0', '#0a2f36', imgs.amor);
        const carta = (d.cap.mensagemPessoal || '').trim().replace(/\s+/g, ' ');
        if (quer('carta') && carta) { const curta = carta.length > 150 ? `${carta.slice(0, 150).replace(/\s\S*$/, '')}...` : carta;
            c.push([5, (t) => { fundo('#123c5a'); escreve('Um pedaço da minha carta', 330, 54, '#ffd23f', t * 2, { maxLinhas: 2 }); x.save(); x.globalAlpha = lim((t - .5) * 2); x.fillStyle = '#fff3d6'; x.fillRect(50, 450, 620, 520); x.restore(); escreve(curta, 710, 48, '#23305c', (t - .7) * 2, { max: 540, corpo: (n) => `${n}px Kalam, cursive`, entre: 1.3, maxLinhas: 7 }); }]); }
        const fecho = fechoDe(d);
        c.push([3.6, (t) => {
            fundo('#06343a'); if (imgs.fogos) cobrir(imgs.fogos, 0, 0, L, A, 1.02 + t * .02, .5, .3); const g = x.createLinearGradient(0, 330, 0, 760); g.addColorStop(0, 'rgba(6,52,58,0)'); g.addColorStop(1, 'rgba(6,52,58,.97)'); x.fillStyle = g; x.fillRect(0, 330, L, A); confete(t, 1);
            escreve(fecho[0], 740, 52, '#fffaf0', t * 2); escreve(fecho[1], 840, 92, '#ffd23f', (t - .5) * 2, { max: 660, maxLinhas: 2 }); escreve(TEMA === 'turma' ? fecho[2] : 'Escreva a sua neste Natal e abra no próximo.', 985, 44, '#fffaf0', (t - 1) * 2, { maxLinhas: 2 });
        }]);
        cenas = c; total = c.reduce((s, [n]) => s + n, 0);
    }
    function pintar(t) {
        if (motor) { motor.pintar(t); return; }
        let i = 0; while (i < cenas.length - 1 && t >= cenas[i][0]) t -= cenas[i++][0];
        x.globalAlpha = 1; cenas[i][1](t);
        if (i && t < .16) { x.fillStyle = `rgba(255,250,240,${(.16 - t) * 4})`; x.fillRect(0, 0, L, A); }
    }
    /** As três linhas do fim do filme. Na turma, o nome dela, ou a próxima cápsula se já existir. */
    function fechoDe(d) {
        if (TEMA !== 'turma') return ['Agora é a vez da cápsula', '2026 para 2027', 'Escreva a sua neste Natal'];
        const p = window.CAPSULA_PROXIMA;
        return p ? ['Agora é a vez da próxima', p.nome, `Abre em ${CapsulaTempo.formatarData(p.dataAbertura)}`] : ['Aberta com a turma', d.evento?.nome || 'Cápsula do Tempo', 'O que você guardaria na sua?'];
    }
    const quer = (n) => !!janela.querySelector(`[name=${n}]`)?.checked;
    /** Refaz o filme com o que está marcado. Tenta o palco 3D; se o aparelho não der conta, usa o desenho em camadas. */
    function roteiro() {
        const d = dados, p = d.cap.perguntas || {}, carta = (d.cap.mensagemPessoal || '').trim().replace(/\s+/g, ' ');
        motor = null;
        if (window.THREE && window.Palco3D && !Palco3D.falhou) {
            try {
                motor = Palco3D.montar({ fecho: fechoDe(d), baloes: TEMA === 'turma', foto: quer('foto') ? retrato : arteDela, dela: dela && quer('foto'), nome: d.nome, ano: d.ano, palavra: quer('palavra') ? (p.palavra || '').trim() : '', desejos: quer('desejos') ? d.cap.desejos : null, pessoas: quer('pessoas') ? d.cap.pessoas : null,
                    carta: quer('carta') && carta ? (carta.length > 150 ? `${carta.slice(0, 150).replace(/\s\S*$/, '')}...` : carta) : '' });
                total = motor.total; melhorFoto = motor.melhor;
                motor.pintar(.01);
            } catch (e) { console.error(e); Palco3D.falhou = true; motor = null; }
        }
        if (!motor) { roteiro2d(); melhorFoto = cenas.length > 2 ? cenas[0][0] + cenas[1][0] - .3 : 2.3; }
        const nova = motor ? motor.tela : (tela2d ||= Object.assign(document.createElement('canvas'), { width: L, height: A }));
        if (!motor) x = nova.getContext('2d');
        if (nova !== tela) { tela = nova; tela.setAttribute('role', 'img'); tela.setAttribute('aria-label', 'Prévia do seu vídeo'); janela.querySelector('.previa').replaceChildren(tela); }
    }
    const imagemLata = () => (TEMA === 'turma' ? 'img/t-lata.jpg' : 'img/f-lata.jpg');
    let tela2d = null, dela = false, arteDela = null, ultimo = 0;
    function rodar(agora) {
        quadro = requestAnimationFrame(rodar);
        if (!janela.isConnected) { parar(); return; }
        // 30 quadros por segundo bastam e deixam folga para o aparelho gravar
        if (agora - ultimo < 29) return;
        ultimo = agora;
        const t = (agora - inicio) / 1000;
        if (gravando) { progresso(lim(t / total)); if (t >= total) { pintar(total - .01); gravando.parar(); return; } pintar(Math.max(0, t)); return; }
        if (!document.hidden) pintar(Math.max(0, t) % total);
    }
    function parar() { cancelAnimationFrame(quadro); quadro = 0; versao++; gravando?.parar(true); }

    /* ---------- gravação: acontece sozinha, na primeira vez que a prévia passa ---------- */
    let ctx = null, musica = null;
    async function trilha() {
        ctx = CapsulaSom.contexto();
        // Som parado (ninguém tocou na tela ainda, ou o aparelho cortou) estraga a gravação: melhor gravar sem ele
        if (ctx.state !== 'running') await Promise.race([Promise.resolve(ctx.resume()).catch(() => {}), new Promise((ok) => setTimeout(ok, 800))]);
        if (ctx.state !== 'running') throw new Error('som parado');
        musica = musica || await ctx.decodeAudioData(await (await fetch(CAPSULA_MIDIA.musica)).arrayBuffer());
        const s = ctx.createBufferSource(), g = ctx.createGain(), saida = ctx.createMediaStreamDestination();
        s.buffer = musica; s.loop = true; s.connect(g).connect(saida);
        // As batidas acompanham o que entra na tela
        const bate = (q, i) => { const o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.setValueAtTime(170, q); o.frequency.exponentialRampToValueAtTime(45, q + .16); v.gain.setValueAtTime(.7, q); v.gain.exponentialRampToValueAtTime(.001, q + .28); o.connect(v).connect(saida); o.start(q); o.stop(q + .3); };
        return { faixa: saida.stream.getAudioTracks()[0], tocar: () => { const a = ctx.currentTime; s.start(); g.gain.setValueAtTime(.85, a); g.gain.setValueAtTime(.85, a + total - 1); g.gain.linearRampToValueAtTime(0, a + total); (motor?.batidas || []).forEach((b, i) => bate(a + Math.max(0, b), i)); }, fim: () => { try { s.stop(); } catch (e) { /* já parou */ } } };
    }
    const TIPOS = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    async function gravar(semSom) {
        const minha = ++versao;
        gravando?.parar(true); pronto = null; estado('fazendo');
        const tipo = window.MediaRecorder && tela.captureStream && TIPOS.find((t) => MediaRecorder.isTypeSupported(t));
        if (!tipo) { inicio = performance.now(); await fotografar(); aviso('Este navegador não grava vídeo, então fiz uma imagem.'); return; }
        let som = null; try { if (!semSom) som = await trilha(); } catch (e) { console.error(e); }
        if (minha !== versao) { som?.fim(); return; }
        const fluxo = tela.captureStream(30); if (som) fluxo.addTrack(som.faixa);
        const rec = new MediaRecorder(fluxo, { mimeType: tipo, videoBitsPerSecond: 6e6, audioBitsPerSecond: 128000 }), partes = [];
        rec.ondataavailable = (e) => { if (e.data.size) partes.push(e.data); };
        const fim = new Promise((ok) => { rec.onstop = ok; });
        let parado = false, cancelado = false;
        const encerrar = (cancela) => { if (parado) return; parado = true; cancelado = !!cancela; if (rec.state !== 'inactive') rec.stop(); som?.fim(); };
        const sumiu = () => { if (document.hidden) encerrar(true); };
        document.addEventListener('visibilitychange', sumiu);
        const esperado = total;
        gravando = { parar: encerrar }; inicio = performance.now(); pintar(0); rec.start(500); som?.tocar();
        await fim;
        document.removeEventListener('visibilitychange', sumiu);
        if (gravando?.parar === encerrar) gravando = null;
        fluxo.getTracks().forEach((f) => f.stop());
        if (minha !== versao) return;
        inicio = performance.now();
        if (cancelado || !partes.length) { estado('refazer'); return; }
        const mp4 = tipo.includes('mp4'), mime = mp4 ? 'video/mp4' : 'video/webm';
        pronto = new File([new Blob(partes, { type: mime })], `minha-capsula-do-tempo.${mp4 ? 'mp4' : 'webm'}`, { type: mime });
        // Se o aparelho engoliu parte do filme, tenta de novo uma vez; na segunda, entrega a imagem.
        const durou = await duracao(pronto);
        if (minha !== versao) return;
        if (durou && durou < esperado * .85) { console.warn('vídeo incompleto', durou, esperado); if (!repetiu) { repetiu = true; return gravar(true); } await fotografar(); aviso('Seu aparelho não deu conta do vídeo, então fiz uma imagem.'); return; }
        estado('pronto');
    }
    let repetiu = false;
    const duracao = (f) => new Promise((ok) => { const v = document.createElement('video'), u = URL.createObjectURL(f), fim = (n) => { URL.revokeObjectURL(u); ok(n); }; v.preload = 'metadata'; v.muted = true; v.onloadedmetadata = () => fim(Number.isFinite(v.duration) ? v.duration : 0); v.onerror = () => fim(0); setTimeout(() => fim(0), 4000); v.src = u; });
    /** Imagem parada: o filme congelado no melhor momento. */
    const congelar = () => new Promise((ok) => { pintar(melhorFoto); tela.toBlob((b) => ok(b && new File([b], 'minha-capsula-do-tempo.jpg', { type: 'image/jpeg' })), 'image/jpeg', .93); });
    async function fotografar() { pronto = await congelar(); estado(pronto ? 'pronto' : 'refazer'); }

    /* ---------- painel ---------- */
    const aviso = (t) => { janela.querySelector('.aviso').textContent = t; };
    const progresso = (q) => { const b = janela.querySelector('.principal'); b.style.setProperty('--q', `${Math.round(q * 100)}%`); b.querySelector('span').textContent = `Preparando seu vídeo: ${Math.round(q * 100)}%`; };
    function estado(e) {
        const b = janela.querySelector('.principal'), t = b.querySelector('span');
        b.classList.toggle('fazendo', e === 'fazendo');
        b.disabled = e === 'fazendo';
        if (e === 'fazendo') progresso(0);
        if (e === 'pronto') { t.textContent = navigator.canShare?.({ files: [pronto] }) ? 'Compartilhar' : `Salvar ${pronto.type.startsWith('image') ? 'a imagem' : 'o vídeo'}`; aviso(navigator.canShare?.({ files: [pronto] }) ? 'Vai para Stories, WhatsApp ou onde você quiser.' : 'Depois de salvar, mande pelo aplicativo que preferir.'); }
        if (e === 'refazer') { t.textContent = 'Fazer o vídeo'; aviso('O vídeo parou no meio. Toque para fazer de novo, com esta tela aberta.'); }
    }
    function salvar(f) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
    async function mandar(f) {
        if (!navigator.canShare?.({ files: [f] })) { salvar(f); return; }
        try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') { salvar(f); aviso('O celular não abriu o compartilhar. Salvei na galeria ou nos downloads.'); } }
    }
    /** Traz as peças do 3D só quando alguém chega ao fim da cápsula. */
    const trazer = () => window.THREE ? Promise.resolve() : (trazer.p ||= new Promise((ok) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; s.onload = ok; s.onerror = ok; document.head.append(s); }));

    /** Devolve o painel pronto para entrar na última tela. */
    function painel(d) {
        parar(); dados = d;
        const p = d.cap.perguntas || {}, op = [['foto', 'Foto', true, true], ['palavra', 'Minha palavra', !!p.palavra, true], ['desejos', 'O que eu pedi', !!d.cap.desejos?.length, true], ['pessoas', 'Quem eu queria por perto', !!d.cap.pessoas?.length, false], ['carta', 'Um pedaço da carta', !!d.cap.mensagemPessoal, false]];
        janela = document.createElement('section'); janela.className = 'cartaz';
        janela.innerHTML = `<div class="previa"><p>Montando seu vídeo...</p></div>
            <button class="botao largo principal fazendo" type="button" disabled><span>Preparando seu vídeo</span></button><p class="aviso" role="status"></p>
            <details><summary>Escolher o que aparece</summary><fieldset><legend class="so-leitor">O que aparece no vídeo</legend>${op.filter((o) => o[2]).map(([n, r, , m]) => `<label><input type="checkbox" name="${n}" ${m ? 'checked' : ''}> ${r}</label>`).join('')}</fieldset>
            <label class="linkado trocar"><span>Usar outra foto</span><input type="file" accept="image/*"></label></details>
            <div class="miudos"><button class="linkado guardar" type="button">Salvar no celular</button><button class="linkado so-imagem" type="button">Só a imagem</button>${window.CAPSULA_CONVITE ? `<button class="linkado convite" type="button">${window.CAPSULA_PROXIMA ? 'Copiar convite' : 'Copiar convite de 2027'}</button>` : ''}</div>`;
        tela = null;
        const refazer = () => { repetiu = false; roteiro(); return gravar(false).catch((e) => { console.error(e); gravando = null; estado('refazer'); }); };
        janela.querySelectorAll('fieldset input').forEach((i) => i.addEventListener('change', refazer));
        janela.querySelector('.principal').addEventListener('click', () => pronto ? mandar(pronto) : refazer());
        janela.querySelector('.guardar').addEventListener('click', () => pronto ? salvar(pronto) : aviso('Só mais um pouquinho, o vídeo está ficando pronto.'));
        janela.querySelector('.so-imagem').addEventListener('click', async () => { if (gravando) { aviso('Espere o vídeo terminar e toque de novo.'); return; } const f = await congelar(); if (f) mandar(f); });
        janela.querySelector('.convite')?.addEventListener('click', async (e) => { const l = new URL(CAPSULA_CONVITE, location.href).href, b = e.currentTarget; try { await navigator.clipboard.writeText(window.CAPSULA_PROXIMA ? `Faça a sua cápsula do tempo: ${CAPSULA_PROXIMA.nome}. Ela abre em ${CapsulaTempo.formatarData(CAPSULA_PROXIMA.dataAbertura)}: ${l}` : `Faça a sua cápsula do tempo de 2026 para 2027. Ela abre no Natal que vem: ${l}`); b.textContent = 'Convite copiado'; } catch (err) { prompt('Copie o convite:', l); } });
        janela.querySelector('input[type=file]').addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; const im = await imagem(URL.createObjectURL(f)); if (!im) { aviso('Não consegui abrir essa foto.'); return; } retrato = im; dela = true; janela.querySelector('[name=foto]').checked = true; refazer(); aviso('A foto trocou só no vídeo. A cápsula não muda.'); });
        const esta = janela;
        (async () => {
            const [lata, saude, amor, fogos, foto] = await Promise.all([...[imagemLata(), 'img/fa-saude.jpg', 'img/fa-amor.jpg', 'img/f-fogos.jpg'].map((u) => imagem(u)), buscarFoto(d.foto), trazer(), document.fonts?.load?.("40px 'Titan One'"), document.fonts?.load?.('700 40px Kalam'), document.fonts?.load?.('400 40px Kalam')]);
            if (janela !== esta) return;
            imgs = { lata, saude, amor, fogos }; arteDela = await imagem(arteDe(d.cap.id || d.nome)); retrato = foto || arteDela; dela = !!foto && d.temFoto;
            if (!foto || !d.temFoto) aviso('Quer a sua foto no vídeo? Toque em Escolher o que aparece.');
            roteiro(); inicio = performance.now(); quadro = requestAnimationFrame(rodar);
            await refazer();
        })().catch((e) => { console.error(e); estado('refazer'); });
        return janela;
    }
    return { painel, parar, arquivo: () => pronto };
})();
