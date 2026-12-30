import { FC, PropsWithChildren, ReactNode, useEffect } from 'react';

import { AlertContainer } from 'shared/alerts';
import { LegalDisclaimer, PqPauseBanner } from 'shared/components';
import { trackMatomoPageEvent } from 'utils';
import { Footer } from './footer';
import { DummyHeader, Header, SemiDummyHeader } from './header';
import { Navigation } from './navigation';
import {
  Content,
  Heading,
  LayoutStyle,
  LayoutSubTitleStyle,
  LayoutTitleStyle,
  Main,
} from './styles';

type Props = {
  title?: ReactNode;
  subtitle?: ReactNode;
  dummy?: boolean | 'semi';
  pageName?: string;
  fullwidth?: boolean;
  mainPrefix?: ReactNode;
  alertsPrefix?: ReactNode;
  hideAlerts?: boolean;
  hidePqPauseBanner?: boolean;
};

export const Layout: FC<PropsWithChildren<Props>> = ({
  children,
  dummy,
  fullwidth,
  title,
  subtitle,
  pageName,
  mainPrefix,
  alertsPrefix,
  hideAlerts,
  hidePqPauseBanner,
}) => {
  const titlesCount = [title, subtitle].filter(Boolean).length;

  useEffect(() => {
    trackMatomoPageEvent(pageName);
  }, [pageName]);

  return (
    <LayoutStyle>
      {dummy === 'semi' ? (
        <SemiDummyHeader />
      ) : dummy ? (
        <DummyHeader />
      ) : (
        <>
          <Navigation desktopHidden={fullwidth} />
          <Header />
          {!fullwidth && !hideAlerts && (
            <AlertContainer prefix={alertsPrefix} />
          )}
        </>
      )}

      <Main>
        {!dummy && !hidePqPauseBanner && <PqPauseBanner />}
        {mainPrefix}
        <Heading $titlesCount={titlesCount}>
          {title && (
            <LayoutTitleStyle data-testid="pageTitle">{title}</LayoutTitleStyle>
          )}
          {subtitle && (
            <LayoutSubTitleStyle data-testid="pageSubtitle">
              {subtitle}
            </LayoutSubTitleStyle>
          )}
        </Heading>
        <Content>{children}</Content>
        {!dummy && <LegalDisclaimer />}
      </Main>
      <Footer />
    </LayoutStyle>
  );
};
