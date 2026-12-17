import { Address } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { WhatsNextBlock } from './whats-next-block';

type Props = {
  address: string;
};

export const AfterAddressProposed: FC<Props> = ({ address }) => {
  return (
    <WhatsNextBlock>
      <li>
        Connect your wallet with the proposed address
        <div>
          <Address address={address} symbols={6} identicon={20} />
        </div>
      </li>
      <li>Go to Settings tab → Inbox requests to confirm the change</li>
    </WhatsNextBlock>
  );
};
