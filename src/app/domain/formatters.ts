import { BbqResult, Packaging, Unit } from './types';

/** Categorias na ordem de exibição. */
export const CATEGORIES: readonly { readonly key: keyof BbqResult; readonly title: string }[] = [
  { key: 'carnes', title: '🥩 Carnes' },
  { key: 'acompanhamentos', title: '🥗 Acompanhamentos' },
  { key: 'bebidas', title: '🍻 Bebidas' },
  { key: 'suprimentos', title: '🔥 Suprimentos' },
];

const numberFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

const currencyFormat = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** Ex.: `800 g`, `1,5 kg`, `350 ml`, `2 L`, `1 unidade`. */
export function formatQuantity(quantity: number, unit: Unit): string {
  switch (unit) {
    case 'g':
      return formatScaled(quantity, 'g', 'kg');
    case 'ml':
      return formatScaled(quantity, 'ml', 'L');
    case 'un':
      return `${formatNumber(quantity)} ${quantity === 1 ? 'unidade' : 'unidades'}`;
  }
}

/** Ex.: `50 latas de 350 ml`, `1 saco de 5 kg`. */
export function formatPackaging(packaging: Packaging, unit: Unit): string {
  const label = packaging.count === 1 ? packaging.singular : packaging.plural;
  return `${formatNumber(packaging.count)} ${label} de ${formatQuantity(packaging.size, unit)}`;
}

/** Ex.: `12000` vira `R$ 120,00`. */
export function formatCurrency(cents: number): string {
  return currencyFormat.format(cents / 100);
}

/** Lê `1.234,56`, `1234,56` ou `1234.56` em centavos; `null` se não for um valor válido. */
export function parseCurrency(text: string): number | null {
  const value = text.replace(/^\s*R\$/, '').trim();
  if (/^(\d+|\d{1,3}(\.\d{3})+)(,\d{0,2})?$/.test(value)) {
    return Math.round(Number(value.replaceAll('.', '').replace(',', '.')) * 100);
  }
  return /^\d+\.\d{0,2}$/.test(value) ? Math.round(Number(value) * 100) : null;
}

function formatScaled(quantity: number, small: string, large: string): string {
  return quantity < 1000
    ? `${formatNumber(quantity)} ${small}`
    : `${formatNumber(quantity / 1000)} ${large}`;
}
