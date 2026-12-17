import { Button, Grid } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { ConfirmModalProps } from 'shared/hooks';
import { FormModalShell } from 'shared/transaction-modal/form-modal-shell';
import { WarningConfirmContent } from 'shared/transaction-modal/warning-confirm-content';

export const ConfirmRemoveReferrerModalApp: FC<
  ConfirmModalProps & { open?: boolean }
> = ({ open, onConfirm, onReject }) => (
  <FormModalShell
    open={open}
    onClose={onReject}
    dataTestId={{ root: 'confirmRemoveReferrerModal' }}
  >
    <WarningConfirmContent
      title="Are you sure?"
      description="Do you really want to delete referrer address and make your Buddy cry?"
      actions={
        <Grid columns={2} gap={12}>
          <Button fullWidth onClick={onReject}>
            Cancel
          </Button>
          <Button fullWidth variant="outline" onClick={onConfirm}>
            Continue
          </Button>
        </Grid>
      }
    />
  </FormModalShell>
);
