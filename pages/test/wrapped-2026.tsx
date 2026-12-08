import { WrappedShareView, WrappedStory } from 'features/wrapped-2026';
import { Wrapped2026BannerCard } from 'features/wrapped-2026/banner/wrapped-2026-banner';
import { CardExport } from 'features/wrapped-2026/card/card-export';
import { OgImage } from 'features/wrapped-2026/card/og-image';
import { CollectibleCard } from 'features/wrapped-2026/card/collectible-card';
import { renderCardImage } from 'features/wrapped-2026/card/render-card-image';
import type { OperatorStats } from 'features/wrapped-2026/data/types';
import { useWrappedStats } from 'features/wrapped-2026/data/use-wrapped-stats';
import { buildChapters, ChapterId } from 'features/wrapped-2026/logic/chapters';
import { parseModuleSlug } from 'features/wrapped-2026/logic/share';
import { ScaledStoryFrame } from 'features/wrapped-2026/story/scaled-story-frame';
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

const OgByOperator: FC<{
  module?: string;
  id?: string;
  variant: 'stats' | 'tagline';
}> = ({ module, id, variant }) => {
  const wrappedModule = parseModuleSlug(module);
  const { data, isPending, isError } = useWrappedStats(
    wrappedModule ?? undefined,
    id,
  );
  const isLoading = !!wrappedModule && id !== undefined && isPending;

  if (isLoading) return null;
  if (isError || !data?.operator) return <div data-testid="wrappedOgMissing" />;
  return <OgImage operator={data.operator} variant={variant} />;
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
  const autoplay = getFirstParam(query.autoplay) !== '0';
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
        autoplay={autoplay}
      />
    ),
    card: operator && (
      <ScaledStoryFrame>
        <Stack center justify="center">
          <CollectibleCard operator={operator} />
        </Stack>
      </ScaledStoryFrame>
    ),
    'card-png': operator && <CardPngPreview operator={operator} />,
    banner: !fullLayout && <Wrapped2026BannerCard />,
  };

  if (view === 'og') {
    const ogVariant =
      getFirstParam(query.variant) === 'tagline' ? 'tagline' : 'stats';
    const ogModule = getFirstParam(query.module);
    const ogId = getFirstParam(query.id);
    if (ogModule !== undefined || ogId !== undefined)
      return <OgByOperator module={ogModule} id={ogId} variant={ogVariant} />;
    if (operator) return <OgImage operator={operator} variant={ogVariant} />;
  }

  if (view === 'share' && operator)
    return (
      <WrappedShareView
        module={scenario.module}
        id={scenario.id}
        operator={operator}
        hasOwnStory={getFirstParam(query.own) === '1'}
      />
    );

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
            <LocalLink
              key={key}
              query={{
                scenario: key,
                view,
                ...(autoplay ? {} : { autoplay: '0' }),
              }}
            >
              {title}
            </LocalLink>
          ))}
          <LocalLink query={{ autoplay: autoplay ? '0' : '1' }}>
            {autoplay ? 'Autoplay off' : 'Autoplay on'}
          </LocalLink>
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
