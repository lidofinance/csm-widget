import styled from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';

export const CardSlot = styled.div`
  width: 440px;
  height: 537px;
  display: flex;
  align-items: center;
  justify-content: center;

  ${NAV_MOBILE_MEDIA} {
    width: 336px;
    max-width: 100%;
    height: 410px;
  }
`;
