import { useOperatorSelection } from 'modules/web3';
import { FC } from 'react';
import { ChooseOperatorModal } from './choose-operator-modal';

export const SelectOperatorGate: FC = () => {
  const { needsSelection, isDiscovering } = useOperatorSelection();

  return isDiscovering || needsSelection ? <ChooseOperatorModal /> : null;
};
