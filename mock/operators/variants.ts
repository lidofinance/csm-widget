import { SuperappApiError } from 'modules/superapp-api';
import type { OperatorsSource } from 'features/operators/types';
import { MOCK_OPERATORS } from './dataset';
import { queryOperators } from './query';

export type OperatorsVariant = 'default' | 'loading' | 'empty' | 'error';

export const OPERATORS_VARIANTS: OperatorsVariant[] = [
  'default',
  'loading',
  'empty',
  'error',
];

export const parseOperatorsVariant = (value: unknown): OperatorsVariant =>
  OPERATORS_VARIANTS.find((variant) => variant === value) ?? 'default';

const LATENCY_MS = 300;

const delay = <T>(value: T) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), LATENCY_MS));

export const OPERATORS_SOURCES: Record<OperatorsVariant, OperatorsSource> = {
  default: (query) => delay(queryOperators(MOCK_OPERATORS, query)),
  loading: () => new Promise(() => {}),
  empty: (query) => delay(queryOperators([], query)),
  error: () => Promise.reject(new SuperappApiError('/v1/operators', 503, null)),
};
