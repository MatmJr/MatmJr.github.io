Build web do jogo, exportado do Godot 4.8 com **Thread Support desligado**
(template `web_nothreads`). Com threads, o build precisa de `SharedArrayBuffer`,
que exige os cabeçalhos `Cross-Origin-Opener-Policy` e
`Cross-Origin-Embedder-Policy` — e o GitHub Pages não permite definir cabeçalhos.
Sem threads, nada disso é preciso e a página roda como arquivo estático comum.

Conferido servindo a pasta sem nenhum cabeçalho especial: o console do jogo
imprime "Build configuration: Emscripten 6.0.12, single-threaded, no GDExtension
support" e o jogo roda.

Para gerar de novo, no projeto do Godot:

    godot --headless --export-release "Web" <destino>/index.html
