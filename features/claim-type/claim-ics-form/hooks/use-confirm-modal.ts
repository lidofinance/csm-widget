import { useConfirmModal } from 'shared/hooks';
import { ConfirmClaimIcsModalApp } from '../confirm-claim-ics-modal-app';

export const useConfirmClaimIcsModal = () =>
  useConfirmModal(ConfirmClaimIcsModalApp);
