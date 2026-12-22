<div align="center">

# 🔥 Calculadora de Churrasco

**Informe quem vai e receba a lista de compras pronta para o WhatsApp.**

![Angular 22](https://img.shields.io/badge/Angular-22-dd0031?logo=angular&logoColor=white)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0e7490?logo=tailwindcss&logoColor=white)

<img src="docs/images/desktop.png" alt="Tela no desktop: configuração e rateio à esquerda, lista de compras por categoria à direita" width="720">

</div>

## Sobre

Quantos quilos de carne para 10 adultos e 2 crianças? E de gelo? A Calculadora de Churrasco estima carnes, acompanhamentos, bebidas, carvão e gelo em tempo real e já converte tudo para as embalagens do mercado. Funciona direto no navegador, sem cadastro e sem backend.

## Funcionalidades

- **Cálculo em tempo real** por número de adultos, de adultos que bebem cerveja e de crianças, duração e tipos de carne
- **Embalagens de mercado**, sempre arredondadas para cima: latas de 350 ml, garrafas de 2 L, sacos de 5 kg
- **Lista de compras com checkboxes** para marcar o que já foi comprado
- **Cópia para o WhatsApp**, com seções em negrito e itens comprados riscados
- **Rateio rápido** entre os adultos, cobrando o álcool só de quem bebe
- **Dados salvos no navegador**: a configuração e os itens marcados continuam lá ao reabrir a página

<details>
<summary><strong>Ver no celular</strong></summary>
<br>
<img src="docs/images/mobile.png" alt="Tela no celular, em uma coluna, com botões grandes de menos e mais" width="300">
</details>

<details>
<summary><strong>Ver um trecho do texto gerado para o WhatsApp</strong></summary>

```text
*Lista do churrasco*
10 adultos e 2 crianças, 4 horas

*🥩 Carnes*
- ~Picanha: 3 porções de 500 g~
- Linguiça: 2 pacotes de 1 kg
- Frango: 2 pacotes de 1 kg

*🍻 Bebidas*
- Cerveja: 30 latas de 350 ml
- Refrigerante: 5 garrafas de 2 L
- Água: 4 garrafas de 1,5 L
```

</details>

## Como executar

Você precisa do [Node.js](https://nodejs.org/) 22.22.3+ (ou 24.15+) e do Google Chrome, usado nos testes.

```bash
git clone https://github.com/Joloano/calculadora-churrasco.git
cd calculadora-churrasco
npm install
npm start
```

Depois, abra <http://localhost:4200>.

| Comando | O que faz |
| --- | --- |
| `npm start` | Sobe o servidor de desenvolvimento |
| `npm run typecheck` | Checa os tipos do código e dos testes |
| `npm run test:ci` | Roda os testes unitários no Chrome headless |
| `npm run build` | Gera o build de produção em `dist/` |

## Como o cálculo funciona

As quantidades são estimativas para um churrasco de 4 horas:

| Item | Adulto | Criança |
| --- | --- | --- |
| Carne, dividida igualmente entre os tipos | 400 g | 200 g |
| Pão de alho | 2 un. | 1 un. |
| Arroz cru | 80 g | 40 g |
| Farofa | 40 g | 20 g |
| Vinagrete | 80 g | 40 g |
| Cerveja, só para quem bebe | 1,75 L (5 latas) | – |
| Refrigerante | 500 ml (1 L para quem não bebe) | 750 ml |
| Água | 500 ml | 500 ml |

- **Duração:** cada hora a mais aumenta a comida em 10% e a bebida em 15%.
- **Carvão:** 1 kg por kg de carne, com mínimo de 2 kg.
- **Gelo:** 500 g por litro de bebida.

Para ajustar os valores, edite as constantes em [`calculator.ts`](src/app/domain/calculator.ts).

## Arquitetura

```text
src/app/
├── domain/        # Funções puras, sem Angular: cálculo, formatação e texto do WhatsApp
├── services/      # BbqStateService: estado com Signals e persistência no localStorage
├── components/    # Configuração, lista de compras e rateio
└── app.component.ts
```

O estado fica em `signal()`, e tudo o que deriva dele (lista, texto e rateio) é `computed()`. Como as regras de negócio não dependem do Angular, dá para testá-las sem montar a tela.

## Contribuindo

As melhorias planejadas estão nas [issues](https://github.com/Joloano/calculadora-churrasco/issues). Para contribuir:

1. Crie uma branch a partir da `main`.
2. Siga as convenções do [CLAUDE.md](CLAUDE.md).
3. Confirme que `typecheck`, `test:ci` e `build` passam.
4. Abra um pull request explicando o que mudou e por quê.
