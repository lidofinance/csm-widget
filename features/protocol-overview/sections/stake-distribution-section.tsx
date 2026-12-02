import {
  Card,
  Description,
  Grid,
  Stack,
  TextLink,
} from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import {
  ChartPlaceholder,
  LegendTable,
  OverviewSection,
  SectionState,
} from '../components';
import { getModulePath, OVERVIEW_MODULES, SECTION_IDS } from '../consts';
import styles from '../overview.module.css';
import { useOverviewStake } from '../hooks/use-protocol-overview';
import { formatInteger, formatShare } from 'utils/formatters';

export const StakeDistributionSection: FC = () => {
  const { data, isPending } = useOverviewStake();

  return (
    <OverviewSection id={SECTION_IDS.stake} title="Stake distribution">
      <SectionState data={data} isPending={isPending} height={320}>
        {({ totalStake, modules, nextDepositModule }) => (
          <Card align="stretch">
            <Grid
              columns={{ base: '280px 1fr', mdDown: 1 }}
              gap={40}
              align="center"
            >
              {/* TODO: Donut from lido-app-ui, centre "{total} / Total stake, ETH" */}
              <ChartPlaceholder
                label={`Total stake: ${formatInteger(totalStake)} ETH`}
                height={256}
              />
              <Stack direction="column" gap={16} align="stretch">
                <LegendTable
                  aria-label="Stake distribution by module"
                  nameHeader="Module"
                  valueHeaders={['Stake, ETH', 'Share']}
                  rows={modules.map(({ module, stake }) => ({
                    key: module,
                    name: (
                      <TextLink
                        className={styles.moduleLink}
                        size="inherit"
                        href={getModulePath(module)}
                      >
                        {OVERVIEW_MODULES[module].fullName}
                      </TextLink>
                    ),
                    color: OVERVIEW_MODULES[module].color,
                    values: [
                      formatInteger(stake),
                      formatShare(totalStake ? stake / totalStake : 0),
                    ],
                  }))}
                />
                {nextDepositModule && (
                  <Description>
                    Next module to receive deposits:{' '}
                    {OVERVIEW_MODULES[nextDepositModule].fullName}
                  </Description>
                )}
              </Stack>
            </Grid>
          </Card>
        )}
      </SectionState>
    </OverviewSection>
  );
};
