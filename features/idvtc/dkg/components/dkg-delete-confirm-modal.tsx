import { Button } from '@lidofinance/lido-app-ui';
import type { ModalComponentType } from 'shared/modal';
import { ConfirmModalProps, useConfirmModal } from 'shared/hooks';
import { FormModalShell } from 'shared/transaction-modal/form-modal-shell';
import { WarningConfirmContent } from 'shared/transaction-modal/warning-confirm-content';

type DkgDeleteConfirmProps = ConfirmModalProps & { fileName: string };

export const DkgDeleteConfirmModal: ModalComponentType<
  DkgDeleteConfirmProps
> = ({ open, fileName, onConfirm, onReject }) => (
  <FormModalShell open={open} onClose={onReject}>
    <WarningConfirmContent
      title="Delete file"
      description={
        <>
          Delete <b>{fileName}</b>? This cannot be undone.
        </>
      }
      actions={
        <Button fullWidth onClick={onConfirm}>
          Delete
        </Button>
      }
    />
  </FormModalShell>
);

export const useDkgDeleteConfirm = () =>
  useConfirmModal<{ fileName: string }>(DkgDeleteConfirmModal);
