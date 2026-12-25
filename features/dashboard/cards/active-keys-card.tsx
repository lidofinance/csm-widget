import { MATOMO_CLICK_EVENTS_TYPES, PATH } from 'consts';
import { useNodeOperatorId, useShowOwnerLinks } from 'modules/web3';
import { FC } from 'react';
import { useKeysBreakdown, useShowFlags } from 'shared/hooks';
import { trackMatomoEvent } from 'utils';
import { getKeysStatusItems } from '../utils/get-keys-status-items';
import { toKeysMetaItems } from './keys-status-meta';
import { StatCard } from './stat-card';
import { StatCardMeta } from './stat-card-meta';
import s from './active-keys-card.module.css';

export const ActiveKeysCard: FC<{ className?: string }> = ({ className }) => {
  const nodeOperatorId = useNodeOperatorId();
  const { IS_NODE_OPERATOR } = useShowFlags();
  const showOwnerLinks = useShowOwnerLinks();
  const { data, isPending, isError } = useKeysBreakdown({ nodeOperatorId });

  const counts = data?.counts;
  const items = counts
    ? toKeysMetaItems(
        getKeysStatusItems(counts, {
          isCsmFamily: true,
          includeDepositable: true,
        }),
      )
    : [];

  return (
    <StatCard
      className={className}
      title="Active keys"
      info="Active keys out of all non-withdrawn keys of the Node Operator"
      link={
        IS_NODE_OPERATOR && showOwnerLinks
          ? {
              label: 'All keys',
              href: PATH.KEYS,
              onClick: () =>
                trackMatomoEvent(MATOMO_CLICK_EVENTS_TYPES.dashboardKeysLink),
            }
          : undefined
      }
      loading={isPending}
      value={isError ? '—' : counts?.active}
      subValue={
        counts ? (
          <span className={s.valueSuffix} data-testid="keysLiveCount">
            /{counts.depositable + counts.activationPending + counts.active}
          </span>
        ) : undefined
      }
      description={
        items.length > 0 ? <StatCardMeta items={items} /> : undefined
      }
      dataTestId={{
        root: 'dashboardKeysSection',
        link: 'sectionHeaderLink',
        value: 'keysActiveCount',
      }}
    />
  );
};
