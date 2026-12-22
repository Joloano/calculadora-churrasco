import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { STORAGE_KEY } from './services/bbq-state.service';

describe('AppComponent', () => {
  beforeEach(() => localStorage.removeItem(STORAGE_KEY));
  afterEach(() => localStorage.removeItem(STORAGE_KEY));

  it('atualiza a lista de compras ao mudar a configuração', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const list = root.querySelector('app-shopping-list')!;
    expect(root.querySelector('h1')?.textContent).toContain('Calculadora de Churrasco');
    expect(list.textContent).toContain('30 latas de 350 ml');

    root
      .querySelector<HTMLButtonElement>('[aria-label="Diminuir Adultos que bebem cerveja"]')!
      .click();
    await fixture.whenStable();
    expect(list.textContent).toContain('25 latas de 350 ml');
  });
});
