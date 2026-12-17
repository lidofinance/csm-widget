import { MessageBox } from '@lidofinance/lido-app-ui';
import { OperatorRef } from 'modules/web3';
import { FC } from 'react';

export const CustomAddressesNotice: FC<{ operator: OperatorRef }> = ({
  operator,
}) => (
  <MessageBox
    variant="warning"
    headline="You have created a Node Operator with custom addresses"
    data-testid="customAddressesNotice"
  >
    To continue, connect with the address you specified as Reward/Manager
    Address for Node Operator #{operator.nodeOperatorId.toString()} or create a
    new Node Operator using the currently connected address
  </MessageBox>
);
