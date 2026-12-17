import {
  Modal,
  type ModalDataTestId,
  type ModalSize,
} from '@lidofinance/lido-app-ui';
import type { FC, ReactNode, RefObject } from 'react';

export type ModalCloseProps = {
  onClose?: () => void;
  dismissible: boolean;
};

export const getModalCloseProps = (
  isClosable: boolean,
  onClose?: () => void,
): ModalCloseProps => ({
  onClose: isClosable ? onClose : undefined,
  dismissible: isClosable,
});

export type FormModalShellProps = {
  open?: boolean;
  onClose?: () => void;
  isClosable?: boolean;
  title?: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
  size?: ModalSize;
  dataTestId?: ModalDataTestId;
  returnFocusTo?: RefObject<HTMLElement | null>;
};

export const FormModalShell: FC<FormModalShellProps> = ({
  open,
  onClose,
  isClosable = true,
  title,
  subtitle,
  children,
  ...rest
}) => {
  if (!open || !children) return null;

  return (
    <Modal
      withOverlay
      title={title}
      subtitle={subtitle}
      {...getModalCloseProps(isClosable, onClose)}
      {...rest}
    >
      {children}
    </Modal>
  );
};
