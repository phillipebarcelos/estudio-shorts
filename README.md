# Estudio de shorts

Estudio de shorts animados (1080x1920, 60 fps) feitos em codigo com Remotion.

## Comandos

- `npm test` - roda os testes (vitest)
- `npm run studio` - abre o Remotion Studio
- `npm run episodio` - monta um episodio
- `npm run verificar` - verifica o episodio contra os criterios

## Pipeline do episodio

`npm run episodio -- <novo|voz|validar|mix|render|produzir|status> EPxxx` (ver `ferramentas/episodio.ts`).
`produzir` roda voz, validar, mix, verificar --video (mede o mix.wav) e render, parando no primeiro erro (boletim reprovado = codigo 1, uso incorreto = 2).
Render medido (EP000, 50,1 s de voz de rascunho, 3004 quadros): 91 s, abaixo da meta de 3 min; `produzir` inteiro levou 99 s.
