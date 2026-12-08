import { CurveRef } from '@lidofinance/lido-csm-sdk';
import { Stack } from '@lidofinance/lido-app-ui';
import { CUSTOM_CURVE, OPERATOR_TYPE_METADATA } from 'consts';
import { useCurveParameters } from 'modules/web3';
import { FC, useMemo } from 'react';
import {
  formatEthKeyIntervalRows,
  formatPercentKeyIntervalRows,
} from 'shared/components/parameters-list/format';
import { ParameterGroup } from 'shared/components/parameters-list/parameter-group';
import { REWARD_TITLE } from 'shared/components/parameters-list/parameters';
import {
  OptionCardsField,
  OptionCardsFieldOption,
} from 'shared/hook-form/fields';
import { useCurveMetadataGetter } from 'shared/hooks';
import { CurveBadge } from 'shared/node-operator';
import { useCuratedOperatorFormData } from '../context';
import { getGateCardTestId } from '../curated-operator-wizard';

const GateCardParams: FC<{ curve: CurveRef }> = ({ curve }) => {
  const { data: parameters } = useCurveParameters(curve);

  return (
    <Stack gap={8}>
      <ParameterGroup
        title={REWARD_TITLE}
        minRows={2}
        rows={
          parameters && formatPercentKeyIntervalRows(parameters.rewardsConfig)
        }
        data-testid="gateCardRewardParams"
      />
      <ParameterGroup
        title="Bond"
        rows={parameters && formatEthKeyIntervalRows(parameters.bondConfig)}
        data-testid="gateCardBondParams"
      />
    </Stack>
  );
};

export const GateSelector: FC = () => {
  const { availableGates = [] } = useCuratedOperatorFormData();
  const getCurveMetadata = useCurveMetadataGetter();

  const options = useMemo(
    () =>
      availableGates.map((gate): OptionCardsFieldOption => {
        const metadata =
          getCurveMetadata(gate.curve) ?? OPERATOR_TYPE_METADATA[CUSTOM_CURVE];

        return {
          value: gate.gateName,
          title: <span data-testid="gateCardTitle">{metadata.name}</span>,
          description: (
            <span data-testid="gateCardDescription">
              {metadata.description}
            </span>
          ),
          tags: (
            <CurveBadge curve={gate.curve} inline dataTestId="gateCardBadge" />
          ),
          children: <GateCardParams curve={gate.curve} />,
          'data-testid': getGateCardTestId(metadata.short),
        };
      }),
    [availableGates, getCurveMetadata],
  );

  return (
    <OptionCardsField
      name="gateName"
      aria-label="Sub-Node Operator type"
      options={options}
      showUntouched
      data-testid="gateSelector"
    />
  );
};
