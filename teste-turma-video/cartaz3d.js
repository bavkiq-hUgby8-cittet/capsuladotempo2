/**
 * Palco 3D do vídeo de Stories: a lata pula, abre, e a foto sai de dentro girando.
 * Tudo depende só do tempo t, então a prévia, a gravação e a imagem saem iguais.
 * A foto é uma textura numa moldura de verdade: luz, reflexo e profundidade, sem mexer no rosto.
 */
window.Palco3D = (function () {
    const L = 720, A = 1280;
    let R, cena, cam, env, base;
    const lim = (q) => Math.max(0, Math.min(1, q));
    const suave = (q) => { q = lim(q); return q * q * (3 - 2 * q); };
    const pulo = (q) => { q = lim(q); return 1 + 2.4 * (q - 1) ** 3 + 1.4 * (q - 1) ** 2; };
    const quica = (q) => { q = lim(q); const n = 7.5625, d = 2.75; if (q < 1 / d) return n * q * q; if (q < 2 / d) return n * (q -= 1.5 / d) * q + .75; if (q < 2.5 / d) return n * (q -= 2.25 / d) * q + .9375; return n * (q -= 2.625 / d) * q + .984375; };
    const sorte = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

    const tela2d = (l, a) => { const c = document.createElement('canvas'); c.width = l; c.height = a; return [c, c.getContext('2d')]; };
    const textura = (c) => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };

    // As cores são escritas como na tela; a luz trabalha em escala linear.
    const tinta = (c) => new THREE.Color(c).convertSRGBToLinear();

    function preparar() {
        if (R) return;
        R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
        R.setPixelRatio(1); R.setSize(L, A, false); R.outputEncoding = THREE.sRGBEncoding;
        cam = new THREE.PerspectiveCamera(35, L / A, .1, 60);
        // Estúdio com janelas de luz: é o que dá o brilho na moldura, nas bolas e na lata.
        const est = new THREE.Scene(); est.background = tinta('#6b7680');
        [['#ffffff', 3.4, -3, 4, 3, 2.5, 5], ['#ffe2a8', 2.6, 4, 2, 2, 2, 4], ['#8fe8ff', 2.5, 0, -4, 4, 6, 1.5], ['#ff9ac4', 2.5, 4, 0, -4, 3, 3]].forEach(([c, f, a, b, d, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .2), new THREE.MeshBasicMaterial({ color: tinta(c).multiplyScalar(f) })); m.position.set(a, b, d); m.lookAt(0, 0, 0); est.add(m); });
        env = new THREE.PMREMGenerator(R).fromScene(est, .05).texture;
        // Digital de massinha
        const [n, nx] = tela2d(256, 256); nx.fillStyle = '#808080'; nx.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 900; i++) { const v = 100 + sorte(i, 4) * 70; nx.fillStyle = `rgba(${v},${v},${v},.35)`; nx.beginPath(); nx.ellipse(sorte(i) * 256, sorte(i, 2) * 256, 3 + sorte(i, 3) * 9, 2 + sorte(i, 5) * 5, sorte(i, 6) * 3, 0, 7); nx.fill(); }
        base = new THREE.CanvasTexture(n); base.wrapS = base.wrapT = THREE.RepeatWrapping;
    }
    const massa = (cor, extra) => new THREE.MeshStandardMaterial({ color: tinta(cor), roughness: .48, metalness: 0, bumpMap: base, bumpScale: .012, ...extra });
    const lustro = (cor, extra) => new THREE.MeshPhysicalMaterial({ color: tinta(cor), roughness: .22, clearcoat: 1, clearcoatRoughness: .12, ...extra });
    function malha(g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
    function retangulo(l, a, r) { const s = new THREE.Shape(), x = -l / 2, y = -a / 2; s.moveTo(x + r, y); s.lineTo(x + l - r, y); s.quadraticCurveTo(x + l, y, x + l, y + r); s.lineTo(x + l, y + a - r); s.quadraticCurveTo(x + l, y + a, x + l - r, y + a); s.lineTo(x + r, y + a); s.quadraticCurveTo(x, y + a, x, y + a - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
    const chapa = (forma, fundo, b = .02) => new THREE.ExtrudeGeometry(forma, { depth: fundo, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 });

    /* ---------- a lata ---------- */
    function fazerLata() {
        const g = new THREE.Group(), verm = '#d8301f', amar = '#ffc928';
        const [c, x] = tela2d(1024, 256); x.fillStyle = verm; x.fillRect(0, 0, 1024, 256); x.fillStyle = amar;
        for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { x.beginPath(); x.arc((i + (j % 2) / 2 + .25) * 1024 / 12, 42 + j * 86, 17, 0, 7); x.fill(); }
        const lado = textura(c); lado.wrapS = THREE.RepeatWrapping;
        const corpo = malha(new THREE.CylinderGeometry(1, .97, 1.05, 72, 1, true), massa('#fff', { map: lado, side: THREE.DoubleSide })); g.add(corpo);
        g.add(malha(new THREE.CylinderGeometry(.97, .97, .04, 60), massa(verm), 0, -.51, 0));
        const luz = malha(new THREE.CircleGeometry(.95, 48), new THREE.MeshBasicMaterial({ color: tinta('#ffdf7a') }), 0, .2, 0); luz.rotation.x = -Math.PI / 2; g.add(luz);
        const aro = malha(new THREE.TorusGeometry(1, .025, 10, 72), lustro('#e9c37a', { metalness: .6 }), 0, .52, 0); aro.rotation.x = Math.PI / 2; g.add(aro);
        // rosto
        const olho = (s) => { const o = new THREE.Group(); o.add(malha(new THREE.SphereGeometry(.21, 32, 24), lustro('#fffdf6'))); const p = malha(new THREE.SphereGeometry(.105, 24, 18), lustro('#15161a')); const br = malha(new THREE.SphereGeometry(.03, 12, 10), new THREE.MeshBasicMaterial({ color: tinta('#fff') }), -.03, .05, .09); p.add(br); o.add(p); o.position.set(s * .25, .13, .93); o.pupila = p; g.add(o); return o; };
        const olhos = [olho(-1), olho(1)];
        const sob = [-1, 1].map((s) => { const b = malha(new THREE.CylinderGeometry(.034, .034, .24, 12), massa('#2a1512'), s * .27, .41, .95); b.rotation.z = Math.PI / 2 - s * .22; g.add(b); return b; });
        const boca = new THREE.Group(), f = new THREE.Shape(); f.moveTo(-.42, .06); f.quadraticCurveTo(0, -.03, .42, .06); f.quadraticCurveTo(.36, -.38, 0, -.4); f.quadraticCurveTo(-.36, -.38, -.42, .06);
        boca.add(malha(chapa(f, .02, .025), massa('#3a0d10')));
        for (let i = -2; i <= 2; i++) boca.add(malha(new THREE.BoxGeometry(.125, .11, .05), lustro(i === -1 ? '#e8b437' : '#fffdf6', i === -1 ? { metalness: .8 } : {}), i * .138, -.035 + Math.abs(i) * .012, .055));
        const lingua = malha(new THREE.SphereGeometry(.17, 24, 14), massa('#f0607a'), 0, -.29, .02); lingua.scale.set(1.15, .5, .4); boca.add(lingua);
        boca.position.set(0, -.13, .955); g.add(boca);
        // tampa com laço
        const t = new THREE.Group(), tl = lado.clone(); tl.needsUpdate = true; tl.repeat.set(1, .3); tl.offset.y = .34;
        t.add(malha(new THREE.CylinderGeometry(1.06, 1.06, .27, 72, 1, true), massa('#fff', { map: tl })));
        const topo = tela2d(512, 512); topo[1].fillStyle = verm; topo[1].fillRect(0, 0, 512, 512); topo[1].fillStyle = amar; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { topo[1].beginPath(); topo[1].arc(35 + i * 74 + (j % 2) * 36, 35 + j * 74, 16, 0, 7); topo[1].fill(); }
        const ct = malha(new THREE.CircleGeometry(1.06, 72), massa('#fff', { map: textura(topo[0]) }), 0, .135, 0); ct.rotation.x = -Math.PI / 2; t.add(ct);
        const cb = malha(new THREE.CircleGeometry(1.05, 48), massa('#b9966a'), 0, -.13, 0); cb.rotation.x = Math.PI / 2; t.add(cb);
        const fita = massa('#ffd23f', { roughness: .35 });
        t.add(malha(new THREE.BoxGeometry(2.14, .03, .2), fita, 0, .155, 0), malha(new THREE.BoxGeometry(.2, .03, 2.14), fita, 0, .158, 0), malha(new THREE.BoxGeometry(.2, .28, .03), fita, 0, .01, 1.07));
        [-1, 1].forEach((s) => { const a = malha(new THREE.TorusGeometry(.23, .07, 14, 36), fita, s * .27, .34, .02); a.scale.set(1.15, .72, 1.5); a.rotation.z = s * .5; t.add(a); });
        t.add(malha(new THREE.SphereGeometry(.12, 20, 16), fita, 0, .27, .02));
        t.position.y = .6; g.add(t);
        return Object.assign(g, { tampa: t, olhos, sob, boca });
    }

    /* ---------- moldura com a foto afundada: ao girar, a foto anda atrás da janela ---------- */
    function fazerMoldura(foto, legenda) {
        const g = new THREE.Group(), l = 2, a = 2.44, s = retangulo(l, a, .07), j = retangulo(1.72, 1.72, .03), furo = new THREE.Path(j.getPoints(8).map((p) => new THREE.Vector2(p.x, p.y + .22)).reverse());
        s.holes.push(furo); g.add(malha(chapa(s, .07, .018), lustro('#fffaf0'), 0, 0, 0));
        const [c, x] = tela2d(1024, 1024); x.fillStyle = '#37322f'; x.fillRect(0, 0, 1024, 1024);
        if (foto) { const w = foto.naturalWidth || foto.width, h = foto.naturalHeight || foto.height, m = Math.min(w, h); x.imageSmoothingQuality = 'high'; x.drawImage(foto, (w - m) / 2, (h - m) * .42, m, m, 0, 0, 1024, 1024); }
        const f = malha(new THREE.PlaneGeometry(1.86, 1.86), new THREE.MeshBasicMaterial({ map: textura(c) }), 0, .22, .012); g.add(f);
        // vidro: só o reflexo, bem leve, por cima da foto
        g.add(malha(new THREE.PlaneGeometry(1.72, 1.72), new THREE.MeshPhysicalMaterial({ color: '#000', roughness: .06, clearcoat: 1, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, envMapIntensity: 2.2, depthWrite: false }), 0, .22, .07));
        const [n, y] = tela2d(1024, 220); let t = 130; do { y.font = `700 ${t}px Kalam, cursive`; t -= 6; } while (y.measureText(legenda).width > 960 && t > 40);
        y.fillStyle = '#23305c'; y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillText(legenda, 512, 118);
        g.add(malha(new THREE.PlaneGeometry(1.78, .382), new THREE.MeshBasicMaterial({ map: textura(n), transparent: true }), 0, -.93, .092));
        const costas = malha(new THREE.ShapeGeometry(retangulo(1.99, 2.43, .07)), massa('#0f8f84'), 0, 0, -.022); costas.rotation.y = Math.PI; g.add(costas);
        g.foto = f; return g;
    }

    /* ---------- letras com espessura ---------- */
    function letras(txt, { cor = '#fffaf0', lado = '#7a1409', larg = 2.4, alt = .5, linhas = 2, camadas = 9, fonte = "'Titan One', sans-serif" } = {}) {
        const [c, x] = tela2d(1024, 512), g = new THREE.Group(); let tam = 220, ls;
        const quebra = () => { x.font = `400 ${tam}px ${fonte}`; const out = []; let at = ''; for (const p of txt.split(/\s+/)) { const j = at ? `${at} ${p}` : p; if (at && x.measureText(j).width > 980) { out.push(at); at = p; } else at = j; } out.push(at); return out; };
        do { tam -= 6; ls = quebra(); } while (tam > 40 && (ls.length > linhas || ls.some((v) => x.measureText(v).width > 980) || ls.length * tam * 1.12 > 490));
        const w = Math.min(1024, Math.max(...ls.map((v) => x.measureText(v).width)) + 44), h = Math.min(512, ls.length * tam * 1.14 + 30);
        const pinta = (k) => { const [d, y] = tela2d(Math.ceil(w), Math.ceil(h)); y.font = x.font; y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillStyle = k; ls.forEach((v, i) => y.fillText(v, w / 2, h / 2 + (i - (ls.length - 1) / 2) * tam * 1.12 + tam * .04)); return textura(d); };
        const e = Math.min(larg / w, alt * ls.length / h, larg / 560), geo = new THREE.PlaneGeometry(w * e, h * e), ml = new THREE.MeshBasicMaterial({ map: pinta(lado), alphaTest: .45, side: THREE.DoubleSide });
        for (let i = 1; i <= camadas; i++) g.add(malha(geo, ml, 0, 0, -i * .016));
        const frente = malha(geo, new THREE.MeshBasicMaterial({ map: pinta(cor), transparent: true, depthWrite: false }), 0, 0, .002); frente.renderOrder = 5; g.add(frente);
        g.altura = h * e; return g;
    }
    function bloco(txt, cor, letra) {
        const g = new THREE.Group(), l = letras(txt, { cor: letra, larg: 2.25, alt: .25, linhas: 1, camadas: 0 }), w = Math.max(.9, l.children[0].geometry.parameters.width + .3);
        const cx = malha(chapa(retangulo(w, .34, .13), .2, .03), lustro(cor), 0, 0, -.1); g.add(cx); l.position.z = .135; g.add(l); return g;
    }
    const estrela = () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .13 : .29, a = i * Math.PI / 5 + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return chapa(s, .06, .03); };
    function presente(c1, c2) { const g = new THREE.Group(), m = lustro(c1), f = lustro(c2); g.add(malha(new THREE.BoxGeometry(.5, .5, .5), m), malha(new THREE.BoxGeometry(.52, .52, .11), f), malha(new THREE.BoxGeometry(.11, .52, .52), f)); [-1, 1].forEach((s) => { const a = malha(new THREE.TorusGeometry(.1, .032, 10, 24), f, s * .1, .31, 0); a.rotation.z = s * .6; g.add(a); }); return g; }

    /** Balão de festa: no lugar das bolas brilhantes quando a cápsula não é de Natal. */
    function balao(cor, r) { const g = new THREE.Group(), m = lustro(cor), b = malha(new THREE.SphereGeometry(r, 40, 28), m); b.scale.set(1, 1.2, 1); const n = malha(new THREE.ConeGeometry(r * .17, r * .2, 16), m, 0, -r * 1.25, 0), f = malha(new THREE.CylinderGeometry(.008, .008, r * 2.2, 6), massa('#fff3d6'), 0, -r * 2.4, 0); g.add(b, n, f); return g; }

    /** Monta o filme. o = { foto, nome, ano, palavra, desejos, pessoas, carta }; o que vier vazio não aparece. */
    function montar(o) {
        preparar();
        cena?.traverse((m) => { m.geometry?.dispose(); if (m.material) { m.material.map?.dispose?.(); m.material.dispose(); } });
        cena = new THREE.Scene(); cena.environment = env;
        cena.add(new THREE.AmbientLight('#ffffff', .25));
        const sol = new THREE.DirectionalLight('#fff3dc', .7); sol.position.set(-3, 5, 6); cena.add(sol);
        const contra = new THREE.PointLight('#ffb35c', 0, 9); contra.position.set(0, -.2, 1.2); cena.add(contra);

        // linha do tempo
        const F = { abre: 0 }; let t = 2.5; F.foto = t; t += 3.6;
        if (o.palavra) { F.palavra = t; t += 2.9; }
        if (o.desejos?.length) { F.desejos = t; t += 2 + Math.min(5, o.desejos.length) * .32; }
        if (o.pessoas?.length) { F.pessoas = t; t += 2 + Math.min(5, o.pessoas.length) * .32; }
        if (o.carta) { F.carta = t; t += 4.6; }
        F.convite = t; t += 3.9;
        const total = t;

        // cores que entram como um círculo crescendo no fundo
        const discos = [['#c9281a', '#8e160c', 0], ['#127f86', '#07434b', F.foto - .35], ['#e23f7d', '#9c1c4e', F.palavra], ['#f1b92f', '#c97a12', F.desejos], ['#3aa5b6', '#125a68', F.pessoas], ['#2b4a86', '#142650', F.carta], ['#0d6570', '#04282d', F.convite]].filter((d) => d[2] !== undefined).map(([a, b, ini], i) => {
            const [c, x] = tela2d(512, 512), g = x.createRadialGradient(256, 210, 20, 256, 256, 262); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
            const m = malha(new THREE.CircleGeometry(7, 64), new THREE.MeshBasicMaterial({ map: textura(c) }), 0, 0, -5 + i * .02); m.ini = ini; m.primeiro = !i; cena.add(m); return m;
        });
        // brilhos fora de foco, em três profundidades
        const [bc, bx] = tela2d(64, 64), bg = bx.createRadialGradient(32, 32, 0, 32, 32, 32); bg.addColorStop(0, 'rgba(255,255,255,.95)'); bg.addColorStop(.75, 'rgba(255,255,255,.55)'); bg.addColorStop(1, 'rgba(255,255,255,0)'); bx.fillStyle = bg; bx.fillRect(0, 0, 64, 64);
        const bokeh = Array.from({ length: 26 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(bc), color: tinta(['#ffd98a', '#fff1cf', '#ffb0cf', '#9ff0e4'][i % 4]), transparent: true, opacity: .1 + sorte(i, 9) * .2, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(.2 + sorte(i, 3) * .75); s.d = { x: (sorte(i) - .5) * 6, y: (sorte(i, 2) - .5) * 8, z: -4 + sorte(i, 5) * 3.2, v: .1 + sorte(i, 7) * .25 }; cena.add(s); return s; });
        // confete de verdade: 150 pecinhas iluminadas
        const N = 150, conf = new THREE.InstancedMesh(new THREE.BoxGeometry(.085, .05, .008), new THREE.MeshStandardMaterial({ roughness: .3, metalness: .1, side: THREE.DoubleSide }), N), cc = ['#ffd23f', '#ff5a3c', '#ff6fae', '#35dccb', '#fff6df', '#8be05e'];
        for (let i = 0; i < N; i++) conf.setColorAt(i, tinta(cc[i % 6])); conf.frustumCulled = false; cena.add(conf); const D = new THREE.Object3D();
        // objetos flutuando perto e longe da câmera
        const bola = (cor, r, mt) => (o.baloes ? balao(cor, r) : malha(new THREE.SphereGeometry(r, 40, 28), lustro(cor, { metalness: mt })));
        const solto = [
            [bola('#d5311f', .3, .55), -1.45, 1.9, .5], [bola('#ffcf3a', .2, .7), 1.45, 2.1, -.5],
            [malha(estrela(), lustro('#ffd23f', { metalness: .35 })), 1.5, -.9, .3], [presente('#e8407f', '#ffd23f'), -1.55, -1.5, -.3], [presente('#0f9f92', '#fff3d6'), 1.55, -2.2, .4], [malha(estrela(), lustro('#fff3d6')), -1.5, .3, -1.2],
            [bola('#1fb5a6', .42, .5), -1.9, -2.6, 1.7], [bola('#ff6fae', .36, .5), 1.75, 2.5, 1.9]
        ].map(([m, x, y, z], i) => { m.d = { x, y, z, i }; cena.add(m); return m; });

        const lata = fazerLata(); cena.add(lata);
        const [sc, sx] = tela2d(128, 128), sg = sx.createRadialGradient(64, 64, 0, 64, 64, 64); sg.addColorStop(0, 'rgba(0,0,0,.5)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128);
        const sombra = malha(new THREE.PlaneGeometry(3.6, 1.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }), 0, -1.78, -.4); cena.add(sombra);
        const quadro = fazerMoldura(o.foto, `${o.nome}, ${o.ano}`); cena.add(quadro);

        const textos = []; const texto = (ini, fim, y, g, giro = 0) => { g.d = { ini, fim, y, giro }; cena.add(g); textos.push(g); return g; };
        texto(.5, F.foto - .15, 1.95, letras('Abri a minha', { alt: .42, larg: 2.2, linhas: 1 })); texto(.85, F.foto - .15, 1.42, letras('cápsula do tempo!', { cor: '#ffd23f', larg: 2.39, alt: .5, linhas: 1 }));
        const f2 = F.palavra ?? F.desejos ?? F.pessoas ?? F.carta ?? F.convite;
        texto(F.foto + 1, f2 - .1, -1.72, letras(o.dela === false ? `Guardei em ${o.ano}` : 'Olha eu aqui!', { cor: '#ffd23f', lado: '#05343a', alt: .55, larg: 2.26, linhas: 1 }), -.05);
        const fimDe = (k) => { const v = Object.values(F).filter((n) => n > F[k]); return Math.min(...v); };
        if (o.palavra) { texto(F.palavra + .25, fimDe('palavra') - .1, -.42, letras(`Minha palavra em ${o.ano}`, { lado: '#7d123c', larg: 2.3, alt: .36, linhas: 1, camadas: 6 })); texto(F.palavra + .7, fimDe('palavra') - .1, -1.12, letras(o.palavra, { cor: '#ffd23f', lado: '#7d123c', larg: 2.39, alt: .85, camadas: 14 }), -.05); }
        const pal = [['#d5311f', '#fff'], ['#0b5a63', '#fff'], ['#fffaf0', '#23305c'], ['#e8407f', '#fff'], ['#23305c', '#fff']], blocos = [];
        const pilha = (k, titulo, itens, lado) => { texto(F[k] + .2, fimDe(k) - .1, .12, letras(titulo, { cor: '#fffaf0', lado, larg: 2.3, alt: .42, linhas: 1, camadas: 7 })); itens.slice(0, 5).forEach((v, i) => { const b = bloco(v, ...pal[i % 5]); b.d = { ini: F[k] + .6 + i * .32, fim: fimDe(k) - .1, y: -.42 - i * .43, i }; cena.add(b); blocos.push(b); }); };
        if (o.desejos?.length) pilha('desejos', `Em ${o.ano} eu pedi`, o.desejos, '#8a4a06');
        if (o.pessoas?.length) pilha('pessoas', 'Quem eu queria por perto', o.pessoas, '#0b3f4a');
        if (o.carta) {
            texto(F.carta + .2, fimDe('carta') - .1, .1, letras('Um pedaço da minha carta', { cor: '#ffd23f', lado: '#0c1a3c', larg: 2.26, alt: .34, linhas: 1, camadas: 7 }));
            const [c, x] = tela2d(1024, 640); x.fillStyle = '#fff3d6'; x.fillRect(0, 0, 1024, 640); x.fillStyle = '#23305c'; x.textAlign = 'center'; x.textBaseline = 'middle'; let tam = 74, ls;
            do { tam -= 3; x.font = `400 ${tam}px Kalam, cursive`; ls = []; let at = ''; for (const p of o.carta.split(/\s+/)) { const j = at ? `${at} ${p}` : p; if (at && x.measureText(j).width > 900) { ls.push(at); at = p; } else at = j; } ls.push(at); } while (ls.length * tam * 1.35 > 570 && tam > 26);
            ls.forEach((v, i) => x.fillText(v, 512, 322 + (i - (ls.length - 1) / 2) * tam * 1.35));
            const g = new THREE.Group(); g.add(malha(chapa(retangulo(2.3, 1.44, .05), .03, .01), massa('#fff3d6'), 0, 0, -.04), malha(new THREE.PlaneGeometry(2.27, 1.42), new THREE.MeshBasicMaterial({ map: textura(c) }), 0, 0, .006)); texto(F.carta + .6, fimDe('carta') - .1, -1.05, g, .03);
        }
        const F3 = o.fecho || ['Agora é a vez da cápsula', '2026 para 2027', 'Escreva a sua neste Natal'];
        texto(F.convite + .3, total + 9, 2, letras(F3[0], { lado: '#02191c', larg: 2.26, alt: .32, linhas: 1, camadas: 7 })); texto(F.convite + .7, total + 9, 1.42, letras(F3[1], { cor: '#ffd23f', lado: '#02191c', larg: 2.44, alt: .56, linhas: 1, camadas: 12 }));
        texto(F.convite + 1.3, total + 9, -1.95, letras(F3[2], { lado: '#02191c', larg: 2.26, alt: .32, linhas: 1, camadas: 6 }));

        // posições da moldura ao longo do filme: [tempo, x, y, z, giroX, giroY, giroZ, tamanho]
        const alto = [0, 1.32, 0, 0, 0, -.03, .62], chave = [[F.foto - .75, 0, -.5, -.2, -1.2, 0, 0, .12], [F.foto + .55, 0, .35, .5, .05, Math.PI * 4, .02, 1.04]];
        if (f2 < F.convite) chave.push([f2 - .15, 0, .35, .5, 0, Math.PI * 4, -.02, 1.04], [f2 + .55, ...alto.slice(0, 4), Math.PI * 4, alto[5], alto[6]]);
        chave.push([F.convite - .1, ...(f2 < F.convite ? [...alto.slice(0, 4), Math.PI * 4, alto[5], alto[6]] : [0, .35, .5, 0, Math.PI * 4, -.02, 1.04])], [F.convite + .55, 0, .1, -.6, -.9, Math.PI * 6, .3, .05]);
        const pose = (t) => { if (t <= chave[0][0]) return chave[0].slice(1); for (let i = 1; i < chave.length; i++) if (t < chave[i][0]) { const a = chave[i - 1], b = chave[i], q0 = (t - a[0]) / (b[0] - a[0]), q = i === 1 ? 1 - (1 - q0) ** 3 : suave(q0); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * q); } return chave[chave.length - 1].slice(1); };

        function pintar(t) {
            const boom = F.foto - .75, passo = Math.floor(t * 12) / 12; // a lata anda em 12 poses por segundo, como massinha
            const tremor = t > boom && t < boom + .4 ? (1 - (t - boom) / .4) * .07 : 0;
            cam.position.set(Math.sin(t * .55) * .55 + Math.sin(t * 60) * tremor, .15 + Math.sin(t * .4) * .18 + Math.cos(t * 71) * tremor, 9.1 - suave(t / 2) * .35 + Math.sin(t * .3) * .2); cam.lookAt(0, .05, 0);
            discos.forEach((d) => { d.visible = t >= d.ini - .02 || d.primeiro; d.scale.setScalar(d.primeiro ? 1 : Math.max(.001, 1 - (1 - lim((t - d.ini) / .6)) ** 3)); });
            bokeh.forEach((s, i) => { const e = s.d; s.position.set(e.x + Math.sin(t * .4 + i) * .25, ((e.y + 4 + t * e.v) % 8) - 4, e.z); });
            for (let i = 0; i < N; i++) {
                const a = sorte(i) * 6.283, f = 1.6 + sorte(i, 2) * 3.2, dt = t - boom; let x, y, z;
                if (dt > 0 && dt < 2.6 && i % 5 < 3) { x = Math.cos(a) * f * .55 * (1 - Math.exp(-dt * 2)); y = -.7 + (3 + sorte(i, 3) * 4.2) * dt * .82 - 2.4 * dt * dt; z = Math.sin(a) * f * .5 * (1 - Math.exp(-dt * 2)) + .4; }
                else { x = (sorte(i, 4) - .5) * 5.4 + Math.sin(t * 1.3 + i) * .2; y = 3.6 - ((sorte(i, 5) * 7.2 + t * (.55 + sorte(i, 6) * .5)) % 7.2); z = -2.4 + sorte(i, 7) * 4.4; if (t < boom) y = 20; }
                D.position.set(x, y, z); D.rotation.set(t * 3 + i, t * 2.1 + i * 2, i); D.updateMatrix(); conf.setMatrixAt(i, D.matrix);
            }
            conf.instanceMatrix.needsUpdate = true;
            solto.forEach((m) => { const e = m.d, q = pulo((t - .15 - e.i * .09) * 1.6); m.position.set(e.x * (1 + (1 - q) * 1.6), e.y + Math.sin(t * .9 + e.i * 1.7) * .13, e.z); m.rotation.set(Math.sin(t * .7 + e.i) * (o.baloes ? .12 : .35), t * .55 + e.i, Math.sin(t * .5 + e.i * 2) * (o.baloes ? .16 : .3)); m.scale.setScalar(Math.max(.001, q)); });

            // lata: entra quicando, prende o riso, estoura; volta fechada no convite
            const volta = t >= F.convite - .05, tl = volta ? t - F.convite : t, entra = quica(tl / .85), saiu = !volta && t > F.foto + .1;
            lata.visible = sombra.visible = !(!volta && t > F.foto + .75);
            const riso = Math.sin(passo * 17) * .025, prende = !volta && t > boom - .5 && t < boom ? (t - boom + .5) * .16 : 0, ap = !volta && t > boom ? Math.exp(-(t - boom) * 5) * Math.sin((t - boom) * 22) * .2 : 0;
            lata.position.set(0, (volta ? -.55 : -1.12) + (1 - entra) * 4.6 - (saiu ? suave((t - F.foto - .1) / .6) * 3.4 : 0), 0); lata.scale.set(1.02 + prende + ap * .5, 1.02 - prende * 1.2 - ap + riso, 1.02 + prende); lata.scale.multiplyScalar(volta ? .98 : 1.08);
            lata.rotation.set(.2, Math.sin(passo * 2.2) * .16, Math.sin(passo * 6) * .035);
            sombra.position.y = volta ? -1.3 : -1.9; sombra.scale.setScalar(.35 + entra * .65); sombra.material.opacity = entra * (saiu ? 1 - suave((t - F.foto - .1) / .4) : 1);
            const v = !volta && t > boom ? t - boom : 0; lata.tampa.position.set(-v * 1.9, .6 + v * 5.4 - v * v * 2.2, -v * .8); lata.tampa.rotation.set(-v * 3, 0, v * 4.4);
            const olha = Math.sin(passo * 1.9) * .06; lata.olhos.forEach((e) => { e.pupila.position.set(olha, prende ? .07 : .015 + Math.sin(passo * 1.3) * .03, .128); e.scale.y = Math.sin(t * 2.3) > .985 || prende > .02 ? .22 : 1; });
            lata.boca.scale.set(1 - prende * 3, prende ? .35 : 1 + Math.abs(riso) * 5, 1); contra.intensity = v ? Math.max(0, 5 * Math.exp(-v * 1.1)) : 0;

            const p = pose(t); quadro.visible = t > boom + .02 && t < F.convite + .5;
            const calma = lim((t - F.foto - .4) / .8); quadro.position.set(p[0], p[1] + Math.sin(t * 1.1) * .045 * calma, p[2]); quadro.rotation.set(p[3] + Math.sin(t * .9) * .07 * calma, p[4] + Math.sin(t * 1.15) * .36 * calma, p[5] + Math.sin(t * .8) * .03 * calma); quadro.scale.setScalar(p[6]); quadro.foto.scale.setScalar(1 + Math.sin(t * .35) * .02);
            textos.forEach((g) => { const e = g.d, q = pulo((t - e.ini) * 2.3), s = 1 - suave((t - e.fim + .12) * 7); g.visible = t > e.ini && s > .01; g.position.set(0, e.y, 1 + (1 - lim((t - e.ini) * 3)) * 2.4); g.rotation.set((1 - q) * -.9, Math.sin(t * 1.4) * .13, e.giro + (1 - q) * .2); g.scale.setScalar(Math.max(.001, q * s)); });
            blocos.forEach((g) => { const e = g.d, q = quica((t - e.ini) / .7), s = 1 - suave((t - e.fim + .12) * 7); g.visible = t > e.ini && s > .01; g.position.set((e.i % 2 ? .1 : -.1), e.y + (1 - q) * 3.4, .85); g.rotation.set(0, Math.sin(t * 1.3 + e.i * .5) * .16, (1 - q) * (e.i % 2 ? .7 : -.7) + (e.i % 2 ? .025 : -.025)); g.scale.setScalar(Math.max(.001, s)); });
            R.render(cena, cam);
        }
        return { tela: R.domElement, total, pintar, melhor: F.palavra ? F.palavra + 2.3 : F.foto + 2.4, batidas: [0.3, boomDe(F), F.foto + .5, ...Object.values(F).slice(2)] };
    }
    const boomDe = (F) => F.foto - .75;
    return { montar };
})();
