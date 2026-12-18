import { FC, RefObject } from 'react';
import { createPortal } from 'react-dom';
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

// html2canvas measures the transformed box, so keep the card out of the scaled story frame
export const CardExport: FC<CardExportProps> = ({ operator, exportRef }) =>
  createPortal(
    <Offscreen aria-hidden>
      <CollectibleCard ref={exportRef} operator={operator} />
    </Offscreen>,
    document.body,
  );
