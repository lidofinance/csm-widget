import type { OperatorRef } from './types';

export const isSameOperator = (a: OperatorRef, b: OperatorRef | undefined) =>
  !!b && a.nodeOperatorId === b.nodeOperatorId && a.module === b.module;
