import { MATOMO_CLICK_EVENTS_TYPES } from 'consts';
import { PATH } from 'consts/urls';
import { useModule, useNodeOperatorId } from 'modules/web3';
import { FC } from 'react';
import { useShowRule } from 'shared/hooks';
import { LocalLink } from 'shared/navigate';
import styled from 'styled-components';
import { BANNER_LOGO, YEAR_OUTLINE } from '../assets';
import { COPY } from '../copy';
import type { WrappedModule } from '../data/types';
import { useWrappedStats } from '../data/use-wrapped-stats';

const BannerSlot = styled.div`
  container-type: inline-size;
  width: 100%;
  max-width: 260px;

  ${({ theme }) => theme.mediaQueries.xl} {
    align-self: center;
  }
`;

const BannerCard = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  aspect-ratio: 260 / 140;
  border-radius: 4.62cqw;
  overflow: hidden;
  background:
    radial-gradient(
      51.5% 45.5% at 51% 49%,
      rgba(60, 83, 163, 0.45) 0%,
      rgba(60, 83, 163, 0.2385) 38%,
      rgba(60, 83, 163, 0.045) 74%,
      rgba(60, 83, 163, 0) 100%
    ),
    radial-gradient(
      57.5% 62.5% at 88% 70%,
      rgba(39, 142, 205, 0.62) 0%,
      rgba(39, 142, 205, 0.3286) 38%,
      rgba(39, 142, 205, 0.062) 74%,
      rgba(39, 142, 205, 0) 100%
    ),
    radial-gradient(
      67.5% 55% at 1% 78%,
      rgba(130, 100, 234, 0.72) 0%,
      rgba(130, 100, 234, 0.3816) 38%,
      rgba(130, 100, 234, 0.072) 74%,
      rgba(130, 100, 234, 0) 100%
    ),
    radial-gradient(
      52% 66% at 95% 29%,
      rgba(93, 98, 235, 0.75) 0%,
      rgba(93, 98, 235, 0.3975) 38%,
      rgba(93, 98, 235, 0.075) 74%,
      rgba(93, 98, 235, 0) 100%
    ),
    linear-gradient(167deg, #171738 0%, #282356 44%, #29295d 79%, #202049 100%);
`;

const Logo = styled.img`
  margin-left: 6.54cqw;
  width: 30.38cqw;
  height: 38.46cqw;
  object-fit: contain;
`;

const CopyColumn = styled.div`
  position: absolute;
  left: 45.38cqw;
  width: 50cqw;
  display: flex;
  flex-direction: column;
  gap: 4.62cqw;
`;

const Outline = styled.img`
  width: 46.15cqw;
  height: 15cqw;
`;

const Title = styled.span`
  font: 800 6.92cqw / 6.54cqw Manrope;
  letter-spacing: -0.115cqw;
  text-transform: uppercase;
  color: #f9faff;
`;

export const Wrapped2026BannerCard: FC = () => (
  <BannerSlot>
    <LocalLink
      href={PATH.WRAPPED_2026}
      matomoEvent={MATOMO_CLICK_EVENTS_TYPES.wrapped2026BannerClick}
    >
      <BannerCard data-testid="wrapped2026Banner">
        <Logo src={BANNER_LOGO.src} alt="" />
        <CopyColumn>
          <Outline src={YEAR_OUTLINE} alt="2026" />
          <Title>{COPY.banner.title}</Title>
        </CopyColumn>
      </BannerCard>
    </LocalLink>
  </BannerSlot>
);

export const Wrapped2026Banner: FC = () => {
  const check = useShowRule();
  const { module } = useModule();
  const nodeOperatorId = useNodeOperatorId();
  const visible =
    check('IS_NODE_OPERATOR') &&
    check('IS_MAINNET') &&
    check('IS_CSM_FAMILY') &&
    check('IS_WRAPPED_2026_VISIBLE');
  const { data } = useWrappedStats(
    visible ? (module as WrappedModule) : undefined,
    nodeOperatorId?.toString(),
  );
  if (!visible || !data?.operator) return null;
  return <Wrapped2026BannerCard />;
};
