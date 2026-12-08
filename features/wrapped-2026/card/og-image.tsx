import { FC } from 'react';
import styled from 'styled-components';
import { COPY } from '../copy';
import type { OperatorStats } from '../data/types';
import { StoryTitle, gradientText, storyBackground } from '../story/styles';
import { CollectibleCard } from './collectible-card';

const Root = styled.div`
  position: relative;
  width: 1200px;
  height: 630px;
  overflow: hidden;
  color: #f9faff;
  font-family: Manrope, sans-serif;
  ${storyBackground}
`;

const CardSlot = styled.div`
  position: absolute;
  left: 140px;
  top: 77.5px;
  transform: rotate(-4deg) scale(1.08);
`;

const Title = styled(StoryTitle)`
  position: absolute;
  left: 610px;
  top: 50%;
  max-width: 480px;
  transform: translateY(-50%);
  ${gradientText}
`;

export const OgImage: FC<{
  operator: OperatorStats;
  variant?: 'stats' | 'tagline';
}> = ({ operator, variant = 'stats' }) => (
  <Root data-testid="wrappedOgImage">
    <CardSlot>
      <CollectibleCard operator={operator} variant={variant} />
    </CardSlot>
    <Title $size={76}>{COPY.collectible.title}</Title>
  </Root>
);
