# Changelog

## 1.0.0 — 2026-12-12

Primeira versão numerada do Gargalab (o disco original, sem versão, é de 2026-11-21).
O áudio renderizado é byte a byte idêntico ao original nas 16 faixas; as mudanças
são de robustez, interface e verificação.

### Corrigido (bugs encontrados por medição)
- `Groove.render` com BPM 0 ou negativo lançava `RangeError` e derrubava a
  reprodução; BPM NaN/inválido gerava um loop vazio e silencioso. Agora o tempo
  é limitado ao intervalo do toca-discos (60–180 BPM, padrão 112).
- `Groove.wav` com amostra fora de [-1, 1] invertia o sinal no int16
  (2.0 virava -2), transformando picos em cliques. Agora limita (clamp) e
  trata NaN/Infinity como silêncio.
- `Groove.active` com faixa/voz/passo fora do intervalo lançava `TypeError`
  cru ou lia a célula errada em silêncio. Agora lança `RangeError` claro, e
  `render` valida o disco (1.024 letras k/K) com `TypeError` descritivo.
- Abrir um disco salvo por editor de texto era rejeitado se o arquivo tivesse
  quebra de linha final ou BOM (1.025 bytes). Agora ambos são tolerados.
- `iniciar.sh` com porta inválida (`abc`, `99999`) soltava traceback do
  Python. Agora valida e explica o uso, com código de saída 2.
- Arrastar o slider de tempo re-renderizava o loop a cada evento (~34 ms
  cada), engasgando o áudio. Agora o refresh é debounced (120 ms).

### Adicionado
- Atalhos de teclado: Espaço toca/pausa, ←/→ trocam de faixa.
- O vinil gira enquanto toca (desligado com `prefers-reduced-motion`) e já
  aparece desenhado antes do disco carregar.
- O BPM fica salvo no navegador entre visitas (continua fora do arquivo).
- Status mostra quantas células estão ligadas no disco carregado (395 no original).
- Nome do WAV exportado com faixa zerada (`gargalab-01-112bpm.wav`).
- Suíte de testes do motor (`npm test`, 11 testes, Node ≥ 18, zero
  dependências) e CI no GitHub Actions.
- `package.json` com a versão e os scripts `test`/`check`; motor exportável
  via `require('./engine.js')` em Node.
- Capturas reais no README (demo.gif + 3 prints) e limites honestos escritos.
