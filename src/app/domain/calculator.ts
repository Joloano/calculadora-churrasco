import {
  BbqInput,
  BbqItem,
  BbqResult,
  CostSplitInput,
  CostSplitResult,
  MeatId,
  PackageSpec,
  Unit,
} from './types';

interface Product {
  readonly id: string;
  readonly name: string;
  readonly unit: Unit;
  readonly pack: PackageSpec;
}

interface Portion {
  readonly adult: number;
  readonly child: number;
}

interface Guests {
  readonly adults: number;
  readonly children: number;
}

const CUT_PORTION: PackageSpec = { singular: 'porção', plural: 'porções', size: 500 };
const MEAT_PACK: PackageSpec = { singular: 'pacote', plural: 'pacotes', size: 1000 };

export const MEAT_CATALOG: Readonly<
  Record<MeatId, { readonly name: string; readonly pack: PackageSpec }>
> = {
  picanha: { name: 'Picanha', pack: CUT_PORTION },
  maminha: { name: 'Maminha', pack: CUT_PORTION },
  fraldinha: { name: 'Fraldinha', pack: CUT_PORTION },
  costela: { name: 'Costela', pack: CUT_PORTION },
  linguica: { name: 'Linguiça', pack: MEAT_PACK },
  frango: { name: 'Frango', pack: MEAT_PACK },
  coracao: { name: 'Coração de frango', pack: MEAT_PACK },
};

// Consumo médio por pessoa em um churrasco de BASE_HOURS horas.
const BASE_HOURS = 4;
const MEAT_PORTION: Portion = { adult: 400, child: 200 };

const SIDES: readonly (Product & { readonly portion: Portion })[] = [
  {
    id: 'pao-de-alho',
    name: 'Pão de alho',
    unit: 'un',
    pack: { singular: 'pacote', plural: 'pacotes', size: 5 },
    portion: { adult: 2, child: 1 },
  },
  {
    id: 'arroz',
    name: 'Arroz (cru)',
    unit: 'g',
    pack: { singular: 'pacote', plural: 'pacotes', size: 1000 },
    portion: { adult: 80, child: 40 },
  },
  {
    id: 'farofa',
    name: 'Farofa',
    unit: 'g',
    pack: { singular: 'pacote', plural: 'pacotes', size: 500 },
    portion: { adult: 40, child: 20 },
  },
  {
    id: 'vinagrete',
    name: 'Vinagrete',
    unit: 'g',
    pack: { singular: 'pote', plural: 'potes', size: 500 },
    portion: { adult: 80, child: 40 },
  },
];

const BEER: Product = {
  id: 'cerveja',
  name: 'Cerveja',
  unit: 'ml',
  pack: { singular: 'lata', plural: 'latas', size: 350 },
};
const SODA: Product = {
  id: 'refrigerante',
  name: 'Refrigerante',
  unit: 'ml',
  pack: { singular: 'garrafa', plural: 'garrafas', size: 2000 },
};
const WATER: Product = {
  id: 'agua',
  name: 'Água',
  unit: 'ml',
  pack: { singular: 'garrafa', plural: 'garrafas', size: 1500 },
};
const BEER_PORTION: Portion = { adult: 1750, child: 0 };
const SODA_PORTION: Portion = { adult: 500, child: 0 };
const SODA_PORTION_WITHOUT_ALCOHOL: Portion = { adult: 1000, child: 750 };
const WATER_PORTION: Portion = { adult: 500, child: 500 };

const CHARCOAL: Product = {
  id: 'carvao',
  name: 'Carvão',
  unit: 'g',
  pack: { singular: 'saco', plural: 'sacos', size: 5000 },
};
const ICE: Product = {
  id: 'gelo',
  name: 'Gelo',
  unit: 'g',
  pack: { singular: 'saco', plural: 'sacos', size: 5000 },
};
const CHARCOAL_PER_MEAT_GRAM = 1;
/** Mínimo para acender a churrasqueira, mesmo com pouca ou nenhuma carne. */
const MIN_CHARCOAL = 2000;
const ICE_GRAMS_PER_DRINK_ML = 0.5;

