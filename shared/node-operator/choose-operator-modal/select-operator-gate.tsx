import { useNodeOperator } from 'modules/web3';
import { FC } from 'react';
import { ChooseOperatorModal } from './choose-operator-modal';

export const SelectOperatorGate: FC = () => {
  const { needsSelection, isDiscovering, dismissSelection } = useNodeOperator();

  return isDiscovering || needsSelection ? (
    <ChooseOperatorModal open onClose={dismissSelection} />
  ) : null;
};
