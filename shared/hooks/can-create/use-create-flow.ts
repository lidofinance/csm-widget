import { getCreateFlow } from './get-create-flow';
import { useCanCreateCM } from './use-can-create-cm';
import { useCreateOptions } from './use-create-options';

export const useCreateFlow = () =>
  getCreateFlow(useCreateOptions(), {
    canCreateCm: useCanCreateCM().canCreate,
  });
