import { ROLES_METADATA } from 'consts';
import { ModuleInvite } from 'modules/web3/hooks/types';

export const getInviteId = (invite: ModuleInvite) =>
  `${invite.module}-${ROLES_METADATA[invite.role].short}-${invite.nodeOperatorId}` as const;

type GroupLike = {
  name: string;
  groupId: bigint;
};

const formatGroupTitle = ({ name, groupId }: GroupLike) =>
  name || `Operator Group #${groupId}`;

export const formatGroupLabel = (group: GroupLike) =>
  group.name ? `${group.name} (#${group.groupId})` : formatGroupTitle(group);
