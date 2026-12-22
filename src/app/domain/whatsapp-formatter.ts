import { CATEGORIES, formatNumber, formatPackaging } from './formatters';
import { BbqInput, BbqItem, BbqResult } from './types';

/**
 * Lista de compras com a marcação do WhatsApp (`*negrito*`, `~riscado~`).
 * Itens em `checkedItems` saem riscados. Sem itens a comprar, retorna texto vazio.
 */
export function formatWhatsappText(
  input: BbqInput,
  result: BbqResult,
  checkedItems: readonly string[] = [],
): string {
  const sections = CATEGORIES.filter(({ key }) => result[key].length > 0).map(({ key, title }) =>
    [`*${title}*`, ...result[key].map((item) => formatItem(item, checkedItems))].join('\n'),
  );

  if (sections.length === 0) {
    return '';
  }
  return [`*Lista do churrasco*\n${formatSummary(input)}`, ...sections].join('\n\n');
}

function formatItem(item: BbqItem, checkedItems: readonly string[]): string {
  const text = `${item.name}: ${formatPackaging(item.packaging, item.unit)}`;
  return checkedItems.includes(item.id) ? `- ~${text}~` : `- ${text}`;
}

function formatSummary({ adults, children, durationHours }: BbqInput): string {
  const guests = [
    ...(adults > 0 ? [pluralize(adults, 'adulto', 'adultos')] : []),
    ...(children > 0 ? [pluralize(children, 'criança', 'crianças')] : []),
  ].join(' e ');
  return `${guests}, ${pluralize(durationHours, 'hora', 'horas')}`;
}

function pluralize(count: number, singular: string, plural: string): string {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}
