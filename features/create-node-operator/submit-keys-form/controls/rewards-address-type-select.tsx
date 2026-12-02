import {
  SegmentedControlCard,
  type SegmentCardItem,
} from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { useController } from 'react-hook-form';
import { SubmitKeysFormInputType } from '../context';

const ITEMS: SegmentCardItem[] = [
  {
    value: 'default',
    title: 'Default',
    dataTestId: { root: 'managerPermissionsDefault' },
    description: (
      <>
        By choosing this option you will grant Rewards Address the ultimate
        control over the Node Operator. Further changes of addresses will be
        two-phased (proposal and confirmation).
        <br />- Rewards Address can reset the Manager Address
        <br />- Manager Address cannot change the Rewards Address
      </>
    ),
  },
  {
    value: 'extended',
    title: 'Extended',
    dataTestId: { root: 'managerPermissionsExtended' },
    description: (
      <>
        By choosing this option you will grant Manager Address the ultimate
        control over the Node Operator, while Rewards Address is only used to
        receive rewards
        <br />- Rewards Address cannot reset the Manager Address
        <br />- Manager Address can change the Rewards Address
      </>
    ),
  },
];

export const RewardsAddressTypeSelect: FC = () => {
  const { field } = useController<
    SubmitKeysFormInputType,
    'extendedManagerPermissions'
  >({ name: 'extendedManagerPermissions' });

  return (
    <SegmentedControlCard
      ref={field.ref}
      stackAt={490}
      aria-label="Manager Address permissions type"
      dataTestId={{ root: 'extendedManagerPermissions' }}
      items={ITEMS}
      value={field.value ? 'extended' : 'default'}
      onChange={(v) => field.onChange(v === 'extended')}
      onBlur={field.onBlur}
    />
  );
};
