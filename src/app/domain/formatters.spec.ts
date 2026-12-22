import { formatPackaging, formatQuantity } from './formatters';

describe('formatters', () => {
  it('formata peso, volume e unidades', () => {
    expect(formatQuantity(800, 'g')).toBe('800 g');
    expect(formatQuantity(1500, 'g')).toBe('1,5 kg');
    expect(formatQuantity(350, 'ml')).toBe('350 ml');
    expect(formatQuantity(2000, 'ml')).toBe('2 L');
    expect(formatQuantity(1, 'un')).toBe('1 unidade');
    expect(formatQuantity(24, 'un')).toBe('24 unidades');
  });

  it('formata embalagens no singular e no plural', () => {
    const lata = { singular: 'lata', plural: 'latas', size: 350 };
    expect(formatPackaging({ ...lata, count: 1 }, 'ml')).toBe('1 lata de 350 ml');
    expect(formatPackaging({ ...lata, count: 50 }, 'ml')).toBe('50 latas de 350 ml');
  });
});
