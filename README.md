# Arquivo Nobel (`angular-nobel-archive`)

Explorador histórico do Prêmio Nobel desenvolvido em **Angular 22**, **TypeScript** e **Signals**, consumindo em tempo real a **Nobel Prize API v2.1** (pública e sem chave de API).

![Captura de tela do Arquivo Nobel](docs/screenshot.png)

## Funcionalidades

- **Abas por categoria**: navegue por **Todas**, **Física** (`phy`), **Química** (`che`), **Medicina** (`med`), **Literatura** (`lit`), **Paz** (`pea`) e **Economia** (`eco`).
- **Filtro por década ou ano específico**: consulte períodos completos (de 1901 aos anos 2020) ou um ano exato com paginação integrada.
- **Busca textual instantânea**: filtre laureados, motivações e anos dentro da consulta atual.
- **Gráfico SVG acessível**: visualização de barras horizontais mostrando a distribuição por categoria dos prêmios carregados, com `role="img"`, `<title>` e `<desc>`.
- **Modal de detalhes do laureado**: apresenta motivação oficial, ano, data do anúncio, fração do prêmio, valor nominal e valor ajustado pela inflação em SEK, além de link para o arquivo oficial.
- **Coleção de Laureados Salvos**: salve seus laureados favoritos com persistência em `localStorage`.
- **Estados completos**: skeletons de carregamento, tratamento de erro com botão de nova tentativa e estado vazio com limpeza rápida de filtros.

## API pública utilizada

- **Nobel Prize API v2.1** (pública e sem chave):
  - `GET https://api.nobelprize.org/2.1/nobelPrizes?limit=25&offset=0&sort=desc&nobelPrizeCategory=...&nobelPrizeYear=...`

## Stack

- **Angular 22.3.4** (Standalone Components, Signals, `@if`/`@for`, `provideHttpClient`)
- **TypeScript** (modo `strict`)
- **Vitest** + **jsdom** + `provideHttpClientTesting()` (31 testes unitários e de componente com HTTP mockado)
- **ESLint** (`angular-eslint`)
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura do projeto

```text
src/
├── app/
│   ├── components/
│   │   ├── category-chart/     # Gráfico SVG acessível de distribuição por categoria
│   │   └── laureate-modal/     # Modal de detalhes com motivação e valores em SEK
│   ├── models/
│   │   └── nobel.model.ts      # Interfaces da API v2.1 e constantes de filtros
│   ├── services/
│   │   ├── nobel-api.service.ts        # Consulta HttpClient à Nobel Prize API v2.1
│   │   └── saved-laureates.service.ts  # Persistência de laureados em localStorage
│   ├── utils/
│   │   └── nobel-mapper.ts     # Mapeamento, estatísticas e formatação pt-BR/SEK
│   ├── app.ts / app.html / app.scss
│   └── app.spec.ts
└── styles.scss
```

## Como executar localmente

```bash
npm install
npm start        # Servidor de desenvolvimento em http://localhost:4200
npm run lint     # Verificação de lint (angular-eslint)
npm test         # Testes unitários e de componente (Vitest)
npm run build    # Build de produção
```
