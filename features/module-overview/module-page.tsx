import { PATH } from 'consts/urls';
import type { OverviewModuleKey } from 'features/protocol-overview/types';
import { FC } from 'react';
import { Layout } from 'shared/layout';
import { MODULE_PAGES } from './consts';
import { ModuleOverview } from './module-overview';

export const ModulePage: FC<{ module: OverviewModuleKey }> = ({ module }) => {
  const { title } = MODULE_PAGES[module];

  return (
    <Layout
      wide
      title={title}
      pageName={`ModuleOverview:${module}`}
      breadcrumbs={[
        { label: 'Overview', href: PATH.OVERVIEW },
        { label: title },
      ]}
    >
      <ModuleOverview module={module} />
    </Layout>
  );
};
