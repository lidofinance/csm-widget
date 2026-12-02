import type { CreatableOperatorType, CreateOption } from './use-create-options';

export type CreateFlow = {
  showAck: boolean;
  willChoose: boolean;
  directType: CreatableOperatorType | undefined;
};

/** Ack only when a CSM-family operator can be created; a lone create option skips Choose unless CM is also creatable. */
export const getCreateFlow = (
  options: CreateOption[],
  { canCreateCm }: { canCreateCm: boolean },
): CreateFlow => {
  const only = options.length === 1 ? options[0] : undefined;
  const directType =
    only?.kind === 'create' && !canCreateCm ? only.type : undefined;

  return {
    showAck: options.some(({ kind }) => kind === 'create'),
    willChoose: !directType,
    directType,
  };
};
