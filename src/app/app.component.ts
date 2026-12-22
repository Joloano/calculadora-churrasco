import { Component } from '@angular/core';
import { BbqConfigComponent } from './components/bbq-config.component';
import { CostSplitComponent } from './components/cost-split.component';
import { ShoppingListComponent } from './components/shopping-list.component';

@Component({
  selector: 'app-root',
  imports: [BbqConfigComponent, CostSplitComponent, ShoppingListComponent],
  template: `
    <div class="min-h-dvh bg-stone-100 text-stone-900">
      <div class="mx-auto max-w-5xl px-4 py-6 lg:py-10">
        <header class="mb-6">
          <h1 class="text-3xl font-bold text-orange-800">Calculadora de Churrasco</h1>
          <p class="mt-1 text-stone-600">Informe quem vai e receba a lista de compras pronta.</p>
        </header>
        <main class="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
          <app-bbq-config />
          <app-shopping-list class="lg:col-start-2 lg:row-span-2" />
          <app-cost-split />
        </main>
      </div>
    </div>
  `,
})
export class AppComponent {}
