import { WrappedStory } from 'features/wrapped-2026';
import { Wrapped2026BannerCard } from 'features/wrapped-2026/banner/wrapped-2026-banner';
import { CardExport } from 'features/wrapped-2026/card/card-export';
import { CollectibleCard } from 'features/wrapped-2026/card/collectible-card';
import { renderCardImage } from 'features/wrapped-2026/card/render-card-image';
import type { OperatorStats } from 'features/wrapped-2026/data/types';
import { buildChapters, ChapterId } from 'features/wrapped-2026/logic/chapters';
import { StoryFrame } from 'features/wrapped-2026/story/styles';
import { findScenario, WRAPPED_SCENARIOS } from 'mock/wrapped-2026/scenarios';
import { useRouter } from 'next/router';
import { FC, ReactNode, useEffect, useRef, useState } from 'react';
import { useAlertActions } from 'shared/alerts';
import { Alert } from 'shared/alerts/components/alert';
import { Stack } from 'shared/components';
import { Layout } from 'shared/layout';
import { LocalLink } from 'shared/navigate';
import { getFirstParam } from 'utils';
import { getTestProps } from 'utilsApi';

const CardPngPreview: FC<{ operator: OperatorStats }> = ({ operator }) => {
  const exportRef = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    let url: string | undefined;
    let cancelled = false;
    if (exportRef.current)
      void renderCardImage(exportRef.current).then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setSrc(url);
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [operator]);

  return (
    <Stack gap="lg">
      <CollectibleCard operator={operator} />
      {src && (
        <img src={src} width={380} height={475} alt="" data-testid="cardPng" />
      )}
      <CardExport operator={operator} exportRef={exportRef} />
    </Stack>
  );
};

const TestAlert: FC = () => (
  <Alert title="Test alert">
    <p>Checks that the Wrapped banner stacks above active alerts</p>
  </Alert>
);

const useTestAlert = (enabled: boolean) => {
  const { showAlert, closeAlert } = useAlertActions();
  useEffect(() => {
    if (!enabled) return;
    showAlert(TestAlert);
    return () => closeAlert(TestAlert);
  }, [enabled, showAlert, closeAlert]);
};

const WrappedTestPage: FC = () => {
  const { query } = useRouter();
  const scenario = findScenario(getFirstParam(query.scenario));
  const chapterParam = getFirstParam(query.chapter);
  const named = buildChapters(scenario.data).indexOf(chapterParam as ChapterId);
  const chapter = named >= 0 ? named : Number(chapterParam ?? 0) || 0;
  const state = getFirstParam(query.state);
  const view = getFirstParam(query.view) ?? 'story';
  const fullLayout = getFirstParam(query.layout) === 'full';
  const { operator } = scenario.data;
  const isBanner = view === 'banner';
  useTestAlert(fullLayout && getFirstParam(query.alert) === '1');

  const views: Record<string, ReactNode> = {
    story: (
      <WrappedStory
        key={`${scenario.key}-${chapter}-${state}`}
        module={scenario.module}
        id={scenario.id}
        data={state ? undefined : scenario.data}
        isLoading={state === 'loading'}
        onRetry={() => undefined}
        initialIndex={chapter}
      />
    ),
    card: operator && (
      <StoryFrame>
        <Stack center justify="center">
          <CollectibleCard operator={operator} />
        </Stack>
      </StoryFrame>
    ),
    'card-png': operator && <CardPngPreview operator={operator} />,
    banner: !fullLayout && <Wrapped2026BannerCard />,
  };

  return (
    <Layout
      dummy={!fullLayout}
      title={
        isBanner && fullLayout
          ? 'Community Staking Module'
          : 'Wrapped 2026 stand'
      }
      alertsPrefix={
        isBanner && fullLayout ? <Wrapped2026BannerCard /> : undefined
      }
      hideAlerts={!isBanner}
    >
      <Stack direction="column" gap="md">
        <Stack wrap gap="sm">
          {WRAPPED_SCENARIOS.map(({ key, title }) => (
            <LocalLink key={key} query={{ scenario: key, view }}>
              {title}
            </LocalLink>
          ))}
          <LocalLink query={{ state: 'loading' }}>Loading</LocalLink>
          <LocalLink query={{ state: 'error' }}>Error</LocalLink>
        </Stack>
        {views[view] ?? views.story}
      </Stack>
    </Layout>
  );
};

export default WrappedTestPage;

export const getStaticProps = getTestProps;
