import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { CREATE_PATH_BY_TYPE } from 'consts/urls';
import { useFaq } from 'faq';
import { useRouter } from 'next/router';
import { FC, useState } from 'react';
import { Faq } from 'shared/components';
import { FormPage, WizardStepper } from 'shared/form-page';
import { useCreateFlow } from 'shared/hooks';
import { Layout } from 'shared/layout';
import { useNavigate } from 'shared/navigate';
import { AcknowledgementView } from './acknowledgement';
import { BannerOperatorCustomAddresses } from './banner-operator-custom-addresses';
import {
  CHOOSE_STEP,
  CSM_CREATE_STEPS,
  getCsmCreateSteps,
} from './csm-create-steps';
import { SelectTypeView } from './select-type-view';

export const CreateFlow: FC = () => {
  const { showAck, willChoose, directType } = useCreateFlow();
  const { query } = useRouter();
  const [acknowledged, setAcknowledged] = useState(query.step === CHOOSE_STEP);
  const navigate = useNavigate();
  const faq = useFaq('BOND', MODULE_NAME.CSM);
  const onAck = showAck && !acknowledged;

  const handleGetStarted = () => {
    if (directType) {
      void navigate(CREATE_PATH_BY_TYPE[directType]);
      return;
    }
    setAcknowledged(true);
    window.scrollTo({ top: 0 });
  };

  const { steps, current } = getCsmCreateSteps(
    onAck ? 'acknowledgement' : 'choose',
    willChoose,
  );

  const handleStepClick = (index: number) => {
    if (steps[index] !== CSM_CREATE_STEPS.acknowledgement) return;
    setAcknowledged(false);
    window.scrollTo({ top: 0 });
  };

  return (
    <Layout
      wide
      pageName={onAck ? 'CreateAcknowledgement' : 'SelectOperatorType'}
    >
      <FormPage
        steps={
          <WizardStepper
            steps={steps}
            current={current}
            onStepClick={showAck && !onAck ? handleStepClick : undefined}
          />
        }
        notices={onAck ? <BannerOperatorCustomAddresses /> : undefined}
      >
        {onAck ? (
          <AcknowledgementView onGetStarted={handleGetStarted} />
        ) : (
          <SelectTypeView />
        )}
        <Faq items={faq} />
      </FormPage>
    </Layout>
  );
};
