import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BbqStateService, DEFAULT_INPUT, STORAGE_KEY } from '../services/bbq-state.service';
import { ShoppingListComponent } from './shopping-list.component';

describe('ShoppingListComponent', () => {
  let fixture: ComponentFixture<ShoppingListComponent>;
  let state: BbqStateService;
  let root: HTMLElement;

  beforeEach(async () => {
    localStorage.removeItem(STORAGE_KEY);
    fixture = TestBed.createComponent(ShoppingListComponent);
    state = TestBed.inject(BbqStateService);
    root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });
  afterEach(() => localStorage.removeItem(STORAGE_KEY));

  const copyButton = () => root.querySelectorAll('button')[0];
  const resetButton = () => root.querySelectorAll('button')[1];

  it('mostra um card por categoria com itens', async () => {
    expect(root.querySelectorAll('article').length).toBe(4);
    state.updateInput({ includeSides: false });
    await fixture.whenStable();
    expect(root.querySelectorAll('article').length).toBe(3);
  });

  it('marca o item como comprado no serviço', async () => {
    const checkbox = root.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    checkbox.click();
    await fixture.whenStable();
    expect(state.checkedItems()).toEqual(['picanha']);
    expect(checkbox.checked).toBeTrue();
  });

  it('copia o texto e mostra "Copiado!" por um tempo', async () => {
    const writeText = spyOn(navigator.clipboard, 'writeText').and.resolveTo();
    jasmine.clock().install();
    try {
      copyButton().click();
      await Promise.resolve();
      await Promise.resolve();
      fixture.detectChanges();
      expect(writeText).toHaveBeenCalledOnceWith(state.whatsappText());
      expect(copyButton().textContent).toContain('Copiado!');

      jasmine.clock().tick(2000);
      fixture.detectChanges();
      expect(copyButton().textContent).toContain('Copiar para WhatsApp');
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('avisa quando não consegue copiar', async () => {
    spyOn(navigator.clipboard, 'writeText').and.rejectWith(new Error('negado'));
    copyButton().click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(root.querySelector('[role="status"]')?.textContent).toContain('Não foi possível copiar');
    expect(copyButton().textContent).not.toContain('Copiado!');
  });

  it('reseta a entrada e os itens marcados', async () => {
    state.updateInput({ adults: 3 });
    state.toggleItem('gelo');
    await fixture.whenStable();
    resetButton().click();
    expect(state.input()).toEqual(DEFAULT_INPUT);
    expect(state.checkedItems()).toEqual([]);
  });

  it('mostra o aviso e desativa a cópia sem pessoas', async () => {
    state.updateInput({ adults: 0, children: 0 });
    await fixture.whenStable();
    expect(root.textContent).toContain('Adicione pelo menos uma pessoa');
    expect(copyButton().disabled).toBeTrue();
  });
});
