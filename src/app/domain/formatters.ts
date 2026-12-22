import { Packaging, Unit } from './types';

const numberFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

/** Ex.: `800 g`, `1,5 kg`, `350 ml`, `2 L`, `1 unidade`. */
export function formatQuantity(quantity: number, unit: Unit): string {
  switch (unit) {
    case 'g':
      return formatScaled(quantity, 'g', 'kg');
    case 'ml':
      return formatScaled(quantity, 'ml', 'L');
    case 'un':
      return `${numberFormat.format(quantity)} ${quantity === 1 ? 'unidade' : 'unidades'}`;
  }
}

/** Ex.: `50 latas de 350 ml`, `1 saco de 5 kg`. */
export function formatPackaging(packaging: Packaging, unit: Unit): string {
  const label = packaging.count === 1 ? packaging.singular : packaging.plural;
  return `${numberFormat.format(packaging.count)} ${label} de ${formatQuantity(packaging.size, unit)}`;
}

function formatScaled(quantity: number, small: string, large: string): string {
  return quantity < 1000
    ? `${numberFormat.format(quantity)} ${small}`
    : `${numberFormat.format(quantity / 1000)} ${large}`;
}
