import { Button } from '@lidofinance/lido-app-ui';
import { FC, ReactNode } from 'react';
import { ConfirmModalProps } from 'shared/hooks';
import { FormModalShell } from 'shared/transaction-modal/form-modal-shell';
import { WarningConfirmContent } from 'shared/transaction-modal/warning-confirm-content';

export type SurveyConfirmModalProps = ConfirmModalProps & { open?: boolean };

type Props = SurveyConfirmModalProps & {
  title: string;
  confirmLabel: string;
  children: ReactNode;
};

export const SurveyConfirmModal: FC<Props> = ({
  open,
  onConfirm,
  onReject,
  title,
  confirmLabel,
  children,
}) => (
  <FormModalShell open={open} onClose={onReject}>
    <WarningConfirmContent
      title={title}
      description={children}
      actions={
        <Button fullWidth variant="error" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      }
    />
  </FormModalShell>
);
