import { useConfirmModal } from 'shared/hooks';
import { ConfirmChangeRoleModalApp } from '../confirm-change-role-modal-app';

export const useConfirmChangeRoleModal = () =>
  useConfirmModal<{
    showRewards: boolean;
    isProposal: boolean;
    showRepropose: boolean;
  }>(ConfirmChangeRoleModalApp);
