import { Component, computed, inject, signal } from '@angular/core';
import { splitCost } from '../domain/calculator';
import { formatCurrency, parseCurrency } from '../domain/formatters';
import { BbqStateService } from '../services/bbq-state.service';

const INVALID_VALUE = 'Digite um valor válido, como 350,50.';
const ERRORS = {
  'no-adults': 'Adicione pelo menos um adulto para dividir o valor.',
  'no-drinkers': 'Informe quantos adultos bebem para dividir o gasto com álcool.',
  'alcohol-exceeds-total': 'O gasto com álcool não pode ser maior que o total.',
} as const;

interface SplitView {
  readonly error?: string;
  readonly shares: readonly { readonly label: string; readonly value: string }[];
}

@Component({
  selector: 'app-cost-split',
  template: `
    <details class="group rounded-2xl bg-white shadow-sm">
      <summary
        class="flex min-h-14 cursor-pointer list-none items-center justify-between px-4 py-3 text-lg font-bold sm:px-6 [&::-webkit-details-marker]:hidden"
      >
        Rateio rápido
        <span aria-hidden="true" class="transition-transform group-open:rotate-180">▾</span>
      </summary>

      <div class="space-y-4 px-4 pb-4 sm:px-6 sm:pb-6">
        <label class="block">
          <span class="mb-1 block font-medium">Valor total gasto (R$)</span>
          <input
            #totalField
            type="text"
            inputmode="decimal"
            autocomplete="off"
            placeholder="0,00"
            [class]="field"
            [value]="total()"
            (input)="total.set(totalField.value)"
          />
        </label>
        <label class="block">
          <span class="mb-1 block font-medium">
            Só bebidas alcoólicas (R$)
            <span class="font-normal text-stone-600">– opcional</span>
          </span>
          <input
            #alcoholField
            type="text"
            inputmode="decimal"
            autocomplete="off"
            placeholder="0,00"
            [class]="field"
            [value]="alcohol()"
            (input)="alcohol.set(alcoholField.value)"
          />
        </label>

        <div aria-live="polite">
          @if (split().error; as error) {
            <p class="text-sm text-red-800">{{ error }}</p>
          }
          @if (split().shares.length > 0) {
            <ul class="space-y-2">
              @for (share of split().shares; track share.label) {
                <li
                  class="flex items-center justify-between gap-3 rounded-xl bg-orange-100 px-4 py-3"
                >
                  <span>{{ share.label }}</span>
                  <strong class="shrink-0 text-xl tabular-nums">{{ share.value }}</strong>
                </li>
              }
            </ul>
            <p class="mt-2 text-sm text-stone-600">
              Valor por adulto, arredondado para cima. Crianças não pagam.
            </p>
          }
        </div>
      </div>
    </details>
  `,
})
export class CostSplitComponent {
  private readonly input = inject(BbqStateService).input;

  protected readonly total = signal('');
  protected readonly alcohol = signal('');
  protected readonly field =
    'min-h-14 w-full rounded-xl border border-stone-400 px-4 text-xl tabular-nums';

  protected readonly split = computed<SplitView>(() => {
    if (this.total().trim() === '') {
      return { shares: [] };
    }
    const totalCents = parseCurrency(this.total());
    const alcoholCents = this.alcohol().trim() === '' ? 0 : parseCurrency(this.alcohol());
    if (totalCents === null || alcoholCents === null) {
      return { error: INVALID_VALUE, shares: [] };
    }

    const { adults, adultsDrinkingAlcohol: drinkers } = this.input();
    const result = splitCost({
      totalCents,
      alcoholCents,
      adults,
      adultsDrinkingAlcohol: drinkers,
    });
    if (result.status !== 'ok') {
      return { error: ERRORS[result.status], shares: [] };
    }
    if (alcoholCents === 0) {
      return {
        shares: [{ label: `Cada adulto (${adults})`, value: formatCurrency(result.drinkerCents) }],
      };
    }

    const nonDrinkers = adults - drinkers;
    const drinkerShare = {
      label: `Quem bebe (${drinkers})`,
      value: formatCurrency(result.drinkerCents),
    };
    const nonDrinkerShare = {
      label: `Quem não bebe (${nonDrinkers})`,
      value: formatCurrency(result.nonDrinkerCents),
    };
    return { shares: nonDrinkers > 0 ? [drinkerShare, nonDrinkerShare] : [drinkerShare] };
  });
}
