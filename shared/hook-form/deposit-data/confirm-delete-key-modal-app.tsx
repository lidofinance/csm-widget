import { Body, Button, H3, IconWarning, Stack } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { ConfirmModalProps, useConfirmModal } from 'shared/hooks';
import { FormModalShell } from 'shared/transaction-modal/form-modal-shell';
import s from './confirm-delete-key-modal-app.module.css';

export const ConfirmDeleteKeyModalApp: FC<
  ConfirmModalProps & { open?: boolean }
> = ({ open, onConfirm, onReject }) => (
  <FormModalShell
    open={open}
    onClose={onReject}
    dataTestId={{ root: 'confirmDeleteKeyModal' }}
  >
    <Stack direction="column" gap={32}>
      <Stack direction="column" gap={24} align="center">
        <IconWarning width={64} height={64} className={s.icon} />
        <Stack direction="column" gap={8} className={s.text}>
          <H3 as="h2">Are you sure you want to delete the key?</H3>
          <Body color="secondary">
            You are deleting the key from the .json file
          </Body>
        </Stack>
      </Stack>
      <Button
        fullWidth
        onClick={onConfirm}
        data-testid="confirmDeleteKeyButton"
      >
        Delete
      </Button>
    </Stack>
  </FormModalShell>
);

export const useConfirmDeleteKeyModal = () =>
  useConfirmModal(ConfirmDeleteKeyModalApp);
