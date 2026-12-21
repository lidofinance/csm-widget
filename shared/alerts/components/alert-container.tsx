import { DarkThemeProvider } from '@lidofinance/lido-ui';
import { FC, ReactNode } from 'react';
import { useAlertActions } from '../alert-provider';
import { AlertContainerStyled } from './styles';

export const AlertContainer: FC<{ prefix?: ReactNode }> = ({ prefix }) => {
  const { alerts } = useAlertActions();

  return (
    <DarkThemeProvider>
      <AlertContainerStyled>
        {prefix}
        {alerts.map((alert) => (
          <alert.component {...alert.props} key={alert.session} />
        ))}
      </AlertContainerStyled>
    </DarkThemeProvider>
  );
};
