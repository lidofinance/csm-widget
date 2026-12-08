import { Steps, VisuallyHidden } from '@lidofinance/lido-app-ui';
import { FC, useMemo } from 'react';
import { getStepTrackText } from './wizard';
import s from './styles.module.css';

export type WizardStepperProps = {
  steps: string[];
  current: number;
  done?: boolean;
  onStepClick?: (index: number) => void;
};

export const WizardStepper: FC<WizardStepperProps> = ({
  steps,
  current,
  done,
  onStepClick,
}) => {
  const active = done ? steps.length : current;
  const items = useMemo(() => steps.map((label) => ({ label })), [steps]);

  return (
    <div className={s.stepper}>
      <Steps steps={items} current={active} onStepClick={onStepClick} />
      <VisuallyHidden data-testid="stepTrackText">
        {getStepTrackText(active, steps.length)}
      </VisuallyHidden>
    </div>
  );
};