export function calculateBbq(input: BbqInput): BbqResult {
  const guests: Guests = {
    adults: Math.floor(nonNegative(input.adults)),
    children: Math.floor(nonNegative(input.children)),
  };
  const drinkers = Math.min(guests.adults, Math.floor(nonNegative(input.adultsDrinkingAlcohol)));
  const hours = nonNegative(input.durationHours);

  if (guests.adults + guests.children === 0 || hours === 0) {
    return { carnes: [], acompanhamentos: [], bebidas: [], suprimentos: [] };
  }

  const foodFactor = durationFactor(hours, 0.1);
  const drinkFactor = durationFactor(hours, 0.15);

  const carnes = calculateMeats(guests, foodFactor, input.meats);
  const acompanhamentos = input.includeSides
    ? toItems(SIDES.map((side) => toItem(side, totalFor(guests, side.portion) * foodFactor)))
    : [];
  const bebidas = calculateDrinks(guests, drinkers, drinkFactor);
  const suprimentos = toItems([
    toItem(CHARCOAL, Math.max(MIN_CHARCOAL, sumQuantity(carnes) * CHARCOAL_PER_MEAT_GRAM)),
    toItem(ICE, sumQuantity(bebidas) * ICE_GRAMS_PER_DRINK_ML),
  ]);

  return { carnes, acompanhamentos, bebidas, suprimentos };
}

/**
 * Divide o gasto entre os adultos; crianças não pagam. Cada parte é arredondada para
 * cima no centavo, para que a soma nunca fique abaixo do total.
 */
export function splitCost(input: CostSplitInput): CostSplitResult {
  const { totalCents, alcoholCents, adults, adultsDrinkingAlcohol } = input;

  if (adults <= 0) {
    return { status: 'no-adults' };
  }
  if (alcoholCents > totalCents) {
    return { status: 'alcohol-exceeds-total' };
  }
  if (alcoholCents > 0 && adultsDrinkingAlcohol <= 0) {
    return { status: 'no-drinkers' };
  }

  const nonDrinkerCents = Math.ceil((totalCents - alcoholCents) / adults);
  const alcoholShare = alcoholCents > 0 ? Math.ceil(alcoholCents / adultsDrinkingAlcohol) : 0;
  return { status: 'ok', nonDrinkerCents, drinkerCents: nonDrinkerCents + alcoholShare };
}

/** Divide o peso total de carne igualmente entre os tipos selecionados. */
function calculateMeats(guests: Guests, factor: number, meats: readonly MeatId[]): BbqItem[] {
  const selected = [...new Set(meats)];
  const gramsPerMeat = (totalFor(guests, MEAT_PORTION) * factor) / selected.length;

  return toItems(
    selected.map((id) => toItem({ id, unit: 'g', ...MEAT_CATALOG[id] }, gramsPerMeat)),
  );
}

function calculateDrinks(guests: Guests, drinkers: number, factor: number): BbqItem[] {
  const drinking: Guests = { adults: drinkers, children: 0 };
  const notDrinking: Guests = { adults: guests.adults - drinkers, children: guests.children };
  const soda =
    totalFor(drinking, SODA_PORTION) + totalFor(notDrinking, SODA_PORTION_WITHOUT_ALCOHOL);

  return toItems([
    toItem(BEER, totalFor(drinking, BEER_PORTION) * factor),
    toItem(SODA, soda * factor),
    toItem(WATER, totalFor(guests, WATER_PORTION) * factor),
  ]);
}

/** 1 na duração base, variando `ratePerHour` por hora, limitado entre 2h e 12h. */
function durationFactor(hours: number, ratePerHour: number): number {
  const effectiveHours = Math.min(12, Math.max(2, hours));
  return 1 + (effectiveHours - BASE_HOURS) * ratePerHour;
}

function totalFor(guests: Guests, portion: Portion): number {
  return guests.adults * portion.adult + guests.children * portion.child;
}

function toItem(product: Product, rawQuantity: number): BbqItem {
  // Arredondar antes de dividir evita que erros de ponto flutuante criem uma embalagem extra.
  const quantity = Math.round(rawQuantity);
  return {
    id: product.id,
    name: product.name,
    quantity,
    unit: product.unit,
    packaging: { ...product.pack, count: Math.ceil(quantity / product.pack.size) },
  };
}

function toItems(items: readonly BbqItem[]): BbqItem[] {
  return items.filter((item) => item.quantity > 0);
}

function sumQuantity(items: readonly BbqItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}

function nonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}
