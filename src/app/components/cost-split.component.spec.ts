import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BbqStateService, STORAGE_KEY } from '../services/bbq-state.service';
import { CostSplitComponent } from './cost-split.component';

describe('CostSplitComponent', () => {
  let fixture: ComponentFixture<CostSplitComponent>;
  let state: BbqStateService;
  let root: HTMLElement;

  beforeEach(async () => {
    localStorage.removeItem(STORAGE_KEY);
    fixture = TestBed.createComponent(CostSplitComponent);
    state = TestBed.inject(BbqStateService);
    state.updateInput({ adults: 10, adultsDrinkingAlcohol: 6 });
    root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });
  afterEach(() => localStorage.removeItem(STORAGE_KEY));

  async function type(total: string, alcohol = ''): Promise<void> {
    const fields = root.querySelectorAll('input');
    [total, alcohol].forEach((value, index) => {
      fields[index].value = value;
      fields[index].dispatchEvent(new Event('input'));
    });
    await fixture.whenStable();
  }

  /** Textos das linhas do resultado, com espaços normalizados. */
  function shares(): string[] {
    return [...root.querySelectorAll('li')].map((li) =>
      [...li.children].map((child) => child.textContent?.replace(/\s+/g, ' ').trim()).join(': '),
    );
  }

  it('começa fechado e sem resultado', () => {
    expect(root.querySelector('details')?.open).toBeFalse();
    expect(shares()).toEqual([]);
  });

  it('mostra um valor único sem gasto com álcool', async () => {
    await type('1.000,00');
    expect(shares()).toEqual(['Cada adulto (10): R$ 100,00']);
  });

  it('diferencia quem bebe de quem não bebe', async () => {
    await type('1000', '300');
    expect(shares()).toEqual(['Quem bebe (6): R$ 120,00', 'Quem não bebe (4): R$ 70,00']);
  });

  it('recalcula quando o número de adultos muda', async () => {
    await type('1000', '300');
    state.updateInput({ adults: 6 });
    await fixture.whenStable();
    expect(shares()).toEqual(['Quem bebe (6): R$ 166,67']);
  });

  it('mostra um aviso em vez de valores quando não dá para dividir', async () => {
    await type('abc');
    expect(root.textContent).toContain('Digite um valor válido');
    await type('100', '200');
    expect(root.textContent).toContain('não pode ser maior que o total');
    state.updateInput({ adults: 0 });
    await fixture.whenStable();
    expect(root.textContent).toContain('Adicione pelo menos um adulto');
    expect(shares()).toEqual([]);
  });
});
