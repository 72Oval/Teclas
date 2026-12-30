# Teclas

## Estrutura (tudo na raiz do repositório)
index.html (interface), style.css, app.js (lógica), audio.js (síntese e metrónomo),
data.js (músicas, exercícios, escalas), manifest.json, sw.js (offline), icon-*.png

## Publicar no GitHub Pages
1. Em github.com: New repository, nome `teclas`, público.
2. "uploading an existing file": arrasta todos os ficheiros (descompactados) e faz Commit.
3. Settings > Pages > Source: "Deploy from a branch", branch `main`, pasta `/ (root)`, Save.
4. Aguarda uns minutos e abre https://O-TEU-UTILIZADOR.github.io/teclas/

Não precisa de GitHub Actions, porque não há passo de compilação.

## Instalar
- Telemóvel e tablet: abre o endereço no Chrome, menu ⋮ > "Instalar aplicação" (ou "Adicionar ao ecrã principal").
- Android Box/TV: instala um browser Chromium (muitas boxes não trazem o Chrome, e nem todos suportam MIDI ou instalação). Usa as setas, OK e Voltar.
- MIDI: liga o teclado por USB/OTG antes de abrir a app e autoriza o acesso.

## Atualizar
Depois de alterar ficheiros, muda `teclas-v1` para `teclas-v2` em sw.js.

## Testar no PC
`python3 -m http.server` na pasta e abre http://localhost:8000 (não funciona com duplo clique no ficheiro).
