# Astral Online

MMORPG 2D original em pixel art, com câmera superior. Este repositório começa pela **Etapa 1: mapa e movimento**.

## O que já funciona
- Mapa de campo com trilha, lago, bosque e ruínas.
- Movimento em grade, um quadrado por comando.
- Colisão com árvores, água, pedras e limites do mapa.
- Câmera acompanha o personagem.
- Controles por teclado e botões de toque.
- Interface adaptável a celular e computador.

## Como rodar
Não precisa instalar Node.js nesta primeira etapa.

1. Abra o repositório no GitHub e baixe o projeto em **Code → Download ZIP**, ou clone:
   `git clone https://github.com/LUFFYBWX/Astral-Online.git`
2. Abra a pasta e execute `index.html` no navegador.
3. No PC, mova com **WASD** ou as **setas**. No celular, use o direcional na parte inferior.

Se o navegador bloquear algum recurso ao abrir o arquivo local, inicie um servidor estático na pasta:
`python -m http.server 8000`
e acesse `http://localhost:8000`.

## Estrutura
- `index.html`: estrutura da tela e canvas.
- `style.css`: interface responsiva.
- `game.js`: geração do mapa, desenho pixelado, câmera, colisões e movimento.

## Próximas etapas
2. Multiplayer e chat (Node.js + WebSocket).
3. Monstros e combate.
4. Itens, inventário e níveis.
5. NPCs, lojas e missões.

O cliente atual é somente um protótipo local. Login, persistência e validação pelo servidor entram nas próximas etapas.
