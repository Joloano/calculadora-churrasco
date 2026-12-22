# Projeto: Calculadora de Churrasco (Angular)

## Objetivo
Aplicação mobile-first onde o usuário informa adultos, crianças, duração e carnes desejadas, recebendo em tempo real a estimativa de carnes, acompanhamentos, bebidas, carvão e gelo, além de uma lista de compras copiável para o WhatsApp.

## Stack & Convenções
- Angular (Standalone Components, sem NgModules) + TypeScript (strict) + Tailwind CSS
- Estado reativo: usar `signal()` e `computed()` (evitar BehaviorSubject/RxJS para estado síncrono de UI)
- Control flow moderno: usar `@if`, `@for` e `@switch` nos templates (não usar `*ngIf`/`*ngFor`)
- Sem backend, sem autenticação, sem bibliotecas pesadas de UI (ex.: Angular Material).

## Regras para o Agente
1. Toda a lógica de cálculo deve ficar em funções puras dentro de `src/app/domain/calculator.ts` (independente do Angular, fácil de testar).
2. Formatação de unidades e texto do WhatsApp devem ficar em `src/app/domain/formatters.ts` e `src/app/domain/whatsapp-formatter.ts`.
3. Estado compartilhado e persistência (`localStorage`) ficam em um serviço `src/app/services/bbq-state.service.ts` usando Signals.
4. Toda fase só termina após rodar e passar `npx tsc --noEmit`, testes unitários (`ng test --watch=false`) e `ng build`.
5. UI limpa, botões `-` e `+` grandes para uso no celular e recálculo imediato.
