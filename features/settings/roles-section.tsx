import { Address, Hidden, Tag } from '@lidofinance/lido-app-ui';
import { PATH } from 'consts/urls';
import {
  useCustomRewardsClaimer,
  useFeeSplits,
  useNodeOperatorId,
  useOperatorInfo,
} from 'modules/web3';
import { FC } from 'react';
import {
  EtherscanAddressLink,
  HubList,
  HubRow,
  HubRowEmptyValue,
  HubSection,
  OwnerChip,
} from 'shared/components';
import { useShowFlags } from 'shared/hooks';
import { zeroAddress } from 'viem';
import { formatSplittersValue } from './format-splitters-value';

const PendingTag: FC = () => <Tag variant="warning">Pending change</Tag>;

const RoleTags: FC<{ isYou?: boolean; isOwner: boolean; pending: boolean }> = ({
  isYou,
  isOwner,
  pending,
}) =>
  isYou || isOwner || pending ? (
    <>
      {isYou && <Tag variant="neutral">You</Tag>}
      {isOwner && <OwnerChip />}
      {pending && <PendingTag />}
    </>
  ) : undefined;

const AddressWithLink: FC<{
  address: string;
  symbols: number;
  identicon?: number;
}> = ({ address, symbols, identicon }) => (
  <Address address={address} symbols={symbols} identicon={identicon}>
    <EtherscanAddressLink
      $secondary
      address={address}
      aria-label="View on Etherscan"
    />
  </Address>
);

const AddressValue: FC<{ address?: string }> = ({ address }) =>
  address ? (
    <>
      <Hidden below="sm">
        <AddressWithLink address={address} symbols={6} identicon={24} />
      </Hidden>
      <Hidden above="sm">
        <AddressWithLink address={address} symbols={4} />
      </Hidden>
    </>
  ) : (
    <HubRowEmptyValue />
  );

export const RolesSection: FC = () => {
  const nodeOperatorId = useNodeOperatorId();
  const { data: info } = useOperatorInfo({ nodeOperatorId });
  const { data: claimerAddress } = useCustomRewardsClaimer({ nodeOperatorId });
  const { data: feeSplits } = useFeeSplits({ nodeOperatorId });
  const { IS_CM, IS_CSM_FAMILY, HAS_REWARDS_ROLE, HAS_MANAGER_ROLE } =
    useShowFlags();

  const isClaimerSet = !!claimerAddress && claimerAddress !== zeroAddress;
  const splittersValue = formatSplittersValue(feeSplits, IS_CSM_FAMILY);

  return (
    <HubSection
      title="Roles"
      subtitle={
        IS_CM
          ? 'Manage the addresses that control your operator and receive rewards'
          : undefined
      }
      dataTestId="settingsRolesSection"
    >
      <HubList>
        <HubRow
          title="Rewards Address"
          tag={
            <RoleTags
              isYou={HAS_REWARDS_ROLE}
              isOwner={!!info && !info.extendedManagerPermissions}
              pending={!!info?.proposedRewardsAddress}
            />
          }
          value={<AddressValue address={info?.rewardsAddress} />}
          href={PATH.SETTINGS_REWARDS_ADDRESS}
          dataTestId="rewardsAddressRow"
        />
        <HubRow
          title="Manager Address"
          tag={
            <RoleTags
              isYou={HAS_MANAGER_ROLE}
              isOwner={!!info?.extendedManagerPermissions}
              pending={!!info?.proposedManagerAddress}
            />
          }
          value={<AddressValue address={info?.managerAddress} />}
          href={PATH.SETTINGS_MANAGER_ADDRESS}
          dataTestId="managerAddressRow"
        />
        <HubRow
          title="Rewards claimer"
          value={
            <AddressValue address={isClaimerSet ? claimerAddress : undefined} />
          }
          href={PATH.SETTINGS_CLAIMER}
          dataTestId="claimerAddressRow"
        />
        <HubRow
          title="Rewards splitters"
          value={splittersValue ?? <HubRowEmptyValue />}
          href={PATH.SETTINGS_SPLITS}
          dataTestId="feeSplitsRow"
        />
      </HubList>
    </HubSection>
  );
};
