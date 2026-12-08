import { Button, Grid } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { ConfirmModalProps } from 'shared/hooks';
import { FormModalShell } from 'shared/transaction-modal/form-modal-shell';
import { WarningConfirmContent } from 'shared/transaction-modal/warning-confirm-content';

type ConfirmHighCostModalAppProps = ConfirmModalProps & { open?: boolean };

export const ConfirmHighCostModalApp: FC<ConfirmHighCostModalAppProps> = ({
  open,
  onConfirm,
  onReject,
}) => (
  <FormModalShell
    open={open}
    onClose={onReject}
    dataTestId={{ root: 'confirmHighCostModal' }}
  >
    <WarningConfirmContent
      title="High ejection cost detected"
      description={
        <>
          The ejection cost per key is unusually high. You may want to wait for
          ejection fees to decrease.
          <br />
          Are you sure you want to proceed?
        </>
      }
      actions={
        <Grid columns={2} gap={12}>
          <Button fullWidth variant="outline" onClick={onReject}>
            Later
          </Button>
          <Button fullWidth onClick={onConfirm}>
            Continue anyway
          </Button>
        </Grid>
      }
    />
  </FormModalShell>
);
