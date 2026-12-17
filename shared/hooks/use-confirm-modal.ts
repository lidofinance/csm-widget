import { ModalComponentType, useModal } from 'shared/modal';
import { useCallback } from 'react';

export type ConfirmModalProps = {
  onConfirm: () => void;
  onReject: () => void;
};

export const useConfirmModal = <T>(
  modal: ModalComponentType<ConfirmModalProps & T>,
) => {
  const m = useModal(modal);

  return useCallback(
    async (props: T) => {
      return new Promise<boolean>((resolve) => {
        m.openModal({
          ...props,
          onConfirm: () => {
            resolve(true);
            m.closeModal();
          },
          onReject: () => {
            resolve(false);
            m.closeModal();
          },
        });
      });
    },
    [m],
  );
};
