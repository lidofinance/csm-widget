import { FC, RefObject } from 'react';
import styled from 'styled-components';
import type { OperatorStats } from '../data/types';
import { CollectibleCard } from './collectible-card';

const Offscreen = styled.div`
  position: fixed;
  left: -10000px;
  top: 0;
  pointer-events: none;
`;

type CardExportProps = {
  operator: OperatorStats;
  exportRef: RefObject<HTMLDivElement>;
};

export const CardExport: FC<CardExportProps> = ({ operator, exportRef }) => (
  <Offscreen aria-hidden>
    <CollectibleCard ref={exportRef} operator={operator} />
  </Offscreen>
);
