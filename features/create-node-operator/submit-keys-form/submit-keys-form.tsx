import { Stack, FormLayout } from '@lidofinance/lido-app-ui';
import { OPERATOR_TYPE_INFO } from '@lidofinance/lido-csm-sdk';
import { useFaq } from 'faq';
import { DepositQueue } from 'features/view-keys/deposit-queue';
import { PATH } from 'consts/urls';
import { FC, memo, useRef } from 'react';
import { useFormState } from 'react-hook-form';
import { Faq } from 'shared/components';
import {
  FormPage,
  FormReady,
  SubmitAside,
  WizardStepper,
} from 'shared/form-page';
import { Form } from 'shared/hook-form/form-controller';
import { useNavigate } from 'shared/navigate';
import { CreatableOperatorType, useCreateFlow } from 'shared/hooks';
import { useCreateSuccess } from '../create-success';
import {
  CHOOSE_STEP,
  CSM_CREATE_STEPS,
  getCsmCreateSteps,
} from '../csm-create-steps';
import { ShareLimitBanner } from '../share-limit-banner';
import { SubmitKeysDataProvider, SubmitKeysFormProvider } from './context';
import { AmountInput } from './controls/amount-input';
import { CreateTypeHeader } from './controls/create-type-header';
import { CustomAddressesSection } from './controls/custom-addresses-section';
import { DkgFilesSection } from './controls/dkg-files-section';
import { KeysConfirm } from './controls/keys-confirm';
import { KeysInput } from './controls/keys-input';
import { KeysLimitWarning } from './controls/keys-limit-warning';
import { ReferrerSection } from './controls/referrer-section';
import { CreateSubmitButton } from './controls/submit-button';
import { TokenSelect } from './controls/token-select';
import { SubmitKeysFormGate } from './submit-keys-form-gate';
import { SubmitKeysFormInfo } from './submit-keys-form-info';
import { CsmCreateSuccess } from './success';

type Props = { type: CreatableOperatorType };

type UploadStepperProps = { steps: string[]; current: number; done: boolean };

const UploadStepper: FC<UploadStepperProps> = ({ steps, current, done }) => {
  const { isSubmitting } = useFormState();
  const navigate = useNavigate();

  const handleStepClick = (index: number) => {
    const label = steps[index];
    if (label === CSM_CREATE_STEPS.choose) {
      void navigate(PATH.CREATE, { step: CHOOSE_STEP });
    } else if (label === CSM_CREATE_STEPS.acknowledgement) {
      void navigate(PATH.CREATE);
    }
  };

  return (
    <WizardStepper
      steps={steps}
      current={current}
      done={done}
      onStepClick={done || isSubmitting ? undefined : handleStepClick}
    />
  );
};

const SubmitKeysPage: FC<Props> = ({ type }) => {
  // The module being created, not the active operator's: /create has none to fall back on
  const targetModule = OPERATOR_TYPE_INFO[type].module;
  const { created } = useCreateSuccess();
  const liveHasChoose = useCreateFlow().willChoose;
  // Options shrink after create; keep the pre-success step list
  const hasChooseRef = useRef(liveHasChoose);
  if (!created) hasChooseRef.current = liveHasChoose;
  const { steps, current } = getCsmCreateSteps('upload', hasChooseRef.current);
  const faq = useFaq('KEYS', targetModule);

  return (
    <FormPage
      steps={
        <>
          <UploadStepper steps={steps} current={current} done={!!created} />
          {!created && <CreateTypeHeader type={type} />}
        </>
      }
      notices={
        <>
          <ShareLimitBanner />
          <KeysLimitWarning />
        </>
      }
      below={<DepositQueue module={targetModule} />}
      done={!!created}
    >
      {created ? (
        <CsmCreateSuccess created={created} />
      ) : (
        <FormReady>
          <SubmitKeysFormGate>
            <Form data-testid="submitKeysForm">
              <FormLayout
                aside={
                  <SubmitAside
                    confirm={<KeysConfirm />}
                    rows={<SubmitKeysFormInfo />}
                    rowsTestId="submitKeysFormInfo"
                  >
                    <CreateSubmitButton />
                  </SubmitAside>
                }
              >
                <Stack direction="column" gap={32} align="stretch">
                  <TokenSelect />
                  <Stack direction="column" gap={12} align="stretch">
                    <KeysInput />
                    <AmountInput />
                  </Stack>
                  <DkgFilesSection />
                  <Stack direction="column" gap={16} align="stretch">
                    <CustomAddressesSection />
                    <ReferrerSection />
                  </Stack>
                </Stack>
              </FormLayout>
            </Form>
          </SubmitKeysFormGate>
        </FormReady>
      )}
      {!created && <Faq items={faq} />}
    </FormPage>
  );
};

export const SubmitKeysForm: FC<Props> = memo(({ type }: Props) => (
  <SubmitKeysDataProvider type={type}>
    <SubmitKeysFormProvider>
      <SubmitKeysPage type={type} />
    </SubmitKeysFormProvider>
  </SubmitKeysDataProvider>
));
