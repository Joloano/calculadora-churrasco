import { calculateBbq } from './calculator';
import { BbqInput, BbqItem } from './types';

const BASE: BbqInput = {
  adults: 10,
  children: 0,
  durationHours: 4,
  meats: ['picanha', 'linguica'],
  includeAlcohol: true,
};
const EMPTY = { carnes: [], acompanhamentos: [], bebidas: [], suprimentos: [] };

/** Resume os itens como `{ id: [quantidade, embalagens] }`. */
function summarize(items: readonly BbqItem[]): Record<string, [number, number]> {
  return Object.fromEntries(items.map((i) => [i.id, [i.quantity, i.packaging.count]]));
}

function totalQuantity(items: readonly BbqItem[]): number {
  return items.reduce((total, i) => total + i.quantity, 0);
}

describe('calculateBbq', () => {
  it('retorna categorias vazias para 0 pessoas', () => {
    expect(calculateBbq({ ...BASE, adults: 0, children: 0 })).toEqual(EMPTY);
  });

  it('calcula apenas adultos sem álcool', () => {
    const result = calculateBbq({ ...BASE, includeAlcohol: false });

    expect(summarize(result.carnes)).toEqual({ picanha: [2000, 4], linguica: [2000, 2] });
    expect(summarize(result.bebidas)).toEqual({ refrigerante: [10000, 5], agua: [5000, 4] });
    expect(summarize(result.suprimentos)).toEqual({ carvao: [4000, 1], gelo: [7500, 2] });
  });

  it('calcula um mix de adultos e crianças', () => {
    const result = calculateBbq({ ...BASE, children: 4 });

    expect(summarize(result.carnes)).toEqual({ picanha: [2400, 5], linguica: [2400, 3] });
    expect(summarize(result.acompanhamentos)).toEqual({
      'pao-de-alho': [24, 5],
      arroz: [960, 1],
      farofa: [480, 1],
      vinagrete: [960, 2],
    });
    expect(summarize(result.bebidas)).toEqual({
      cerveja: [17500, 50],
      refrigerante: [8000, 4],
      agua: [7000, 5],
    });
    expect(summarize(result.suprimentos)).toEqual({ carvao: [4800, 1], gelo: [16250, 4] });
  });

  it('não inclui cerveja quando só há crianças', () => {
    const { bebidas } = calculateBbq({ ...BASE, adults: 0, children: 5 });
    expect(bebidas.map((i) => i.id)).toEqual(['refrigerante', 'agua']);
  });

  it('aumenta as quantidades de 4h para 8h', () => {
    const short = calculateBbq({ ...BASE, durationHours: 4 });
    const long = calculateBbq({ ...BASE, durationHours: 8 });

    expect(totalQuantity(short.carnes)).toBe(4000);
    expect(totalQuantity(long.carnes)).toBe(5600);
    expect(summarize(short.bebidas)['cerveja']).toEqual([17500, 50]);
    expect(summarize(long.bebidas)['cerveja']).toEqual([28000, 80]);
    expect(summarize(short.suprimentos)).toEqual({ carvao: [4000, 1], gelo: [13750, 3] });
    expect(summarize(long.suprimentos)).toEqual({ carvao: [5600, 2], gelo: [22000, 5] });
  });

  it('concentra todo o peso quando há apenas 1 tipo de carne', () => {
    const { carnes } = calculateBbq({ ...BASE, meats: ['picanha'] });
    expect(summarize(carnes)).toEqual({ picanha: [4000, 8] });
  });

  it('ignora carnes repetidas', () => {
    const { carnes } = calculateBbq({ ...BASE, meats: ['picanha', 'picanha'] });
    expect(summarize(carnes)).toEqual({ picanha: [4000, 8] });
  });

  it('mantém o carvão mínimo quando nenhuma carne é selecionada', () => {
    const result = calculateBbq({ ...BASE, meats: [] });
    expect(result.carnes).toEqual([]);
    expect(summarize(result.suprimentos)['carvao']).toEqual([2000, 1]);
  });

  it('trata valores negativos ou inválidos como zero', () => {
    expect(calculateBbq({ ...BASE, adults: -3, children: Number.NaN })).toEqual(EMPTY);
    expect(calculateBbq({ ...BASE, durationHours: 0 })).toEqual(EMPTY);
  });
});
