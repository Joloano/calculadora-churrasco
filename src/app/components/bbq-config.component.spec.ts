import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BbqStateService, STORAGE_KEY } from '../services/bbq-state.service';
import { BbqConfigComponent } from './bbq-config.component';

describe('BbqConfigComponent', () => {
  let fixture: ComponentFixture<BbqConfigComponent>;
  let state: BbqStateService;

  beforeEach(async () => {
    localStorage.removeItem(STORAGE_KEY);
    fixture = TestBed.createComponent(BbqConfigComponent);
    state = TestBed.inject(BbqStateService);
    await fixture.whenStable();
  });
  afterEach(() => localStorage.removeItem(STORAGE_KEY));

  function button(name: string): HTMLButtonElement {
    const buttons = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];
    const found = buttons.find(
      (b) => b.getAttribute('aria-label') === name || b.textContent?.trim() === name,
    );
    if (!found) throw new Error(`Botão não encontrado: ${name}`);
    return found;
  }

  async function click(name: string): Promise<void> {
    button(name).click();
    await fixture.whenStable();
  }

  it('altera os contadores', async () => {
    await click('Aumentar Adultos');
    await click('Diminuir Crianças');
    expect(state.input().adults).toBe(11);
    expect(state.input().children).toBe(1);
  });

  it('desativa os botões nos limites', async () => {
    state.updateInput({ adults: 2, adultsDrinkingAlcohol: 2, children: 0 });
    await fixture.whenStable();
    expect(button('Aumentar Adultos que bebem cerveja').disabled).toBeTrue();
    expect(button('Diminuir Crianças').disabled).toBeTrue();
    expect(button('Aumentar Adultos').disabled).toBeFalse();
  });

  it('seleciona a duração', async () => {
    await click('8h');
    expect(state.input().durationHours).toBe(8);
    expect(button('8h').getAttribute('aria-pressed')).toBe('true');
    expect(button('4h').getAttribute('aria-pressed')).toBe('false');
  });

  it('adiciona e remove carnes mantendo a ordem do catálogo', async () => {
    await click('Costela');
    expect(state.input().meats).toEqual(['picanha', 'costela', 'linguica', 'frango']);
    await click('Picanha');
    expect(state.input().meats).toEqual(['costela', 'linguica', 'frango']);
    expect(button('Picanha').getAttribute('aria-pressed')).toBe('false');
  });

  it('liga e desliga os acompanhamentos', async () => {
    const toggle = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      '[role="switch"]',
    )!;
    toggle.click();
    await fixture.whenStable();
    expect(state.input().includeSides).toBeFalse();
    expect(toggle.checked).toBeFalse();
  });
});
