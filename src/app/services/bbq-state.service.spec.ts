import { TestBed } from '@angular/core/testing';
import { calculateBbq } from '../domain/calculator';
import { BbqStateService, DEFAULT_INPUT, STORAGE_KEY } from './bbq-state.service';

/** Cria uma instância nova, como em um recarregamento da página. */
function loadService(): BbqStateService {
  TestBed.resetTestingModule();
  return TestBed.inject(BbqStateService);
}

function loadServiceWith(stored: string): BbqStateService {
  localStorage.setItem(STORAGE_KEY, stored);
  return loadService();
}

describe('BbqStateService', () => {
  beforeEach(() => localStorage.removeItem(STORAGE_KEY));
  afterEach(() => localStorage.removeItem(STORAGE_KEY));

  it('começa com o estado padrão quando não há nada salvo', () => {
    const service = loadService();
    expect(service.input()).toEqual(DEFAULT_INPUT);
    expect(service.checkedItems()).toEqual([]);
  });

  it('recalcula o resultado e o texto quando a entrada muda', () => {
    const service = loadService();
    service.updateInput({ adults: 20, children: 0, meats: ['picanha'] });

    expect(service.result()).toEqual(calculateBbq(service.input()));
    expect(service.result().carnes[0].quantity).toBe(8000);
    expect(service.whatsappText()).toContain('20 adultos, 4 horas');
    expect(service.whatsappText()).toContain('- Picanha: 16 porções de 500 g');
  });

  it('marca e desmarca itens, refletindo no texto', () => {
    const service = loadService();
    service.toggleItem('carvao');
    service.toggleItem('gelo');
    expect(service.checkedItems()).toEqual(['carvao', 'gelo']);
    expect(service.whatsappText()).toContain('- ~Carvão:');

    service.toggleItem('carvao');
    expect(service.checkedItems()).toEqual(['gelo']);
    expect(service.whatsappText()).toContain('- Carvão:');
  });

  it('volta ao estado padrão ao resetar', () => {
    const service = loadService();
    service.updateInput({ adults: 3, includeSides: false });
    service.toggleItem('gelo');

    service.reset();
    expect(service.input()).toEqual(DEFAULT_INPUT);
    expect(service.checkedItems()).toEqual([]);
  });

  describe('adultsDrinkingAlcohol', () => {
    it('é limitado ao tentar passar de adults', () => {
      const service = loadService();
      service.updateInput({ adultsDrinkingAlcohol: 50 });
      expect(service.input().adultsDrinkingAlcohol).toBe(10);
    });

    it('diminui junto quando adults diminui', () => {
      const service = loadService();
      service.updateInput({ adults: 3 });
      expect(service.input().adultsDrinkingAlcohol).toBe(3);
    });

    it('é corrigido ao carregar um estado salvo inconsistente', () => {
      const service = loadServiceWith(
        JSON.stringify({ input: { ...DEFAULT_INPUT, adults: 4, adultsDrinkingAlcohol: 9 } }),
      );
      expect(service.input().adultsDrinkingAlcohol).toBe(4);
    });
  });

  it('zera valores negativos e ignora valores inválidos', () => {
    const service = loadService();
    service.updateInput({ children: -1, durationHours: Number.NaN });
    expect(service.input().children).toBe(0);
    expect(service.input().durationHours).toBe(4);
  });

  it('salva no localStorage e restaura na próxima inicialização', () => {
    const service = loadService();
    service.updateInput({ adults: 7, meats: ['costela'] });
    service.toggleItem('costela');
    TestBed.tick();

    const restored = loadService();
    expect(restored).not.toBe(service);
    expect(restored.input()).toEqual({ ...DEFAULT_INPUT, adults: 7, meats: ['costela'] });
    expect(restored.checkedItems()).toEqual(['costela']);
  });

  for (const stored of ['{invalido', 'null', '42', '[]', '{"input":null,"checkedItems":{}}']) {
    it(`usa o estado padrão quando o conteúdo salvo é ${stored}`, () => {
      const service = loadServiceWith(stored);
      expect(service.input()).toEqual(DEFAULT_INPUT);
      expect(service.checkedItems()).toEqual([]);
    });
  }

  it('aproveita os campos válidos de um estado parcialmente corrompido', () => {
    const service = loadServiceWith(
      JSON.stringify({
        input: { adults: 8, children: 'x', meats: ['picanha', 'toString', 1, 'picanha'] },
        checkedItems: ['gelo', 5, 'gelo'],
      }),
    );
    expect(service.input()).toEqual({ ...DEFAULT_INPUT, adults: 8, meats: ['picanha'] });
    expect(service.checkedItems()).toEqual(['gelo']);
  });

  it('continua funcionando quando o localStorage está bloqueado', () => {
    spyOn(Storage.prototype, 'getItem').and.throwError('bloqueado');
    const setItem = spyOn(Storage.prototype, 'setItem').and.throwError('bloqueado');

    const service = loadService();
    service.updateInput({ adults: 5 });
    expect(() => TestBed.tick()).not.toThrow();
    expect(setItem).toHaveBeenCalled();
    expect(service.input().adults).toBe(5);
  });
});
