import { Injectable, computed, effect, signal } from '@angular/core';
import { MEAT_CATALOG, calculateBbq } from '../domain/calculator';
import { BbqInput, MeatId } from '../domain/types';
import { formatWhatsappText } from '../domain/whatsapp-formatter';

export const STORAGE_KEY = 'calculadora-churrasco:v1';

export const DEFAULT_INPUT: BbqInput = {
  adults: 10,
  adultsDrinkingAlcohol: 6,
  children: 2,
  durationHours: 4,
  meats: ['picanha', 'linguica', 'frango'],
  includeSides: true,
};

interface BbqState {
  readonly input: BbqInput;
  /** Ids dos itens já marcados na lista de compras. */
  readonly checkedItems: readonly string[];
}

@Injectable({ providedIn: 'root' })
export class BbqStateService {
  private readonly initialState = loadState();
  private readonly inputState = signal(this.initialState.input);
  private readonly checkedItemsState = signal(this.initialState.checkedItems);

  readonly input = this.inputState.asReadonly();
  readonly checkedItems = this.checkedItemsState.asReadonly();
  readonly result = computed(() => calculateBbq(this.input()));
  readonly whatsappText = computed(() =>
    formatWhatsappText(this.input(), this.result(), this.checkedItems()),
  );

  constructor() {
    effect(() => saveState({ input: this.input(), checkedItems: this.checkedItems() }));
  }

  /** Valores inválidos no `patch` são ignorados e mantêm o valor atual. */
  updateInput(patch: Partial<BbqInput>): void {
    this.inputState.update((current) => normalizeInput({ ...current, ...patch }, current));
  }

  toggleItem(id: string): void {
    this.checkedItemsState.update((items) =>
      items.includes(id) ? items.filter((item) => item !== id) : [...items, id],
    );
  }

  /** Volta à entrada padrão e desmarca todos os itens. */
  reset(): void {
    this.inputState.set(DEFAULT_INPUT);
    this.checkedItemsState.set([]);
  }
}

function loadState(): BbqState {
  let stored: unknown = null;
  try {
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    // JSON inválido ou armazenamento bloqueado: segue com o estado padrão.
  }

  const { input, checkedItems } = asRecord(stored);
  return {
    input: normalizeInput(asRecord(input), DEFAULT_INPUT),
    checkedItems: Array.isArray(checkedItems)
      ? [...new Set(checkedItems.filter((id): id is string => typeof id === 'string'))]
      : [],
  };
}

function saveState(state: BbqState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Sem espaço ou armazenamento bloqueado: o app continua funcionando só em memória.
  }
}

/** Troca cada campo inválido pelo de `fallback` e limita quem bebe ao total de adultos. */
function normalizeInput(
  raw: Partial<Record<keyof BbqInput, unknown>>,
  fallback: BbqInput,
): BbqInput {
  const adults = toCount(raw.adults, fallback.adults);
  return {
    adults,
    adultsDrinkingAlcohol: Math.min(
      adults,
      toCount(raw.adultsDrinkingAlcohol, fallback.adultsDrinkingAlcohol),
    ),
    children: toCount(raw.children, fallback.children),
    durationHours: toNonNegative(raw.durationHours, fallback.durationHours),
    meats: Array.isArray(raw.meats) ? [...new Set(raw.meats.filter(isMeatId))] : fallback.meats,
    includeSides: typeof raw.includeSides === 'boolean' ? raw.includeSides : fallback.includeSides,
  };
}

function toCount(value: unknown, fallback: number): number {
  return Math.floor(toNonNegative(value, fallback));
}

function toNonNegative(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : fallback;
}

function isMeatId(value: unknown): value is MeatId {
  return typeof value === 'string' && Object.hasOwn(MEAT_CATALOG, value);
}

function asRecord(value: unknown): Partial<Record<string, unknown>> {
  return typeof value === 'object' && value !== null ? { ...value } : {};
}
