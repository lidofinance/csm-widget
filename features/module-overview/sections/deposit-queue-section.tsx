import { Card, Stack, StatItem } from '@lidofinance/lido-app-ui';
import {
  ChartPlaceholder,
  OverviewSection,
  renderValue,
} from 'features/protocol-overview/components';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import { formatInteger } from 'utils/formatters';
import { FC } from 'react';
import { MODULE_SECTION_IDS } from '../consts';
import { useModuleDepositQueue } from '../hooks/use-module-overview';

export const ModuleDepositQueueSection: FC<{ module: OverviewModuleKey }> = ({
  module,
}) => {
  const raw = useModuleDepositQueue(module);
  // null means no queue; the page doesn't render this section then
  const query = { data: raw.data ?? undefined, isPending: raw.isPending };
  const { data } = query;

  return (
    <OverviewSection id={MODULE_SECTION_IDS.queue} title="Deposit Queue">
      <Card align="stretch">
        <Stack direction="column" gap={24} align="stretch">
          <StatItem
            align="left"
            label="Queue length"
            value={renderValue(query, ({ keys }) => formatInteger(keys))}
            subValue={data && `${formatInteger(data.eth)} ETH`}
          />
          {/* TODO: AreaChart from lido-app-ui */}
          <ChartPlaceholder label="Deposit queue length history" height={200} />
        </Stack>
      </Card>
    </OverviewSection>
  );
};
