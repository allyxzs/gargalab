# Gargalab · O lado B do kkk

Um álbum eletrônico inteiro cabe numa gargalhada de teclado. O disco original é o arquivo `risadas.txt` com 1.024 letras k. O toca-discos é o seu navegador.

![Capa do Gargalab com a forma de onda circular da primeira faixa](assets/previa.png)

## Toque no Kali Linux

Na pasta onde salvou o ZIP, execute:

```bash
unzip gargalab.zip
cd gargalab
bash iniciar.sh
```

Abra **http://127.0.0.1:8000** no Firefox ou Chromium e clique em **Tocar**. Você precisa de Python 3 para esse servidor local. Para usar outra porta, execute `bash iniciar.sh 8080`. Encerre com Ctrl+C.

Também funciona offline abrindo `index.html` diretamente. Se o navegador bloquear a leitura automática, clique em **Abrir disco .txt** e escolha o arquivo original.

## Faça seu primeiro remix

1. Toque **Riso de canto**. A linha superior conta os 16 passos da esquerda para a direita.
2. Na linha **Soluço**, alterne os passos 3 e 11. O sintetizador toca a nova frase e colore os sulcos correspondentes no vinil.
3. Mude o tempo e exporte a faixa em WAV. O arquivo contém um compasso completo, pronto para repetir num editor de áudio (PCM mono, 16 bits, 22.050 Hz).
4. Use as setas para ouvir as outras 15 faixas. **Salvar disco .txt** grava todas as suas edições. Quem abrir o TXT no Gargalab recupera os mesmos padrões. O BPM é um ajuste do toca-discos e fica fora do arquivo.

## Como se lê uma risada?

Cada grupo de 64 bytes é uma faixa. Dentro dele, há 16 posições para bumbo, 16 para caixa, 16 para chimbal e 16 para o sintetizador Soluço. O motor combina a posição do byte com uma regra fixa de ritmo para decidir se aquela célula começa ligada. É por isso que os mesmos caracteres dão origem a 16 arranjos. Um `k` toca a célula como foi composta. Um `K` inverte seu estado.

**Experimento:** faça uma cópia de `risadas.txt`, troque apenas a primeira letra por `K` e abra a cópia. Só o primeiro passo do bumbo na faixa 01 muda. Salve como texto puro, sem quebra de linha final. O disco continua medindo 1.024 bytes. As vozes são sintetizadas pelo código, sem amostras gravadas.

## Publique no GitHub

Crie um repositório público chamado `gargalab`. Em **Add file → Upload files**, envie o conteúdo da pasta extraída, mantendo `index.html` na raiz e a pasta `assets` com a imagem. Confirme o commit na branch `main`.

Em **Settings → Pages → Build and deployment**, escolha **Deploy from a branch**, selecione **main** e **/(root)** e salve. Quando o deploy terminar, abra **Visit site**. O endereço típico é `https://SEU-USUARIO.github.io/gargalab/`. [Documentação do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Para mexer no instrumento

- `engine.js` define o ritmo por posição, sintetiza as quatro vozes e codifica o WAV. Altere a tabela `chance` para compor outra edição do disco.
- `app.js` liga o motor à grade, ao desenho do vinil e aos arquivos.
- `index.html` e `style.css` formam a interface. Todos os recursos necessários para tocar acompanham o projeto.

A versão original de `risadas.txt` tem SHA-256 `fb236ae29378d0cf16cdc6b4b5b9f82d6642514a61b60542efd33641eab2662d`.
