# Calculadora de Churrasco

Aplicação mobile-first para planejar um churrasco: informe adultos, crianças, duração e carnes desejadas e receba a estimativa de carnes, acompanhamentos, bebidas, carvão e gelo, com uma lista de compras pronta para copiar no WhatsApp.

**Status:** ambiente configurado; as funcionalidades ainda não foram implementadas.

**Stack:** Angular (Standalone Components e Signals), TypeScript e Tailwind CSS. Sem backend.

As convenções do projeto estão em [CLAUDE.md](CLAUDE.md).

## Desenvolvimento

Requer Node.js 22.22.3+ (ou 24.15+) e Google Chrome para os testes.

```bash
npm install
npm start          # servidor local em http://localhost:4200
npm run typecheck  # checagem de tipos
npm run test:ci    # testes unitários no Chrome headless
npm run build      # build de produção
```
