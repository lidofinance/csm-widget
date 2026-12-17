import ArrowRight from 'assets/icons/arrow-right.svg?react';
import { FC, ReactNode } from 'react';
import styled from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';
import { COPY } from '../copy';
import { useStoryActions } from './story-actions';
import { CircleButton, PillButton } from './styles';

const Nav = styled.div`
  display: flex;
  gap: 12px;

  ${NAV_MOBILE_MEDIA} {
    position: absolute;
    left: 27px;
    right: 27px;
    bottom: clamp(14px, calc(var(--story-h) * 0.035), 25px);
  }
`;

const BackButton = styled(CircleButton)`
  svg {
    transform: rotate(180deg);
  }
`;

type StoryNavProps = {
  nextLabel?: string;
  showBack?: boolean;
  onNext?: () => void;
  children?: ReactNode;
};

export const StoryNav: FC<StoryNavProps> = ({
  nextLabel = COPY.next,
  showBack = true,
  onNext,
  children,
}) => {
  const { next, back } = useStoryActions();

  return (
    <Nav>
      {showBack && (
        <BackButton type="button" aria-label="Back" onClick={back}>
          <ArrowRight />
        </BackButton>
      )}
      {children ?? (
        <PillButton type="button" onClick={onNext ?? next}>
          {nextLabel}
          <ArrowRight />
        </PillButton>
      )}
    </Nav>
  );
};
