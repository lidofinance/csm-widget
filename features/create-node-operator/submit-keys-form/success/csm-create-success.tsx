import { StatItem, Stack } from '@lidofinance/lido-app-ui';
import type { CreateSuccess } from 'features/create-node-operator/create-success/create-success';
import { FC } from 'react';
import { SuccessScreen } from 'shared/form-page';
import { OperatorAvatar, TypeBadge } from 'shared/node-operator';
import { CsmCreateActions } from './csm-create-actions';
import { getCsmCreateStats } from './csm-create-stats';
import { CustomAddressesNotice } from './custom-addresses-notice';
import s from './csm-create-success.module.css';
import { WhatsNext } from './whats-next';

export const CsmCreateSuccess: FC<{ created: CreateSuccess }> = ({
  created,
}) => {
  const stats = getCsmCreateStats(created);

  return (
    <SuccessScreen
      title="Congratulations!"
      description="Your Node Operator is set up and ready. You can now monitor your keys, track activity, and start earning rewards."
      notice={
        created.hasRole ? undefined : (
          <CustomAddressesNotice operator={created.operator} />
        )
      }
      stats={
        <>
          <Stack direction="row" align="center" gap={12}>
            <OperatorAvatar operator={created.operator} size={40} />
            <StatItem
              align="left"
              label="Node Operator ID"
              value={stats.operatorName}
              dataTestId={{ value: 'createdOperatorId' }}
            />
          </Stack>
          <Stack direction="row" align="center" gap={12}>
            <span className={s.typeBadgeBox}>
              <TypeBadge type={created.type} />
            </span>
            <StatItem
              align="left"
              label="Node Operator type"
              value={stats.typeShort}
              dataTestId={{ value: 'createdOperatorType' }}
            />
          </Stack>
          {stats.keysCount !== undefined && (
            <StatItem
              align="left"
              label="Keys uploaded"
              value={stats.keysCount}
            />
          )}
          {stats.bond && (
            <StatItem align="left" label="Bond deposited" value={stats.bond} />
          )}
        </>
      }
      next={<WhatsNext created={created} />}
      actions={<CsmCreateActions created={created} />}
    />
  );
};
