import { Button } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { ConfirmModalProps, useConfirmModal } from 'shared/hooks';
import { FormModalShell } from 'shared/transaction-modal/form-modal-shell';
import { WarningConfirmContent } from 'shared/transaction-modal/warning-confirm-content';

export const ConfirmDeleteKeyModalApp: FC<
  ConfirmModalProps & { open?: boolean }
> = ({ open, onConfirm, onReject }) => (
  <FormModalShell
    open={open}
    onClose={onReject}
    dataTestId={{ root: 'confirmDeleteKeyModal' }}
  >
    <WarningConfirmContent
      title="Are you sure you want to delete the key?"
      description="You are deleting the key from the .json file"
      actions={
        <Button
          fullWidth
          onClick={onConfirm}
          data-testid="confirmDeleteKeyButton"
        >
          Delete
        </Button>
      }
    />
  </FormModalShell>
);

export const useConfirmDeleteKeyModal = () =>
  useConfirmModal(ConfirmDeleteKeyModalApp);
