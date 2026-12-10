import {
  Button,
  Counter,
  IconChevronDown,
  Popover,
  Typography,
} from '@lidofinance/lido-app-ui';
import cn from 'classnames';
import {
  FC,
  PropsWithChildren,
  ReactNode,
  useCallback,
  useId,
  useRef,
  useState,
} from 'react';
import s from '../operators.module.css';

type FilterPopoverProps = PropsWithChildren<{
  /** Trigger text while nothing is applied, and the panel title */
  placeholder: string;
  title: string;
  /** Trigger text when one value is applied */
  value?: ReactNode;
  /** Badge when several values are applied */
  count?: number;
  isApplied: boolean;
  canApply: boolean;
  /** Called on open: the draft starts from the applied value */
  onOpen: () => void;
  onApply: () => void;
  onReset: () => void;
  dataTestId?: string;
}>;

/**
 * A table filter (Figma 1938:84276): a pill trigger and a panel with Apply and
 * Cancel, or Reset once something is applied. Changes apply on Apply only.
 */
export const FilterPopover: FC<FilterPopoverProps> = ({
  placeholder,
  title,
  value,
  count,
  isApplied,
  canApply,
  onOpen,
  onApply,
  onReset,
  dataTestId,
  children,
}) => {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const close = useCallback(() => setOpen(false), []);

  const toggle = useCallback(() => {
    if (!open) onOpen();
    setOpen(!open);
  }, [open, onOpen]);

  const apply = useCallback(() => {
    onApply();
    close();
  }, [onApply, close]);

  const reset = useCallback(() => {
    onReset();
    close();
  }, [onReset, close]);

  const showCount = count !== undefined && count > 1;
  // The filter's name stays in the button's name once a value is applied
  const accessibleName = !isApplied
    ? placeholder
    : showCount
      ? `${placeholder}, ${count} selected`
      : `${placeholder}: ${typeof value === 'string' ? value : ''}`;

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        className={s.trigger}
        onClick={toggle}
        aria-label={accessibleName}
        data-testid={dataTestId}
      >
        <span
          className={cn(
            !isApplied || showCount ? s.triggerPlaceholder : undefined,
          )}
        >
          {isApplied && !showCount ? value : placeholder}
        </span>
        {showCount && <Counter aria-hidden>{count}</Counter>}
        <IconChevronDown className={s.triggerIcon} aria-hidden />
      </button>
      <Popover
        open={open}
        onClose={close}
        anchorRef={anchorRef}
        placement="bottom"
        align="start"
        width={320}
        aria-labelledby={titleId}
      >
        <div className={s.panel}>
          <Typography
            id={titleId}
            variant="bodyLarge"
            weight="semibold"
            as="h3"
          >
            {title}
          </Typography>
          {children}
          <div className={s.actions}>
            <Button size="small" fullWidth disabled={!canApply} onClick={apply}>
              Apply
            </Button>
            <Button
              size="small"
              variant="ghost"
              fullWidth
              onClick={isApplied ? reset : close}
            >
              {isApplied ? 'Reset' : 'Cancel'}
            </Button>
          </div>
        </div>
      </Popover>
    </>
  );
};
