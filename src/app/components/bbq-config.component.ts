import { Component, computed, inject } from '@angular/core';
import { MEAT_CATALOG } from '../domain/calculator';
import { BbqInput, MeatId } from '../domain/types';
import { BbqStateService } from '../services/bbq-state.service';

type CounterKey = 'adults' | 'adultsDrinkingAlcohol' | 'children';

const MEAT_IDS = Object.keys(MEAT_CATALOG) as MeatId[];

@Component({
  selector: 'app-bbq-config',
  template: `
    <section
      aria-label="Configuração do churrasco"
      class="space-y-6 rounded-2xl bg-white p-4 shadow-sm sm:p-6"
    >
      <div class="space-y-4">
        @for (counter of counters(); track counter.key) {
          <div class="flex items-center justify-between gap-3">
            <span class="font-medium">{{ counter.label }}</span>
            <div class="flex shrink-0 items-center gap-1">
              <button
                type="button"
                [class]="stepButton"
                [attr.aria-label]="'Diminuir ' + counter.label"
                [disabled]="counter.value <= 0"
                (click)="setCount(counter.key, counter.value - 1)"
              >
                −
              </button>
              <output class="w-12 text-center text-xl font-bold tabular-nums">{{
                counter.value
              }}</output>
              <button
                type="button"
                [class]="stepButton"
                [attr.aria-label]="'Aumentar ' + counter.label"
                [disabled]="counter.value >= counter.max"
                (click)="setCount(counter.key, counter.value + 1)"
              >
                +
              </button>
            </div>
          </div>
        }
      </div>

      <fieldset>
        <legend class="mb-2 font-medium">Duração</legend>
        <div class="grid grid-cols-3 gap-2">
          @for (hours of durations; track hours) {
            <button
              type="button"
              [class]="optionButton + ' rounded-xl'"
              [attr.aria-pressed]="input().durationHours === hours"
              (click)="update({ durationHours: hours })"
            >
              {{ hours }}h
            </button>
          }
        </div>
      </fieldset>

      <fieldset>
        <legend class="mb-2 font-medium">Carnes</legend>
        <div class="flex flex-wrap gap-2">
          @for (meat of meats; track meat.id) {
            <button
              type="button"
              [class]="optionButton + ' rounded-full'"
              [attr.aria-pressed]="input().meats.includes(meat.id)"
              (click)="toggleMeat(meat.id)"
            >
              {{ meat.name }}
            </button>
          }
        </div>
        @if (input().meats.length === 0) {
          <p class="mt-2 text-sm text-stone-600">Nenhuma carne escolhida.</p>
        }
      </fieldset>

      <label class="flex min-h-12 cursor-pointer items-center justify-between gap-3">
        <span class="font-medium">Incluir acompanhamentos</span>
        <input
          type="checkbox"
          role="switch"
          class="peer sr-only"
          [checked]="input().includeSides"
          (change)="update({ includeSides: !input().includeSides })"
        />
        <span
          aria-hidden="true"
          class="h-8 w-14 shrink-0 rounded-full bg-stone-400 p-1 transition-colors peer-checked:bg-orange-700 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange-700 peer-checked:*:translate-x-6"
        >
          <span class="block size-6 rounded-full bg-white transition-transform"></span>
        </span>
      </label>
    </section>
  `,
})
export class BbqConfigComponent {
  private readonly state = inject(BbqStateService);

  protected readonly input = this.state.input;
  protected readonly durations = [4, 6, 8];
  protected readonly meats = MEAT_IDS.map((id) => ({ id, name: MEAT_CATALOG[id].name }));
  protected readonly counters = computed(() => {
    const { adults, adultsDrinkingAlcohol, children } = this.input();
    return [
      { key: 'adults', label: 'Adultos', value: adults, max: Infinity },
      {
        key: 'adultsDrinkingAlcohol',
        label: 'Adultos que bebem cerveja',
        value: adultsDrinkingAlcohol,
        max: adults,
      },
      { key: 'children', label: 'Crianças', value: children, max: Infinity },
    ] as const;
  });

  protected readonly stepButton =
    'size-14 touch-manipulation rounded-xl bg-orange-100 text-3xl font-bold text-orange-900 ' +
    'hover:bg-orange-200 active:bg-orange-300 disabled:cursor-not-allowed disabled:opacity-40';
  protected readonly optionButton =
    'min-h-12 touch-manipulation border border-stone-300 bg-white px-4 font-medium ' +
    'hover:border-orange-700 aria-pressed:border-orange-700 aria-pressed:bg-orange-700 ' +
    'aria-pressed:text-white';

  protected update(patch: Partial<BbqInput>): void {
    this.state.updateInput(patch);
  }

  protected setCount(key: CounterKey, value: number): void {
    const patch: Partial<Record<CounterKey, number>> = { [key]: value };
    this.update(patch);
  }

  protected toggleMeat(id: MeatId): void {
    const selected = this.input().meats;
    // Filtrar o catálogo mantém a ordem da lista, seja qual for a ordem dos cliques.
    this.update({
      meats: MEAT_IDS.filter((meat) => selected.includes(meat) !== (meat === id)),
    });
  }
}
