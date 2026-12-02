import { Button, Card, Grid, IconArrowRight } from '@lidofinance/lido-app-ui';
import { PATH } from 'consts/urls';
import {
  ChartPlaceholder,
  LegendTable,
  OverviewSection,
  SectionState,
} from 'features/protocol-overview/components';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import { formatInteger, formatShare } from 'utils/formatters';
import { FC } from 'react';
import {
  MODULE_SECTION_IDS,
  OPERATOR_TYPE_COLORS,
  FALLBACK_TYPE_COLOR,
} from '../consts';
import { useModuleOperatorTypes } from '../hooks/use-module-overview';
import type { OperatorTypeRow } from '../types';

// Default and Other types, and types the UI doesn't know yet, are grey
const getTypeColor = (row: OperatorTypeRow) =>
  OPERATOR_TYPE_COLORS[row.type] ?? FALLBACK_TYPE_COLOR;

export const ModuleOperatorsSection: FC<{ module: OverviewModuleKey }> = ({
  module,
}) => {
  const { data, isPending } = useModuleOperatorTypes(module);

  return (
    <OverviewSection
      id={MODULE_SECTION_IDS.operators}
      title="Operators"
      action={
        <Button
          href={PATH.NODE_OPERATORS}
          variant="outline"
          size="small"
          iconRight={<IconArrowRight />}
        >
          View all operators
        </Button>
      }
    >
      <SectionState data={data ?? undefined} isPending={isPending} height={280}>
        {({ activeOperators, types }) => {
          const totalStake = types.reduce((sum, row) => sum + row.stake, 0);
          return (
            <Card align="stretch">
              <Grid
                columns={{ base: '256px 1fr', mdDown: 1 }}
                gap={40}
                align="center"
              >
                {/* TODO: Donut from lido-app-ui, centre "{activeOperators} / Active operators" */}
                <ChartPlaceholder
                  label={`${formatInteger(activeOperators)} active operators`}
                  height={232}
                />
                <LegendTable
                  aria-label="Operators by type"
                  nameHeader="Type"
                  valueHeaders={[
                    'Number of operators',
                    'Stake, ETH',
                    'Stake share',
                  ]}
                  rows={types.map((row) => ({
                    key: row.type,
                    name: row.name,
                    color: getTypeColor(row),
                    values: [
                      formatInteger(row.operators),
                      formatInteger(row.stake),
                      formatShare(totalStake ? row.stake / totalStake : 0),
                    ],
                  }))}
                />
              </Grid>
            </Card>
          );
        }}
      </SectionState>
    </OverviewSection>
  );
};
