import {
  Checkbox,
  RadioButton,
  TextLink,
  Typography,
  VisuallyHidden,
} from '@lidofinance/lido-app-ui';
import { FC, useId, useState } from 'react';
import { ISSUE_TYPE_OPTIONS } from '../consts';
import s from '../operators.module.css';
import type { IssueType, IssuesFilter, StrikesFilter } from '../types';
import { FilterPopover } from './filter-popover';

const sameSet = <T,>(a: readonly T[], b: readonly T[]) =>
  a.length === b.length && a.every((item) => b.includes(item));

const toggle = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

type CheckboxFilterProps<T extends string> = {
  placeholder: string;
  title: string;
  options: { value: T; label: string }[];
  applied: T[];
  onApply: (values: T[]) => void;
  dataTestId?: string;
};

/** Several values; none checked means no filter */
export const CheckboxFilter = <T extends string>({
  placeholder,
  title,
  options,
  applied,
  onApply,
  dataTestId,
}: CheckboxFilterProps<T>) => {
  const [draft, setDraft] = useState<T[]>(applied);
  const single =
    applied.length === 1
      ? options.find((option) => option.value === applied[0])?.label
      : undefined;

  return (
    <FilterPopover
      placeholder={placeholder}
      title={title}
      value={single}
      count={applied.length}
      isApplied={applied.length > 0}
      canApply={!sameSet(draft, applied)}
      onOpen={() => setDraft(applied)}
      // In option order, so the same choice is the same query
      onApply={() =>
        onApply(
          options
            .map(({ value }) => value)
            .filter((value) => draft.includes(value)),
        )
      }
      onReset={() => onApply([])}
      dataTestId={dataTestId}
    >
      <fieldset className={s.options}>
        <legend>
          <VisuallyHidden>{title}</VisuallyHidden>
        </legend>
        {options.map((option) => (
          <Checkbox
            key={option.value}
            label={option.label}
            checked={draft.includes(option.value)}
            onChange={() => setDraft((list) => toggle(list, option.value))}
          />
        ))}
      </fieldset>
    </FilterPopover>
  );
};

type RadioOption<T extends string> = { value: T; label: string };

const RadioGroup = <T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  options: RadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) => (
  <fieldset className={s.options}>
    <legend>
      <VisuallyHidden>{legend}</VisuallyHidden>
    </legend>
    {options.map((option) => (
      <RadioButton
        key={option.value}
        name={name}
        label={option.label}
        checked={value === option.value}
        onChange={() => onChange(option.value)}
      />
    ))}
  </fieldset>
);

const ISSUE_MODES: RadioOption<IssuesFilter['mode']>[] = [
  { value: 'all', label: 'Show all' },
  { value: 'none', label: 'No issues' },
  { value: 'any', label: 'With issues' },
];

const ALL_ISSUE_TYPES = ISSUE_TYPE_OPTIONS.map(({ value }) => value);

const sameIssues = (a: IssuesFilter, b: IssuesFilter) =>
  a.mode === b.mode &&
  (a.mode !== 'any' || b.mode !== 'any' || sameSet(a.types, b.types));

/** Show all / No issues / With issues, then which issue types count */
export const IssuesFilterControl: FC<{
  applied: IssuesFilter;
  onApply: (value: IssuesFilter) => void;
}> = ({ applied, onApply }) => {
  const name = useId();
  const typesLabelId = useId();
  const [mode, setMode] = useState<IssuesFilter['mode']>(applied.mode);
  const [types, setTypes] = useState<IssueType[]>(
    applied.mode === 'any' ? applied.types : ALL_ISSUE_TYPES,
  );
  const draft: IssuesFilter = mode === 'any' ? { mode, types } : { mode };

  const open = () => {
    setMode(applied.mode);
    setTypes(applied.mode === 'any' ? applied.types : ALL_ISSUE_TYPES);
  };

  return (
    <FilterPopover
      placeholder="Issues"
      title="Issues"
      value={ISSUE_MODES.find((m) => m.value === applied.mode)?.label}
      isApplied={applied.mode !== 'all'}
      canApply={
        !sameIssues(draft, applied) && (mode !== 'any' || types.length > 0)
      }
      onOpen={open}
      onApply={() => onApply(draft)}
      onReset={() => onApply({ mode: 'all' })}
      dataTestId="operatorsIssuesFilter"
    >
      <RadioGroup
        name={name}
        legend="Issues"
        options={ISSUE_MODES}
        value={mode}
        onChange={setMode}
      />
      {mode === 'any' && (
        // Named by the visible label: a <legend> must be the fieldset's first
        // child and cannot share a row with "Select all"
        <fieldset className={s.subOptions} aria-labelledby={typesLabelId}>
          <div className={s.subHeader}>
            <Typography
              id={typesLabelId}
              className={s.caps}
              as="span"
              variant="description"
              color="tertiary"
            >
              Issue types
            </Typography>
            <TextLink size="body" onClick={() => setTypes(ALL_ISSUE_TYPES)}>
              Select all
            </TextLink>
          </div>
          {ISSUE_TYPE_OPTIONS.map((option) => (
            <Checkbox
              key={option.value}
              label={option.label}
              checked={types.includes(option.value)}
              onChange={() => setTypes((list) => toggle(list, option.value))}
            />
          ))}
        </fieldset>
      )}
    </FilterPopover>
  );
};

const STRIKE_MODES: RadioOption<StrikesFilter>[] = [
  { value: 'all', label: 'Show all' },
  { value: 'none', label: 'No strikes' },
  { value: 'any', label: 'With strikes' },
];

/** CSM tab; its dropdown is not drawn in Figma — same pattern as Issues */
export const StrikesFilterControl: FC<{
  applied: StrikesFilter;
  onApply: (value: StrikesFilter) => void;
}> = ({ applied, onApply }) => {
  const name = useId();
  const [draft, setDraft] = useState<StrikesFilter>(applied);

  return (
    <FilterPopover
      placeholder="Strikes"
      title="Strikes"
      value={STRIKE_MODES.find((m) => m.value === applied)?.label}
      isApplied={applied !== 'all'}
      canApply={draft !== applied}
      onOpen={() => setDraft(applied)}
      onApply={() => onApply(draft)}
      onReset={() => onApply('all')}
      dataTestId="operatorsStrikesFilter"
    >
      <RadioGroup
        name={name}
        legend="Strikes"
        options={STRIKE_MODES}
        value={draft}
        onChange={setDraft}
      />
    </FilterPopover>
  );
};
