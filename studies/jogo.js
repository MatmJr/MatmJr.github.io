/* O jogo embutido. Duas decisões moram aqui.

   1. O iframe só nasce no primeiro clique: são 32 MB de WebAssembly, e quem
      veio ler a página não deve pagar por eles.
   2. Na coluna lateral a caixa tem ~430 px, um terço do tamanho de projeto do
      jogo; a casa do tabuleiro 32 x 32 ficaria com 6 px. Então o clique abre
      um palco grande sobre a página. A versão anterior pedia tela cheia ao
      navegador e foi testada no Chrome publicado: o pedido é recusado em
      silêncio. O palco não depende de permissão nenhuma — é só CSS — e por
      isso funciona em todo navegador. A tela cheia continua oferecida como
      botão dentro do palco, para quem conseguir.

   O elemento NÃO é movido no DOM para abrir: reposicionar um iframe recarrega
   o documento dele, o que reiniciaria o jogo e perderia a partida. A mesma
   caixa muda de posição por uma classe. */
(() => {
  const caixa = document.getElementById("jogo-caixa");
  const botao = document.getElementById("jogo-abrir");
  if (!caixa || !botao) return;

  const INGLES = document.documentElement.lang.startsWith("en");
  const T = INGLES
    ? { carregando: "Loading…", titulo: "Gold Hunt, playable", jogo: "Gold Hunt",
        fechar: "Close", cheia: "Full screen", abrir: "Play",
        retomar: "back to the big panel", escEsc: "Esc" }
    : { carregando: "Carregando…", titulo: "Caça ao tesouro, jogável", jogo: "Caça ao tesouro",
        fechar: "Fechar", cheia: "Tela cheia", abrir: "Jogar",
        retomar: "voltar ao painel grande", escEsc: "Esc" };

  let fundo = null;
  let barra = null;
  let reabrir = null;

  /* Fechado o palco, a miniatura precisa de um botão PRÓPRIO: o iframe cobre a
     caixa inteira, então um clique nela iria para dentro do jogo. O jogo fica
     carregado atrás, na partida em que estava. */
  const fazerReabrir = () => {
    reabrir = document.createElement("button");
    reabrir.type = "button";
    reabrir.className = "jogo-reabrir";
    reabrir.innerHTML = "<strong></strong><span></span>";
    reabrir.querySelector("strong").textContent = T.abrir;
    reabrir.querySelector("span").textContent = T.retomar;
    reabrir.addEventListener("click", abrirPalco);
    caixa.appendChild(reabrir);
  };

  const noPalco = () => caixa.classList.contains("jogo-ampliado");

  const abrirPalco = () => {
    if (noPalco()) return;
    if (!fundo) {
      fundo = document.createElement("div");
      fundo.className = "jogo-fundo";
      fundo.addEventListener("click", fecharPalco);
    }
    document.body.appendChild(fundo);
    document.body.classList.add("jogo-travado");
    caixa.classList.add("jogo-ampliado");
    if (barra) barra.hidden = false;
    if (reabrir) reabrir.hidden = true;
  };

  const fecharPalco = () => {
    if (!noPalco()) return;
    caixa.classList.remove("jogo-ampliado");
    document.body.classList.remove("jogo-travado");
    if (fundo && fundo.parentNode) fundo.remove();
    if (barra) barra.hidden = true;
    if (!reabrir) fazerReabrir(); else reabrir.hidden = false;
    if (document.fullscreenElement === caixa) document.exitFullscreen().catch(() => {});
  };

  /* O Esc só chega aqui enquanto o foco não entrou no jogo: depois do primeiro
     clique no tabuleiro, quem recebe a tecla é o iframe. Por isso o botão de
     fechar é visível, e não um atalho escondido. */
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && noPalco() && !document.fullscreenElement) fecharPalco();
  });

  const fazerBarra = () => {
    barra = document.createElement("div");
    barra.className = "jogo-barra";
    barra.hidden = true;

    const nome = document.createElement("strong");
    nome.textContent = T.jogo;

    const cheia = document.createElement("button");
    cheia.type = "button";
    cheia.textContent = T.cheia;
    cheia.addEventListener("click", () => {
      const pedir = caixa.requestFullscreen || caixa.webkitRequestFullscreen;
      if (!pedir) return;
      /* O motivo da recusa é registrado, não engolido: foi o que faltou para
         entender por que a tela cheia automática não funcionava. */
      try {
        const p = pedir.call(caixa);
        if (p && p.catch) p.catch((e) => console.warn("tela cheia recusada:", e && e.name, e && e.message));
      } catch (e) {
        console.warn("tela cheia recusada:", e && e.name, e && e.message);
      }
    });

    const fechar = document.createElement("button");
    fechar.type = "button";
    fechar.className = "jogo-fechar";
    fechar.textContent = T.fechar + " (" + T.escEsc + ")";
    fechar.addEventListener("click", fecharPalco);

    barra.append(nome, cheia, fechar);
    caixa.appendChild(barra);
  };

  botao.addEventListener("click", () => {
    botao.disabled = true;
    botao.querySelector("strong").textContent = T.carregando;

    const quadro = document.createElement("iframe");
    quadro.src = "goldhunt/index.html";
    quadro.title = T.titulo;
    quadro.allow = "autoplay; fullscreen";
    quadro.allowFullscreen = true;
    quadro.addEventListener("load", () => { botao.remove(); }, { once: true });
    caixa.appendChild(quadro);

    fazerBarra();
    abrirPalco();
  }, { once: true });


})();
