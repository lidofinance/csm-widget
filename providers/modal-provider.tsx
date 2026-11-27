import {
  useMemo,
  useCallback,
  useContext,
  createContext,
  useRef,
  useState,
} from 'react';
import invariant from 'tiny-invariant';

type EmptyObj = Record<string, never>;

type BaseModalProps = { open?: boolean; onClose?: () => void };

export type ModalProps<P extends object = EmptyObj> = BaseModalProps & P;

export type ModalComponentType<P extends object = EmptyObj> = React.FC<
  ModalProps<P>
>;

export type ModalContextValue = {
  openModal: <P extends object>(modal: ModalComponentType<P>, props: P) => void;
  closeModal: <P extends object>(modal?: ModalComponentType<P>) => void;
};

const modalContext = createContext<ModalContextValue | null>(null);

export const useModalActions = (): ModalContextValue => {
  const context = useContext(modalContext);
  invariant(context, 'useModalActions must be used within ModalProvider');
  return context;
};

export const useModal = <P extends object>(modal: ModalComponentType<P>) => {
  const { openModal, closeModal } = useModalActions();

  return useMemo(
    () => ({
      openModal: (props: P) => openModal(modal, props),
      closeModal: () => closeModal(modal),
    }),
    [modal, openModal, closeModal],
  );
};

type ModalState = {
  modal: React.ComponentType<any>;
  props: any;
  key: number;
  open: boolean;
};

type ModalProviderProps = {
  children?: React.ReactNode;
};

export const ModalProvider = ({ children }: ModalProviderProps) => {
  const stateRef = useRef<ModalState | null>(null);
  const [state, setState] = useState<ModalState | null>(null);

  const update = useCallback((next: ModalState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const openModal: ModalContextValue['openModal'] = useCallback(
    (modal, props) => {
      const prev = stateRef.current;
      const reuse = !!prev && prev.open && prev.modal === modal;
      update({
        modal,
        props,
        open: true,
        key: reuse ? prev.key : (prev?.key ?? 0) + 1,
      });
    },
    [update],
  );

  const closeModal: ModalContextValue['closeModal'] = useCallback(
    (modal) => {
      const keyAtCall = stateRef.current?.key;
      // Deferred so a close issued in the same tick as a following open
      // (confirm -> tx modal, AppLink onClick) does not close the new modal.
      setTimeout(() => {
        const prev = stateRef.current;
        if (!prev || !prev.open || prev.key !== keyAtCall) return;
        if (modal && modal !== prev.modal) return;
        update({ ...prev, open: false });
      }, 0);
    },
    [update],
  );

  const context = useMemo(
    () => ({ openModal, closeModal }),
    [openModal, closeModal],
  );

  const handleClose = useCallback(() => closeModal(), [closeModal]);

  return (
    <modalContext.Provider value={context}>
      {children}
      {state && (
        <state.modal
          key={state.key}
          onClose={handleClose}
          {...state.props}
          open={state.open}
        />
      )}
    </modalContext.Provider>
  );
};
