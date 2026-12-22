import { calculateBbq } from './calculator';
import { BbqInput } from './types';
import { formatWhatsappText } from './whatsapp-formatter';

const INPUT: BbqInput = {
  adults: 10,
  adultsDrinkingAlcohol: 10,
  children: 4,
  durationHours: 4,
  meats: ['picanha', 'linguica'],
  includeSides: true,
};

function format(input: BbqInput, checkedItems?: readonly string[]): string {
  return formatWhatsappText(input, calculateBbq(input), checkedItems);
}

describe('formatWhatsappText', () => {
  it('gera a lista completa organizada por seções', () => {
    expect(format(INPUT)).toBe(
      [
        '*Lista do churrasco*',
        '10 adultos e 4 crianças, 4 horas',
        '',
        '*🥩 Carnes*',
        '- Picanha: 5 porções de 500 g',
        '- Linguiça: 3 pacotes de 1 kg',
        '',
        '*🥗 Acompanhamentos*',
        '- Pão de alho: 5 pacotes de 5 unidades',
        '- Arroz (cru): 1 pacote de 1 kg',
        '- Farofa: 1 pacote de 500 g',
        '- Vinagrete: 2 potes de 500 g',
        '',
        '*🍻 Bebidas*',
        '- Cerveja: 50 latas de 350 ml',
        '- Refrigerante: 4 garrafas de 2 L',
        '- Água: 5 garrafas de 1,5 L',
        '',
        '*🔥 Suprimentos*',
        '- Carvão: 1 saco de 5 kg',
        '- Gelo: 4 sacos de 5 kg',
      ].join('\n'),
    );
  });

  it('risca apenas os itens já marcados', () => {
    const text = format(INPUT, ['picanha']);
    expect(text).toContain('- ~Picanha: 5 porções de 500 g~');
    expect(text).toContain('- Linguiça: 3 pacotes de 1 kg');
  });

  it('omite seções vazias e usa o singular', () => {
    const text = format({ ...INPUT, adults: 1, children: 0, durationHours: 1, meats: [] });
    expect(text).toContain('\n1 adulto, 1 hora\n');
    expect(text).not.toContain('Carnes');
  });

  it('retorna texto vazio quando não há nada a comprar', () => {
    expect(format({ ...INPUT, adults: 0, children: 0 })).toBe('');
  });
});
