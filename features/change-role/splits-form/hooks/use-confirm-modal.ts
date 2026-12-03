import { useConfirmModal } from 'shared/hooks';
import { ConfirmSplitsModalApp } from '../confirm-splits-modal-app';

export const useConfirmSplitsModal = () =>
  useConfirmModal(ConfirmSplitsModalApp);
