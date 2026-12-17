import {
  MODULE_NAME,
  OPERATOR_TYPE,
  OPERATOR_TYPE_INFO,
} from '@lidofinance/lido-csm-sdk';
import { Stack } from '@lidofinance/lido-app-ui';
import { OPERATOR_TYPE_METADATA } from 'consts';
import { useCurveParameters } from 'modules/web3';
import { FC } from 'react';
import {
  ParameterGroup,
  ParameterLine,
} from 'shared/components/parameters-list/parameter-group';
import {
  REWARD_TITLE,
  useParameters,
} from 'shared/components/parameters-list/parameters';
import { useOperatorTypeCurve } from 'shared/hooks';

export const Parameters: FC<{ type: OPERATOR_TYPE }> = ({ type }) => {
  const metadata = OPERATOR_TYPE_METADATA[type];
  const wcType =
    OPERATOR_TYPE_INFO[type].module === MODULE_NAME.CSM_02 ? '0x02' : '0x01';
  const { data: parameters } = useCurveParameters(useOperatorTypeCurve(type));
  const PARAMETERS = useParameters(OPERATOR_TYPE_INFO[type].module).filter(
    (p) => p.renderRows,
  );

  return (
    <Stack gap={8}>
      {PARAMETERS.map(({ title, renderRows }) => (
        <ParameterGroup
          key={title}
          gap={2}
          title={title}
          rows={parameters && renderRows?.(parameters)}
          minRows={title === REWARD_TITLE ? 2 : 0}
        />
      ))}
      {metadata.capitalMultiplier && (
        <ParameterLine
          strong
          label="Capital multiplier"
          value={metadata.capitalMultiplier}
        />
      )}
      <ParameterLine strong label="Withdrawal credential type" value={wcType} />
    </Stack>
  );
};
