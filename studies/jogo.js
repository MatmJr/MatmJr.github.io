/* Troca o cartaz pelo iframe do jogo no primeiro clique. Carregar 32 MB de
   WebAssembly sem o visitante pedir seria rude; e o Godot só começa a baixar
   quando o iframe existe. */
(() => {
  const caixa = document.getElementById("jogo-caixa");
  const botao = document.getElementById("jogo-abrir");
  if (!caixa || !botao) return;

  const INGLES = document.documentElement.lang.startsWith("en");
  const CARREGANDO = INGLES ? "Loading…" : "Carregando…";

  botao.addEventListener("click", () => {
    botao.disabled = true;
    botao.querySelector("strong").textContent = CARREGANDO;

    const quadro = document.createElement("iframe");
    quadro.src = "goldhunt/index.html";
    quadro.title = INGLES ? "Gold Hunt, playable" : "Caça ao tesouro, jogável";
    quadro.allow = "autoplay; fullscreen";
    quadro.addEventListener("load", () => { botao.remove(); }, { once: true });
    caixa.appendChild(quadro);
  }, { once: true });
})();
