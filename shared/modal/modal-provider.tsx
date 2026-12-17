import {
  useMemo,
  useCallback,
  useContext,
  createContext,
  useEffect,
  useState,
} from 'react';
import invariant from 'tiny-invariant';

// Above the app-ui Modal exit transition (140ms) so the exit animation can finish.
const UNMOUNT_DELAY_MS = 250;

type BaseModalProps = { open?: boolean; onClose?: () => void };

export type ModalProps<P extends object = object> = BaseModalProps & P;

export type ModalComponentType<P extends object = object> = React.FC<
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
  const [state, setState] = useState<ModalState | null>(null);

  const openModal: ModalContextValue['openModal'] = useCallback(
    (modal, props) =>
      setState((prev) => ({
        modal,
        props,
        open: true,
        key:
          prev?.open && prev.modal === modal ? prev.key : (prev?.key ?? 0) + 1,
      })),
    [],
  );

  const closeModal: ModalContextValue['closeModal'] = useCallback(
    (modal) =>
      setState((prev) =>
        !prev?.open || (modal && modal !== prev.modal)
          ? prev
          : { ...prev, open: false },
      ),
    [],
  );

  useEffect(() => {
    if (!state || state.open) return;
    const timer = setTimeout(() => setState(null), UNMOUNT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state]);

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
