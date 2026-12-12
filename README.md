# Gargalab · O lado B do kkk

![CI](https://github.com/allyxzs/gargalab/actions/workflows/ci.yml/badge.svg)
![versão](https://img.shields.io/badge/vers%C3%A3o-1.0.0-d0f04b)
![testes](https://img.shields.io/badge/testes-11_passando-brightgreen)
![dependências](https://img.shields.io/badge/depend%C3%AAncias-0-blue)
![HTML CSS JS](https://img.shields.io/badge/HTML_CSS_JS-sem_build-orange)
![idioma](https://img.shields.io/badge/idioma-pt--BR-green)

Um álbum eletrônico inteiro cabe numa gargalhada de teclado. O disco original é o arquivo `risadas.txt` com 1.024 letras k. O toca-discos é o seu navegador.

![Capa do Gargalab com a forma de onda circular da primeira faixa](assets/previa.png)

**▶ [Ouvir no navegador](https://allyxzs.github.io/gargalab/)** — 16 faixas, 4 vozes sintetizadas (bumbo, caixa, chimbal e soluço), 16 passos por compasso. Sem build, sem dependências, sem amostras gravadas: tudo é sintetizado pelo código, e o mesmo disco sempre toca exatamente igual.

## Capturas

![Demonstração do Gargalab: tocar, trocar de faixa e mexer na batida](assets/demo.gif)

![Interface completa com a faixa 1, Riso de canto](assets/print-editor.png)

![Sequenciador tocando, com o passo atual aceso](assets/print-tocando.png)

![Interface no celular](assets/print-mobile.png)

## Toque localmente

Na pasta do projeto, execute:

```bash
bash iniciar.sh
```

Abra **http://127.0.0.1:8000** no Firefox ou Chromium e clique em **Tocar**. Você precisa de Python 3 para esse servidor local. Para usar outra porta, execute `bash iniciar.sh 8080`. Encerre com Ctrl+C.

Também funciona offline abrindo `index.html` diretamente. Se o navegador bloquear a leitura automática, clique em **Abrir disco .txt** e escolha o arquivo original.

Atalhos: **Espaço** toca/pausa, **←/→** trocam de faixa. O tempo (60–180 BPM) fica salvo no navegador para a próxima visita — mas continua fora do arquivo do disco, como um ajuste do toca-discos.

## Faça seu primeiro remix

1. Toque **Riso de canto**. A linha superior conta os 16 passos da esquerda para a direita.
2. Na linha **Soluço**, alterne os passos 3 e 11. O sintetizador toca a nova frase e colore os sulcos correspondentes no vinil.
3. Mude o tempo e exporte a faixa em WAV. O arquivo contém um compasso completo, pronto para repetir num editor de áudio (PCM mono, 16 bits, 22.050 Hz).
4. Use as setas para ouvir as outras 15 faixas. **Salvar disco .txt** grava todas as suas edições. Quem abrir o TXT no Gargalab recupera os mesmos padrões. O BPM é um ajuste do toca-discos e fica fora do arquivo.

## Como se lê uma risada?

Cada grupo de 64 bytes é uma faixa. Dentro dele, há 16 posições para bumbo, 16 para caixa, 16 para chimbal e 16 para o sintetizador Soluço. O motor combina a posição do byte com uma regra fixa de ritmo para decidir se aquela célula começa ligada. É por isso que os mesmos caracteres dão origem a 16 arranjos. Um `k` toca a célula como foi composta. Um `K` inverte seu estado.

**Experimento:** faça uma cópia de `risadas.txt`, troque apenas a primeira letra por `K` e abra a cópia. Só o primeiro passo do bumbo na faixa 01 muda. O disco continua medindo 1.024 bytes (uma quebra de linha no final do arquivo é tolerada ao abrir). As vozes são sintetizadas pelo código, sem amostras gravadas.

## Para mexer no instrumento

- `engine.js` define o ritmo por posição, sintetiza as quatro vozes e codifica o WAV. Altere a tabela `chance` para compor outra edição do disco. O motor também roda em Node (`require('./engine.js')`), o que permite renderizar faixas fora do navegador.
- `app.js` liga o motor à grade, ao desenho do vinil e aos arquivos.
- `index.html` e `style.css` formam a interface. Todos os recursos necessários para tocar acompanham o projeto.
- `tests/engine.test.js` cobre o motor: determinismo, inversão por `K`, limites de BPM, cabeçalho e clipping do WAV.

```bash
npm test        # 11 testes do motor (Node >= 18, sem dependências)
npm run check   # sintaxe de engine.js e app.js
```

A versão original de `risadas.txt` tem SHA-256 `fb236ae29378d0cf16cdc6b4b5b9f82d6642514a61b60542efd33641eab2662d`.

## Limites honestos

- O WAV exportado é um compasso em loop (mono, 22.050 Hz), não a faixa inteira nem estéreo.
- As fontes da interface (DM Sans, Archivo Black, Space Mono) não são embutidas: sem elas instaladas, o navegador usa fontes do sistema e o visual muda um pouco. Isso mantém o projeto 100% offline.
- O remix vive só no arquivo `.txt` que você salvar; fechar a página sem salvar perde as edições (o BPM, esse sim, fica guardado no navegador).
- A verificação da v1.0.0 foi feita em navegador headless (25 checks de interface) e por testes do motor em Node; a escuta em alto-falante de verdade é com você.

## Histórico

Veja o [CHANGELOG](CHANGELOG.md). A v1.0.0 é a primeira versão numerada: corrigiu crashes do motor com BPM fora do intervalo, inversão de sinal no WAV com amostras fora de [-1, 1], rejeição de disco com quebra de linha final e porta inválida no `iniciar.sh` — sem mudar um único sample do áudio original.
