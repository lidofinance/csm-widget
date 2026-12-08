import styled from 'styled-components';
import { NAV_MOBILE_MEDIA } from 'styles/constants';

export const CardSlot = styled.div`
  width: 440px;
  height: 537px;
  display: flex;
  align-items: center;
  justify-content: center;

  > * {
    transform: rotate(-3deg) scale(1.0642);
  }

  ${NAV_MOBILE_MEDIA} {
    width: 336px;
    height: 410px;

    > * {
      transform: rotate(-3deg) scale(0.7629);
    }
  }
`;
