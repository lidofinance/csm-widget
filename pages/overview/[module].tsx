import { PATH } from 'consts/urls';
import { ModulePage } from 'features/module-overview';
import { isOverviewModuleKey } from 'features/protocol-overview/api/normalize-overview';
import { useRouter } from 'next/router';
import { FC } from 'react';
import { Navigate } from 'shared/navigate';

// Protocol-level page: no operator or wallet gate. Unknown modules go back to the overview
const Page: FC = () => {
  const { isReady, query } = useRouter();
  if (!isReady) return null;

  return isOverviewModuleKey(query.module) ? (
    <ModulePage key={query.module} module={query.module} />
  ) : (
    <Navigate path={PATH.OVERVIEW} replace />
  );
};

export default Page;
