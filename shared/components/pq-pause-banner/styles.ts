import { Accordion, ThemeName } from '@lidofinance/lido-ui';
import styled, { css } from 'styled-components';

import { BANNER_VARIANTS, BannerHeader } from '../banner/styles';

const textStyles = css`
  p + p,
  ul,
  ul + p {
    margin-top: ${({ theme }) => theme.spaceMap.sm}px;
  }

  ul {
    padding-left: ${({ theme }) => theme.spaceMap.lg}px;
    list-style: disc;
  }

  /* default link colour is unreadable on the dark gradient */
  ${({ theme }) =>
    theme.name === ThemeName.dark &&
    css`
      a {
        color: inherit;
        text-decoration: underline;
      }
    `}
`;

export const PqPauseBannerStyled = styled.section`
  width: 100%;

  ${textStyles}
`;

export const PqPauseAccordionStyled = styled(Accordion)`
  ${BANNER_VARIANTS['wary-dangerous']}
  color: var(--lido-color-text);
  font-size: ${({ theme }) => theme.fontSizesMap.xxs}px;
  line-height: ${({ theme }) => theme.fontSizesMap.lg}px;

  ${BannerHeader} {
    margin-bottom: ${({ theme }) => theme.spaceMap.md}px;
  }

  /* the accordion greys its content and spaces paragraphs apart */
  p,
  ul {
    margin: 0;
    color: var(--lido-color-text);
  }

  ${textStyles}
`;

export const PqPauseLayoutSlot = styled.div`
  margin-bottom: ${({ theme }) => theme.spaceMap.xl}px;
`;
