import { useDappStatus } from 'modules/web3';
import {
  FC,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { FieldValues, useFormContext } from 'react-hook-form';
import { useAddressValidation } from 'shared/address-validation';
import { EventSubsciption } from 'utils';
import { trackMatomoFormEvent } from 'utils/track-matomo-event';
import { useFormControllerContext } from './form-controller-context';
import { useFormData, useFormDataContext } from './form-data-context';

type FormControllerProps = React.ComponentProps<'form'>;

export const Form: FC<PropsWithChildren<FormControllerProps>> = ({
  children,
  ...props
}) => {
  const { isAccountActive, address } = useDappStatus();
  const { validateAddress } = useAddressValidation();
  const {
    handleSubmit,
    reset: resetDefault,
    getValues,
    setValue,
  } = useFormContext();
  const { onSubmit, onReset, formName } = useFormControllerContext();
  const { revalidate } = useFormDataContext();
  const data = useFormData();

  const retryEvent = useMemo(() => new EventSubsciption(), []);
  const onRetry = useCallback(() => retryEvent.fire(), [retryEvent]);

  const baseSubmit = useMemo(() => {
    let submitted: FieldValues | undefined;

    const submit = handleSubmit(async (args) => {
      // @note Validate address before submit - if address is not valid, don't submit
      const result = await validateAddress(address);
      if (!result) return;

      const success = await onSubmit(args, data, {
        onConfirm: revalidate,
        onRetry,
      });
      if (success) {
        trackMatomoFormEvent(formName, 'success');
        submitted = args;
      }
    });

    // A button intent must not outlive its submit, or a cancelled/failed run leaves it stuck
    return async (...args: Parameters<typeof submit>) => {
      submitted = undefined;
      try {
        await submit(...args);
        // Reset after handleSubmit settles, or its post-submit state update overwrites the reset
        if (submitted) {
          if (onReset) onReset(submitted);
          else resetDefault();
        }
      } finally {
        if (getValues('intent') !== undefined) setValue('intent', undefined);
      }
    };
  }, [
    address,
    data,
    formName,
    getValues,
    handleSubmit,
    onReset,
    onRetry,
    onSubmit,
    resetDefault,
    revalidate,
    setValue,
    validateAddress,
  ]);

  const lastIntent = useRef<unknown>(undefined);

  const doSubmit = useCallback(
    (...args: Parameters<typeof baseSubmit>) => {
      trackMatomoFormEvent(formName);
      lastIntent.current = getValues('intent');
      void baseSubmit(...args);
    },
    [formName, baseSubmit, getValues],
  );

  // baseSubmit clears the intent after a run, so retry must restore it
  const doRetry = useCallback(
    (...args: Parameters<typeof baseSubmit>) => {
      trackMatomoFormEvent(formName, 'retry');
      if (getValues('intent') !== lastIntent.current) {
        setValue('intent', lastIntent.current);
      }
      return baseSubmit(...args);
    },
    [formName, baseSubmit, getValues, setValue],
  );

  // Bind retry callback
  useEffect(() => retryEvent.subscribe(doRetry), [retryEvent, doRetry]);

  // Reset form amount after disconnect wallet
  useEffect(() => {
    if (!isAccountActive) resetDefault();
    // reset will be captured when active changes
    // so we don't need it in deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAccountActive]);

  return (
    <form autoComplete="off" onSubmit={doSubmit} {...props}>
      {children}
    </form>
  );
};
