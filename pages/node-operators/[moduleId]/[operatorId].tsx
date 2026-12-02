import { PATH } from 'consts/urls';
import { NodeOperatorPage } from 'features/node-operators';
import { useRouter } from 'next/router';
import { FC } from 'react';
import { Navigate } from 'shared/navigate';

const ID = /^\d+$/;

const isId = (value: unknown): value is string =>
  typeof value === 'string' && ID.test(value);

// Protocol-level page: no operator or wallet gate. Malformed ids go back to the list
const Page: FC = () => {
  const { isReady, query } = useRouter();
  if (!isReady) return null;

  const { moduleId, operatorId } = query;

  return isId(moduleId) && isId(operatorId) ? (
    <NodeOperatorPage
      key={`${moduleId}-${operatorId}`}
      moduleId={moduleId}
      operatorId={operatorId}
    />
  ) : (
    <Navigate path={PATH.NODE_OPERATORS} replace />
  );
};

export default Page;
