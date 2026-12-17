import { Button } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { ConfirmModalProps } from 'shared/hooks';
import { FormModalShell } from 'shared/transaction-modal/form-modal-shell';
import { WarningConfirmContent } from 'shared/transaction-modal/warning-confirm-content';

type ConfirmClaimIdvtcModalAppProps = ConfirmModalProps & { open?: boolean };

export const ConfirmClaimIdvtcModalApp: FC<ConfirmClaimIdvtcModalAppProps> = ({
  open,
  onConfirm,
  onReject,
}) => (
  <FormModalShell
    open={open}
    onClose={onReject}
    dataTestId={{ root: 'confirmClaimIdvtcModal' }}
  >
    <WarningConfirmContent
      title="You are claiming the Identified DVT Cluster operator type"
      description="This action is irreversible, you will not be able to claim your current operator type back."
      actions={
        <Button fullWidth onClick={onConfirm}>
          Continue
        </Button>
      }
    />
  </FormModalShell>
);
