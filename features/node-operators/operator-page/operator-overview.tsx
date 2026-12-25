import { Grid, GridItem, Stack } from '@lidofinance/lido-app-ui';
import { ActiveKeysCard } from 'features/dashboard/cards/active-keys-card';
import { BalanceCard } from 'features/dashboard/cards/balance-card';
import { ClaimCard } from 'features/dashboard/cards/claim-card';
import { UprCard } from 'features/dashboard/cards/upr-card';
import { OperatorHeader } from 'features/dashboard/operator-header-card';
import { isUprEnabled } from 'features/dashboard/utils/is-upr-enabled';
import { KeysTableCard } from 'features/view-keys/keys-table';
import { ModuleNodeOperator, useModule, useOperatorInfo } from 'modules/web3';
import { FC } from 'react';
import { useShowRule } from 'shared/hooks';

/** The cards and keys of one operator; needs `ViewedOperatorProvider` */
export const OperatorOverview: FC<{ operator: ModuleNodeOperator }> = ({
  operator,
}) => {
  const { nodeOperatorId } = operator;
  const { isCSM } = useModule();
  const isMainnet = useShowRule()('IS_MAINNET');
  const { data: info } = useOperatorInfo({ nodeOperatorId });

  const showUpr =
    isUprEnabled({ nodeOperatorId, isCSM, isMainnet }) &&
    (info === undefined || info.totalDepositedKeys > 0);

  return (
    <Stack direction="column" gap={8} dataTestId={{ root: 'operatorPage' }}>
      <OperatorHeader operator={operator} />
      <Grid columns={{ base: 2, mdDown: 1 }} gap={8}>
        <GridItem span={showUpr ? 1 : { base: 2, mdDown: 1 }}>
          <ActiveKeysCard />
        </GridItem>
        {showUpr && <UprCard />}
        <BalanceCard />
        <ClaimCard />
      </Grid>
      <KeysTableCard />
    </Stack>
  );
};
