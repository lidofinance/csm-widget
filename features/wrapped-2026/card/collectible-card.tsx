import { CSSProperties, forwardRef } from 'react';
import styled, { css } from 'styled-components';
import { CARD_DROP, CARD_LAYERS, IDENTITY_ART } from '../assets';
import { COPY, IDENTITY_COPY } from '../copy';
import type { OperatorStats } from '../data/types';
import { cardFields } from '../logic/card-fields';
import { CARD_THEMES, CARD_TITLE_SIZES } from './card-themes';

const Root = styled.div`
  position: relative;
  box-sizing: border-box;
  flex: none;
  width: 380px;
  height: 475px;
  border-radius: 27px;
  border: 1.73px solid rgba(255, 255, 255, 0.95);
  box-shadow:
    0 6.48px 11.88px rgba(130, 103, 226, 0.3),
    0 22.67px 34.55px rgba(65, 75, 137, 0.25);
  overflow: hidden;
  font-family: Manrope, sans-serif;
  color: #f9faff;
`;

const Face = styled.div`
  position: absolute;
  left: 6.27px;
  top: 6.27px;
  width: 365px;
  height: 460px;
  border-radius: 21.6px;
`;

const Layer = styled.img`
  position: absolute;
  display: block;
`;

const Header = styled.div`
  position: absolute;
  left: 23.27px;
  top: 24.27px;
  font-weight: 700;
  font-size: 14px;
  line-height: 17px;
  letter-spacing: 0.7px;
  white-space: nowrap;
`;

const Title = styled.div`
  position: absolute;
  left: 23.27px;
  top: 49.27px;
  width: 324px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -2px;
  text-transform: uppercase;

  span {
    display: block;
  }
`;

const Summary = styled.div`
  position: absolute;
  left: 21.27px;
  top: 353.27px;
  width: 335px;
  display: flex;
  justify-content: center;
  gap: 22px;
  font-weight: 600;
  font-size: 13px;
  line-height: 19px;
  color: #d9e7ff;
  white-space: nowrap;
`;

const statsBox = css`
  position: absolute;
  left: 21.27px;
  box-sizing: border-box;
  width: 335px;
  border-radius: 16.2px;
  border: 1.08px solid rgba(217, 219, 255, 0.49);
  background: linear-gradient(
    163.72deg,
    rgba(190, 199, 255, 0.22) 0%,
    rgba(37, 39, 93, 0.38) 52%,
    rgba(164, 204, 255, 0.26) 100%
  );
`;

const Metrics = styled.div`
  ${statsBox}
  top: 380.77px;
  height: 68px;
  display: flex;
  padding: 11.9px 10.8px 0;
`;

const TaglineBox = styled.div`
  ${statsBox}
  /* Metrics ends at top 380.77 + 68 inside the 471.54px padding box */
  bottom: 22.77px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 16px;
  font-weight: 600;
  font-size: 17px;
  line-height: 22px;
  letter-spacing: -0.4px;
  text-align: center;
  text-wrap: balance;
`;

const Cell = styled.div`
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;

  & + & {
    padding-left: 9px;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: -2px;
      width: 1px;
      height: 39px;
      background: rgba(189, 203, 255, 0.31);
    }
  }
`;

const MetricLabel = styled.div`
  font-weight: 600;
  font-size: 11px;
  line-height: 16px;
  letter-spacing: -0.33px;
  color: #ced9f7;
`;

const MetricValue = styled.div`
  font-weight: 800;
  font-size: 24px;
  line-height: 29px;
  letter-spacing: -0.72px;
`;

const Badge = styled.img`
  position: absolute;
  left: 308px;
  top: 398px;
  width: 63px;
  height: 63px;
  transform: rotate(15deg);
`;

type Box = [left: number, top: number, width: number, height: number];

const place = ([left, top, width, height]: Box): CSSProperties => ({
  left,
  top,
  width,
  height,
});

type CollectibleCardProps = {
  operator: OperatorStats;
  variant?: 'stats' | 'tagline';
  className?: string;
};

export const CollectibleCard = forwardRef<HTMLDivElement, CollectibleCardProps>(
  ({ operator, variant = 'stats', className }, ref) => {
    const { identity, operatorType } = operator;
    const theme = CARD_THEMES[identity];
    const layers = CARD_LAYERS[identity];
    const { summary, metrics } = cardFields(operator);
    const { tagline } = IDENTITY_COPY[identity];
    const sizes = CARD_TITLE_SIZES[identity];
    const artBox: Box =
      identity === 'BLOCK_WHISPERER'
        ? [48.27, 116.27, 280, 280]
        : [40.27, 110.27, 280, 280];

    return (
      <Root ref={ref} className={className} style={{ background: theme.holo }}>
        <Face style={{ background: theme.face }} />
        <Layer src={layers.foil} alt="" style={place([6.27, 6.27, 365, 460])} />
        <Layer
          src={layers.refraction}
          alt=""
          style={place([64.27, 152.27, 248, 219])}
        />
        <Layer
          src={layers.orbitBack}
          alt=""
          style={place([-43.73, -50.73, 453, 566])}
        />
        <Layer src={IDENTITY_ART[identity].src} alt="" style={place(artBox)} />
        <Layer
          src={layers.orbitFront}
          alt=""
          style={place([-43.73, -50.73, 453, 566])}
        />
        <Layer
          src={layers.glintHalo}
          alt=""
          style={place([295.27, 158.27, 81, 84])}
        />
        <Layer
          src={layers.glint}
          alt=""
          style={place([314.27, 178.27, 40, 42])}
        />
        <Layer
          src={layers.keyline}
          alt=""
          style={place([-1.73, -1.73, 380, 475])}
        />
        <Header>{COPY.card.wordmark}</Header>
        <Layer src={CARD_DROP} alt="" style={place([336.55, 24.81, 11, 15])} />
        <Title style={{ fontSize: sizes[0] }}>
          {sizes.length > 1
            ? IDENTITY_COPY[identity].title.split(' ').map((word, i) => (
                <span
                  key={word}
                  style={{ fontSize: sizes[i] ?? sizes[sizes.length - 1] }}
                >
                  {word}
                </span>
              ))
            : IDENTITY_COPY[identity].title}
        </Title>
        {variant === 'tagline' ? (
          <TaglineBox>{tagline}</TaglineBox>
        ) : (
          <>
            {summary.length > 0 && (
              <Summary>
                {summary.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </Summary>
            )}
            {metrics.length > 0 && (
              <Metrics>
                {metrics.map(({ label, value }) => (
                  <Cell key={label}>
                    <MetricLabel>{label}</MetricLabel>
                    <MetricValue>{value}</MetricValue>
                  </Cell>
                ))}
              </Metrics>
            )}
            {operatorType && (
              <Badge src={layers.typeBadge[operatorType]} alt="" />
            )}
          </>
        )}
      </Root>
    );
  },
);

CollectibleCard.displayName = 'CollectibleCard';
