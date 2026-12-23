/** Música e vídeo da abertura. Se algum não carregar, a página segue com as fotos. */
window.CAPSULA_MIDIA = {
    video: 'https://d8j0ntlcm91z4.cloudfront.net/user_2waZwNCA8HrRlTOjeKdwXTdmW7Q/hf_20261223_153322_f8f22e07-8eca-444a-a81e-acc2296172fe.mp4',
    musica: 'https://d8j0ntlcm91z4.cloudfront.net/user_2waZwNCA8HrRlTOjeKdwXTdmW7Q/hf_20261223_153203_6bb1aa3b-a946-4225-99a2-83d7319659ff.mp3'
};
window.CapsulaSom = (function () {
    let faixa = null, querTocar = false, emSilencio = false;
    function preparar() {
        if (!faixa) { faixa = new Audio(window.CAPSULA_MIDIA.musica); faixa.loop = true; faixa.volume = 0.7; faixa.preload = 'auto'; }
        return faixa;
    }
    const aplicar = () => { if (querTocar && !emSilencio) preparar().play().catch(() => {}); else if (faixa) faixa.pause(); };
    return {
        preparar,
        tocar() { querTocar = true; aplicar(); },
        pausar() { querTocar = false; aplicar(); },
        alternar() { emSilencio = !emSilencio; aplicar(); return emSilencio; }
    };
})();

/* Quem não mandou foto ganha uma pintura, sempre a mesma para a mesma cápsula. */
window.arteDe = (id) => {
    const artes = ['natal', 'virada', 'amor', 'saude', 'paz', 'casa'];
    return `img/a-${artes[[...String(id)].reduce((s, c) => s + c.charCodeAt(0), 0) % artes.length]}.jpg`;
};
