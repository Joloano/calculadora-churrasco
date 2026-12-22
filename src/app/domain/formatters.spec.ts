import { formatCurrency, formatPackaging, formatQuantity, parseCurrency } from './formatters';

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

  it('formata centavos em reais', () => {
    expect(formatCurrency(123456)).toBe('R$\u00a01.234,56');
  });

  it('lê valores em reais nos formatos comuns', () => {
    expect(parseCurrency('350')).toBe(35000);
    expect(parseCurrency('350,5')).toBe(35050);
    expect(parseCurrency('350,')).toBe(35000);
    expect(parseCurrency('1.234,56')).toBe(123456);
    expect(parseCurrency('1.234')).toBe(123400);
    expect(parseCurrency('1234.56')).toBe(123456);
    expect(parseCurrency(' R$ 19,99 ')).toBe(1999);
  });

  it('rejeita textos que não são valores', () => {
    for (const text of ['', 'abc', '-10', '1,234', '1.2,5', '10,5,5']) {
      expect(parseCurrency(text)).withContext(text).toBeNull();
    }
  });
});
