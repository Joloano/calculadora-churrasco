export type MeatId =
  'picanha' | 'maminha' | 'fraldinha' | 'costela' | 'linguica' | 'frango' | 'coracao';

/** Unidade base das quantidades: gramas, mililitros ou unidades. */
export type Unit = 'g' | 'ml' | 'un';

export interface BbqInput {
  readonly adults: number;
  /** Quantos dos adultos bebem álcool; nunca maior que `adults`. */
  readonly adultsDrinkingAlcohol: number;
  readonly children: number;
  readonly durationHours: number;
  readonly meats: readonly MeatId[];
  readonly includeSides: boolean;
}

/** Embalagem comercial; `size` usa a mesma unidade do item. */
export interface PackageSpec {
  readonly singular: string;
  readonly plural: string;
  readonly size: number;
}

export interface Packaging extends PackageSpec {
  /** Número de embalagens, sempre arredondado para cima. */
  readonly count: number;
}

export interface BbqItem {
  readonly id: string;
  readonly name: string;
  /** Quantidade estimada, antes do arredondamento para embalagens. */
  readonly quantity: number;
  readonly unit: Unit;
  readonly packaging: Packaging;
}

/** Itens sem quantidade necessária não aparecem nas listas. */
export interface BbqResult {
  readonly carnes: readonly BbqItem[];
  readonly acompanhamentos: readonly BbqItem[];
  readonly bebidas: readonly BbqItem[];
  readonly suprimentos: readonly BbqItem[];
}

/** Valores em centavos, para evitar erros de ponto flutuante. */
export interface CostSplitInput {
  readonly totalCents: number;
  /** Parte do total gasta com bebidas alcoólicas, paga só por quem bebe. */
  readonly alcoholCents: number;
  readonly adults: number;
  readonly adultsDrinkingAlcohol: number;
}

export type CostSplitResult =
  | {
      readonly status: 'ok';
      readonly drinkerCents: number;
      readonly nonDrinkerCents: number;
    }
  | { readonly status: 'no-adults' | 'no-drinkers' | 'alcohol-exceeds-total' };
