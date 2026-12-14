import {
  Card,
  Description,
  Grid,
  Stack,
  TextLink,
  Typography,
} from '@lidofinance/lido-app-ui';
import { Donut, type DonutSlice } from 'shared/components/charts';
import { FC } from 'react';
import {
  ComingSoon,
  LegendTable,
  OverviewSection,
  SectionState,
  type LegendTableRow,
} from '../components';
import { getModulePath, OVERVIEW_MODULES, SECTION_IDS } from '../consts';
import styles from '../overview.module.css';
import { useOverviewStake } from '../hooks/use-protocol-overview';
import type { OverviewModuleKey, TvlDistribution } from '../types';
import { tvlAsOfLabel } from '../utils/tvl-as-of';
import { formatInteger, formatShare } from 'utils/formatters';

const OTHER_COLOR = 'var(--lido-app-ui-palette-gray-500)';

const legendRows = ({
  total,
  modules,
  other,
}: TvlDistribution): LegendTableRow[] => {
  const share = (value: number) => formatShare(total ? value / total : 0);
  return [
    ...modules.map(({ module, tvl }) => ({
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
      values: [formatInteger(tvl), share(tvl)],
    })),
    // Buffered and pending ether, and modules the UI does not show
    ...(other > 0
      ? [
          {
            key: 'other',
            name: 'Other',
            color: OTHER_COLOR,
            values: [formatInteger(other), share(other)],
          },
        ]
      : []),
  ];
};

const NextModule: FC<{ module: OverviewModuleKey | null }> = ({ module }) =>
  module ? (
    <Description>
      Next module to receive deposits: {OVERVIEW_MODULES[module].fullName}
    </Description>
  ) : null;

// The ring repeats the legend table, in the same order and colours
const donutSlices = ({ modules, other }: TvlDistribution): DonutSlice[] => [
  ...modules.map(({ module, tvl }) => ({
    key: module,
    value: tvl,
    color: OVERVIEW_MODULES[module].color,
  })),
  { key: 'other', value: other, color: OTHER_COLOR },
];

export const StakeDistributionSection: FC = () => {
  const { data, isPending } = useOverviewStake();

  return (
    <OverviewSection id={SECTION_IDS.stake} title="Stake distribution">
      <SectionState data={data} isPending={isPending} height={320}>
        {({ tvl, nextDepositModule }) => (
          <Card align="stretch">
            {tvl ? (
              <Grid
                columns={{ base: '280px 1fr', mdDown: 1 }}
                gap={40}
                align="center"
              >
                <Donut slices={donutSlices(tvl)} size={256}>
                  <Typography as="span" variant="h2" weight="medium">
                    {formatInteger(tvl.total)}
                  </Typography>
                  <Typography as="span" variant="description" color="secondary">
                    Total stake, ETH
                  </Typography>
                </Donut>
                <Stack direction="column" gap={16} align="stretch">
                  <LegendTable
                    aria-label="Stake distribution by module"
                    nameHeader="Module"
                    valueHeaders={['Stake, ETH', 'Share']}
                    rows={legendRows(tvl)}
                  />
                  <NextModule module={nextDepositModule} />
                  {tvl.asOf !== null && (
                    <Description color="tertiary">
                      {tvlAsOfLabel(tvl.asOf)}
                    </Description>
                  )}
                </Stack>
              </Grid>
            ) : (
              <Stack direction="column" gap={16} align="stretch">
                <ComingSoon height={256} />
                <NextModule module={nextDepositModule} />
              </Stack>
            )}
          </Card>
        )}
      </SectionState>
    </OverviewSection>
  );
};
