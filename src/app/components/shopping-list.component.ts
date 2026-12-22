import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { CATEGORIES, formatPackaging, formatQuantity } from '../domain/formatters';
import { BbqStateService } from '../services/bbq-state.service';

const FEEDBACK_MS = 2000;

@Component({
  selector: 'app-shopping-list',
  template: `
    <section aria-label="Lista de compras" class="space-y-4">
      @for (category of categories(); track category.key) {
        <article class="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
          <h2 class="mb-2 text-lg font-bold">{{ category.title }}</h2>
          <ul class="divide-y divide-stone-200">
            @for (item of category.items; track item.id) {
              <li>
                <label class="flex min-h-14 cursor-pointer items-center gap-3 py-2">
                  <input
                    type="checkbox"
                    class="size-6 shrink-0 accent-orange-700"
                    [checked]="item.checked"
                    (change)="toggle(item.id)"
                  />
                  <span [class]="item.checked ? 'text-stone-500 line-through' : ''">
                    <span class="block font-medium">{{ item.name }}</span>
                    <span class="block text-sm">{{ item.packaging }}</span>
                  </span>
                  <span class="ml-auto shrink-0 text-right text-sm text-stone-600">
                    {{ item.estimate }}
                  </span>
                </label>
              </li>
            }
          </ul>
        </article>
      } @empty {
        <p class="rounded-2xl bg-white p-6 text-center text-stone-600 shadow-sm">
          Adicione pelo menos uma pessoa para ver a lista.
        </p>
      }

      <div class="grid gap-2 sm:grid-cols-[1fr_auto]">
        <button
          type="button"
          class="min-h-14 touch-manipulation rounded-xl bg-green-800 px-6 font-bold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-40"
          [disabled]="categories().length === 0"
          (click)="copy()"
        >
          {{ copyStatus() === 'copied' ? 'Copiado!' : 'Copiar para WhatsApp' }}
        </button>
        <button
          type="button"
          class="min-h-14 touch-manipulation rounded-xl border border-stone-400 bg-white px-6 font-medium hover:bg-stone-50"
          (click)="reset()"
        >
          Resetar
        </button>
      </div>
      <p role="status" [class]="copyStatus() === 'failed' ? 'text-sm text-red-800' : 'sr-only'">
        @switch (copyStatus()) {
          @case ('copied') {
            Lista copiada.
          }
          @case ('failed') {
            Não foi possível copiar. Verifique a permissão do navegador e tente de novo.
          }
        }
      </p>
    </section>
  `,
})
export class ShoppingListComponent {
  private readonly state = inject(BbqStateService);
  private feedbackTimer?: ReturnType<typeof setTimeout>;

  protected readonly copyStatus = signal<'idle' | 'copied' | 'failed'>('idle');
  protected readonly categories = computed(() => {
    const result = this.state.result();
    const checkedItems = this.state.checkedItems();

    return CATEGORIES.map(({ key, title }) => ({
      key,
      title,
      items: result[key].map((item) => ({
        id: item.id,
        name: item.name,
        packaging: formatPackaging(item.packaging, item.unit),
        estimate: formatQuantity(item.quantity, item.unit),
        checked: checkedItems.includes(item.id),
      })),
    })).filter(({ items }) => items.length > 0);
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.feedbackTimer));
  }

  protected toggle(id: string): void {
    this.state.toggleItem(id);
  }

  protected reset(): void {
    this.state.reset();
  }

  protected async copy(): Promise<void> {
    clearTimeout(this.feedbackTimer);
    try {
      // Fora de HTTPS ou localhost, `navigator.clipboard` não existe e cai no catch.
      await navigator.clipboard.writeText(this.state.whatsappText());
      this.copyStatus.set('copied');
      this.feedbackTimer = setTimeout(() => this.copyStatus.set('idle'), FEEDBACK_MS);
    } catch {
      this.copyStatus.set('failed');
    }
  }
}
