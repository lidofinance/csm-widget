import type { StaticImageData } from 'next/image';
import { FC, ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';

export type LayoutVariant = 'default' | 'centered' | 'tall';

const Row = styled.div<{ $variant: LayoutVariant }>`
  position: absolute;
  left: 52px;
  right: 56px;
  top: ${({ $variant }) => ($variant === 'tall' ? 136.5 : 171.5)}px;
  height: ${({ $variant }) => ($variant === 'tall' ? 537 : 440)}px;
  display: flex;
  gap: ${({ $variant }) => ($variant === 'centered' ? 0 : 40)}px;

  ${NAV_MOBILE_MEDIA} {
    box-sizing: border-box;
    inset: 0;
    height: auto;
    padding: 44px 27px 92px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 24px;
  }
`;

const Art = styled.div<{ $variant: LayoutVariant }>`
  flex: none;
  width: 440px;
  height: ${({ $variant }) => ($variant === 'tall' ? 537 : 440)}px;

  > img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  ${NAV_MOBILE_MEDIA} {
    width: 336px;
    height: ${({ $variant }) => ($variant === 'tall' ? 410 : 336)}px;
    max-width: 100%;
  }
`;

const Copy = styled.div<{ $variant: LayoutVariant }>`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  ${({ $variant }) =>
    $variant !== 'default' &&
    css`
      justify-content: center;
      gap: 52px;
    `}

  ${NAV_MOBILE_MEDIA} {
    flex: none;
    width: 100%;
    justify-content: flex-start;
    align-items: center;
    gap: 0;
  }
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 40px;

  ${NAV_MOBILE_MEDIA} {
    gap: 14px;
    align-items: center;
  }
`;

type ChapterLayoutProps = {
  art?: StaticImageData;
  artNode?: ReactNode;
  children: ReactNode;
  nav: ReactNode;
  variant?: LayoutVariant;
};

export const ChapterLayout: FC<ChapterLayoutProps> = ({
  art,
  artNode,
  children,
  nav,
  variant = 'default',
}) => (
  <Row $variant={variant}>
    <Art $variant={variant}>
      {artNode ?? (art && <img src={art.src} alt="" />)}
    </Art>
    <Copy $variant={variant}>
      <Body>{children}</Body>
      {nav}
    </Copy>
  </Row>
);
