import { Button, Grid } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { ConfirmModalProps } from 'shared/hooks';
import { FormModalShell } from 'shared/transaction-modal/form-modal-shell';
import { WarningConfirmContent } from 'shared/transaction-modal/warning-confirm-content';

type ConfirmDisableTopUpModalAppProps = ConfirmModalProps & {
  open?: boolean;
};

export const ConfirmDisableTopUpModalApp: FC<
  ConfirmDisableTopUpModalAppProps
> = ({ open, onConfirm, onReject }) => (
  <FormModalShell
    open={open}
    onClose={onReject}
    dataTestId={{ root: 'confirmDisableTopUpModal' }}
  >
    <WarningConfirmContent
      title="Are you sure you want to disable top-up deposits?"
      description="Your operator will stop receiving top-up deposits. They can be enabled back only by the CMC."
      actions={
        <Grid columns={2} gap={12}>
          <Button fullWidth variant="outline" onClick={onReject}>
            Cancel
          </Button>
          <Button fullWidth onClick={onConfirm}>
            Confirm
          </Button>
        </Grid>
      }
    />
  </FormModalShell>
);
