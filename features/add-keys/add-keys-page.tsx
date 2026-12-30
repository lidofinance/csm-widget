import { FC } from 'react';

import { Layout } from 'shared/layout';
import { KeysPageSwitcher } from 'shared/navigate';
import { AddKeys } from './add-keys';
import { Faq, PqPauseNotice } from 'shared/components';
import { FAQ_KEYS } from 'faq';
import { useNodeOperatorId, useOperatorInfo } from 'modules/web3';
import { usePqPause } from 'shared/hooks';

export const AddKeysPage: FC = () => {
  const isPqPause = usePqPause();

  return (
    <Layout
      title="Submit validator keys"
      subtitle={<Subtitle />}
      pageName="AddKeys"
      hidePqPauseBanner={isPqPause}
    >
      <KeysPageSwitcher />
      {isPqPause ? <PqPauseNotice forOperator /> : <AddKeys />}
      <Faq items={FAQ_KEYS} />
    </Layout>
  );
};

const Subtitle: FC = () => {
  const nodeOperatorId = useNodeOperatorId();
  const { data: info } = useOperatorInfo({ nodeOperatorId });

  if (info?.totalAddedKeys === 0) {
    return <>Upload new keys</>;
  }

  return <>Upload more keys</>;
};
