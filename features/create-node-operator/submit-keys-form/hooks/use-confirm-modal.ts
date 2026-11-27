import { useConfirmModal } from 'shared/hooks';
import { ConfirmCustomAddressesModalApp } from '../confirm-custom-addresses-modal-app';
import { ConfirmRemoveReferrerModalApp } from '../confirm-remove-referrer-modal-app';

export const useConfirmCustomAddressesModal = () =>
  useConfirmModal(ConfirmCustomAddressesModalApp);

export const useConfirmRemoveReferrerModal = () =>
  useConfirmModal(ConfirmRemoveReferrerModalApp);
