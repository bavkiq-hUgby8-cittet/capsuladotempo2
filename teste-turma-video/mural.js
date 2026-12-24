/**
 * Mural vivo da TV (versão festiva). Feito para ficar horas ligado: um só canvas, número fixo de
 * partículas, 30 quadros por segundo e nada que se acumule na página.
 * A nuvem e os destaques saem só das cápsulas JÁ ABERTAS, com palavras soltas e temas gerais:
 * sem frases, sem dizer quem falou, sem nomes próprios e sem assuntos delicados.
 */
window.Mural = (function () {
    const CORES = ['#ffd23f', '#ff5a3c', '#2ed3c6', '#ff6fae', '#fff3d6', '#8be05e'];
    let c, x, neve = [], fogos = [], ultimo = 0, proximoFogo = 0, festaAte = 0;

    /* ---------- luzes, neve e fogos ---------- */
    function vivo() {
        c = document.createElement('canvas'); c.id = 'vivo'; document.body.append(c); x = c.getContext('2d');
        const medir = () => { const k = Math.min(1, 1600 / innerWidth); c.width = innerWidth * k; c.height = innerHeight * k; };
        medir(); addEventListener('resize', medir);
        neve = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 3.4, v: .018 + Math.random() * .04, g: Math.random() * 6 }));
        requestAnimationFrame(quadro);
    }
    function soltar(n = 1) {
        for (let i = 0; i < n && fogos.length < 9; i++) { const cor = CORES[Math.floor(Math.random() * 6)], raios = 22 + Math.floor(Math.random() * 14); fogos.push({ x: .08 + Math.random() * .84, y: .1 + Math.random() * .42, t: -i * .28, cor, raios, f: .1 + Math.random() * .1, g: Math.random() * 6 }); }
    }
    function quadro(agora) {
        requestAnimationFrame(quadro);
        if (document.hidden || agora - ultimo < 32) return;
        const dt = Math.min(.06, (agora - ultimo) / 1000); ultimo = agora;
        const L = c.width, A = c.height, s = agora / 1000; x.clearRect(0, 0, L, A);
        // varal de lâmpadas no alto
        x.strokeStyle = 'rgba(10,30,34,.8)'; x.lineWidth = 3; x.beginPath();
        const arco = (q) => A * .012 + Math.sin((q * 5 % 1) * Math.PI) * A * .05;
        for (let i = 0; i <= 100; i++) x.lineTo(i / 100 * L, arco(i / 100)); x.stroke();
        if (TEMA === 'turma') for (let i = 0; i < 40; i++) { // bandeirinhas no lugar das lâmpadas
            const q = (i + .5) / 40, y = arco(q), l = L / 40 * .36, h = A * .045, b = Math.sin(s * 1.6 + i * .8) * l * .22; x.globalAlpha = .96; x.fillStyle = CORES[i % 6]; x.beginPath(); x.moveTo(q * L - l, y); x.lineTo(q * L + l, y); x.lineTo(q * L + l + b, y + h); x.lineTo(q * L + b, y + h * .68); x.lineTo(q * L - l + b, y + h); x.closePath(); x.fill();
        } else for (let i = 0; i < 30; i++) { const q = (i + .5) / 30, aceso = (Math.sin(s * 2.4 + i * 1.9) + 1) / 2, y = arco(q) + 9; x.globalAlpha = .18 + aceso * .3; x.fillStyle = CORES[i % 6]; x.beginPath(); x.arc(q * L, y, 20, 0, 7); x.fill(); x.globalAlpha = .5 + aceso * .5; x.beginPath(); x.ellipse(q * L, y, 6, 9, 0, 0, 7); x.fill(); }
        x.fillStyle = '#fff';
        if (TEMA === 'turma') { // papel picado no lugar da neve
            for (const f of neve) { f.y += f.v * dt * 1.3; f.g += dt; if (f.y > 1.03) { f.y = -.03; f.x = Math.random(); } x.save(); x.globalAlpha = .85; x.fillStyle = CORES[Math.floor(f.r * 90) % 6]; x.translate((f.x + Math.sin(f.g * .7) * .012) * L, f.y * A); x.rotate(f.g * 1.3); x.scale(1, Math.cos(f.g * 2.1)); x.fillRect(-f.r * 1.7, -f.r, f.r * 3.4, f.r * 2); x.restore(); }
        } else for (const f of neve) { f.y += f.v * dt; f.g += dt; if (f.y > 1.03) { f.y = -.03; f.x = Math.random(); } x.globalAlpha = .2 + f.r / 9; x.beginPath(); x.arc((f.x + Math.sin(f.g * .7) * .008) * L, f.y * A, f.r, 0, 7); x.fill(); }
        // fogos: de vez em quando sozinhos, em rajada quando alguém abre
        if (agora > proximoFogo) { soltar(agora < festaAte ? 3 : 1); proximoFogo = agora + (agora < festaAte ? 650 : 6500 + Math.random() * 6000); }
        fogos = fogos.filter((f) => f.t < 1.9);
        for (const f of fogos) { f.t += dt; if (f.t < 0) continue; const q = 1 - (1 - Math.min(1, f.t / 1.1)) ** 3, r = q * f.f * L; x.globalAlpha = Math.max(0, 1 - (f.t / 1.9) ** 2) * .9; x.strokeStyle = f.cor; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i < f.raios; i++) { const a = f.g + i / f.raios * 6.283, k = i % 2 ? 1 : .68, y = f.t * f.t * A * .03; x.moveTo(f.x * L + Math.cos(a) * r * k * .72, f.y * A + Math.sin(a) * r * k * .72 + y); x.lineTo(f.x * L + Math.cos(a) * r * k, f.y * A + Math.sin(a) * r * k + y); } x.stroke(); }
        x.globalAlpha = 1;
    }
    function festa(ms = 9000) { festaAte = performance.now() + ms; proximoFogo = 0; }

    /* ---------- nuvem e destaques ---------- */
    const FORA = new Set(['terapia', 'quitar dividas', 'renda extra', 'economizar', 'investir', 'menos stress', 'parceiro(a)', 'eu mesmo']);
    const PALAVRAS = new Set('amor paz gratidao fe coragem esperanca alegria felicidade saude familia uniao forca foco leveza paciencia recomeco sucesso prosperidade harmonia equilibrio amizade carinho sabedoria confianca determinacao evolucao crescimento superacao realizacao conquista mudanca liberdade serenidade calma luz vida sonho sonhos vitoria gratidade perseveranca resiliencia persistencia disciplina dedicacao aprendizado renovacao abundancia plenitude bencao abencoado abencoada feliz grato grata aventura trabalho estudo respeito tranquilidade maturidade otimismo entusiasmo fortaleza transformacao comecar vencer viver amar sorriso diversao energia'.split(' '));
    const limpo = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[.!]+$/, '');
    /** Recebe só cápsulas abertas: [{ desejos, pessoas, palavra, felicidade }] */
    function contar(abertas) {
        const m = new Map(), soma = (t) => { const k = limpo(t); if (!k || FORA.has(k)) return; const v = m.get(k) || { t: String(t).trim().replace(/[.!]+$/, ''), n: 0 }; v.n++; m.set(k, v); };
        for (const p of abertas) { const ja = new Set(); for (const t of [...(p.desejos || []), ...(p.pessoas || []), ...(PALAVRAS.has(limpo(p.palavra)) ? [p.palavra] : [])]) { const k = limpo(t); if (!ja.has(k)) { ja.add(k); soma(t); } } }
        return [...m.values()].sort((a, b) => b.n - a.n);
    }
    function destaques(abertas, ano) {
        const out = [], n = abertas.length, d = new Map();
        abertas.forEach((p) => new Set(p.desejos || []).forEach((t) => { if (!FORA.has(limpo(t))) d.set(t, (d.get(t) || 0) + 1); }));
        const ordem = [...d].sort((a, b) => b[1] - a[1]);
        if (ordem[0] && ordem[0][1] > 1) out.push([`${ordem[0][1]} de ${n}`, `pediram ${ordem[0][0].toLowerCase()} para o ano`]);
        if (ordem[1] && ordem[1][1] > 1) out.push([`${ordem[1][1]} de ${n}`, `queriam ${ordem[1][0].toLowerCase()}`]);
        const total = abertas.reduce((s, p) => s + (p.desejos?.length || 0), 0); if (total > 3) out.push([String(total), 'pedidos guardados nas latas já abertas']);
        const fel = abertas.map((p) => Number(p.felicidade)).filter((v) => v > 0); if (fel.length > 4) out.push([(fel.reduce((s, v) => s + v, 0) / fel.length).toLocaleString('pt-BR', { maximumFractionDigits: 1 }), `foi a nota média de felicidade em ${ano}`]);
        return out.slice(0, 3);
    }
    function pintarNuvem(alvo, abertas) {
        const lista = contar(abertas).slice(0, 26); if (lista.length < 4) return false;
        const maior = lista[0].n, ordem = lista.map((v, i) => ({ ...v, i })).sort((a, b) => (a.i * 7) % 11 - (b.i * 7) % 11);
        const aperto = Math.min(1, 15 / lista.length + .28);
        alvo.replaceChildren(...ordem.map((v) => { const s = document.createElement('span'); s.textContent = v.t; s.style.cssText = `font-size:${((3.1 + 6.4 * (v.n / maior) ** 1.2) * aperto).toFixed(2)}vw;color:${CORES[v.i % 6]};--n:${v.i};--g:${(v.i % 5 - 2) * 1.6}deg`; return s; }));
        return true;
    }
    function pintarDestaques(alvo, abertas, ano) {
        const l = destaques(abertas, ano); if (!l.length) return false;
        alvo.replaceChildren(...l.map(([n, t], i) => { const d = document.createElement('div'); d.style.setProperty('--n', i); const b = document.createElement('b'), p = document.createElement('p'); b.textContent = n; p.textContent = t; d.append(b, p); return d; }));
        return true;
    }
    return { vivo, festa, soltar, contar, destaques, pintarNuvem, pintarDestaques };
})();
