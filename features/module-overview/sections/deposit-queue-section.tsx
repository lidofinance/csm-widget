import { Card, Stack, StatItem } from '@lidofinance/lido-app-ui';
import {
  ChartPlaceholder,
  OverviewSection,
  SectionState,
} from 'features/protocol-overview/components';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import { formatInteger } from 'utils/formatters';
import { FC } from 'react';
import { MODULE_SECTION_IDS } from '../consts';
import { useModuleDepositQueue } from '../hooks/use-module-overview';

export const ModuleDepositQueueSection: FC<{ module: OverviewModuleKey }> = ({
  module,
}) => {
  const { data, isPending } = useModuleDepositQueue(module);

  return (
    <OverviewSection id={MODULE_SECTION_IDS.queue} title="Deposit Queue">
      <SectionState data={data} isPending={isPending} height={296}>
        {({ keys, eth }) => (
          <Card align="stretch">
            <Stack direction="column" gap={24} align="stretch">
              <StatItem
                align="left"
                label="Queue length"
                value={formatInteger(keys)}
                subValue={`${formatInteger(eth)} ETH`}
              />
              {/* TODO: AreaChart from lido-app-ui */}
              <ChartPlaceholder
                label="Deposit queue length history"
                height={200}
              />
            </Stack>
          </Card>
        )}
      </SectionState>
    </OverviewSection>
  );
};
