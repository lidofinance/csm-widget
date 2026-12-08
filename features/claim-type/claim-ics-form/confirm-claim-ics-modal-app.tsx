import { Button } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { ConfirmModalProps } from 'shared/hooks';
import { FormModalShell } from 'shared/transaction-modal/form-modal-shell';
import { WarningConfirmContent } from 'shared/transaction-modal/warning-confirm-content';

type ConfirmClaimIcsModalAppProps = ConfirmModalProps & { open?: boolean };

export const ConfirmClaimIcsModalApp: FC<ConfirmClaimIcsModalAppProps> = ({
  open,
  onConfirm,
  onReject,
}) => (
  <FormModalShell
    open={open}
    onClose={onReject}
    dataTestId={{ root: 'confirmClaimIcsModal' }}
  >
    <WarningConfirmContent
      title="You are claiming the Identified Community Staker operator type"
      description="This action is irreversible, you will not be able to claim your current operator type back"
      actions={
        <Button fullWidth onClick={onConfirm}>
          Continue
        </Button>
      }
    />
  </FormModalShell>
);
