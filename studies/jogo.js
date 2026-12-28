/* Troca o cartaz pelo iframe do jogo no primeiro clique. Duas razões para o
   clique existir: carregar 32 MB de WebAssembly sem o visitante pedir seria
   rude, e tela cheia só pode ser pedida de dentro de um gesto do usuário.
   A caixa tem ~430 px na coluna lateral; a 1/3 do tamanho de projeto o
   tabuleiro fica com 6 px por casa. Por isso o jogo abre em tela cheia. */
(() => {
  const caixa = document.getElementById("jogo-caixa");
  const botao = document.getElementById("jogo-abrir");
  if (!caixa || !botao) return;

  const INGLES = document.documentElement.lang.startsWith("en");
  const T = INGLES
    ? { carregando: "Loading…", titulo: "Gold Hunt, playable",
        voltar: "Back to full screen", dica: "too small to play here" }
    : { carregando: "Carregando…", titulo: "Caça ao tesouro, jogável",
        voltar: "Voltar à tela cheia", dica: "pequeno demais para jogar aqui" };

  const telaCheia = () => {
    const pedir = caixa.requestFullscreen || caixa.webkitRequestFullscreen;
    if (!pedir) return Promise.reject(new Error("sem suporte"));
    try { return Promise.resolve(pedir.call(caixa)); }
    catch (e) { return Promise.reject(e); }
  };

  /* Sair da tela cheia devolveria o jogo à caixinha ilegível. Em vez de deixar
     o visitante nesse beco, a caixa ganha um botão de voltar. */
  let voltar = null;
  const mostrarVoltar = () => {
    if (voltar) { voltar.hidden = false; return; }
    voltar = document.createElement("button");
    voltar.type = "button";
    voltar.className = "jogo-voltar";
    voltar.innerHTML = '<strong></strong><span></span>';
    voltar.querySelector("strong").textContent = T.voltar;
    voltar.querySelector("span").textContent = T.dica;
    voltar.addEventListener("click", () => { telaCheia().catch(() => {}); });
    caixa.appendChild(voltar);
  };

  document.addEventListener("fullscreenchange", () => {
    if (!caixa.querySelector("iframe")) return;
    if (document.fullscreenElement === caixa) { if (voltar) voltar.hidden = true; }
    else mostrarVoltar();
  });

  const carregar = () => {
    const quadro = document.createElement("iframe");
    quadro.src = "goldhunt/index.html";
    quadro.title = T.titulo;
    quadro.allow = "autoplay; fullscreen";
    quadro.allowFullscreen = true;
    quadro.addEventListener("load", () => { botao.remove(); }, { once: true });
    caixa.appendChild(quadro);
  };

  botao.addEventListener("click", () => {
    botao.disabled = true;
    botao.querySelector("strong").textContent = T.carregando;
    /* A tela cheia é pedida ainda dentro do gesto, mas o jogo NÃO espera por
       ela: há navegador que recusa em iframe e há navegador que nem resolve a
       promessa, e esperar deixaria o visitante olhando um "Carregando…" que
       nunca termina. Carrega primeiro, pede a tela cheia depois. */
    carregar();
    telaCheia().catch(() => {});
    setTimeout(() => {
      if (document.fullscreenElement !== caixa) mostrarVoltar();
    }, 700);
  }, { once: true });
})();
