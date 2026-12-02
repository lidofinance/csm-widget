import { ModuleOverview } from 'features/module-overview';
import { MockModuleOverviewProvider } from 'mock/module-overview/mock-providers';
import {
  parseModule,
  parseModuleOverviewVariant,
} from 'mock/module-overview/variants';
import { useRouter } from 'next/router';
import { FC } from 'react';
import { Layout } from 'shared/layout';
import { getTestProps } from 'utilsApi';

// ?module=csm | csm-0x02 | curated-v1 | curated-v2 | sdvt
// &variant=default | loading | empty | over-limit | no-history
const ModuleOverviewTestPage: FC = () => {
  const router = useRouter();
  if (!router.isReady) return null;

  const moduleKey = parseModule(router.query.module);
  const variant = parseModuleOverviewVariant(router.query.variant);

  return (
    <Layout dummy wide title="Module overview stand">
      <MockModuleOverviewProvider
        key={`${moduleKey}-${variant}`}
        module={moduleKey}
        variant={variant}
      >
        <ModuleOverview module={moduleKey} />
      </MockModuleOverviewProvider>
    </Layout>
  );
};

export default ModuleOverviewTestPage;

export const getStaticProps = getTestProps;
