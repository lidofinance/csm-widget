import { PATH } from 'consts/urls';
import { GroupPage } from 'features/group';
import { useModule, useOperatorGroupId } from 'modules/web3';
import { useNodeOperatorId } from 'modules/web3/operator-provider/node-operator-provider';
import { LoadingPage, Navigate, PageGate } from 'shared/navigate';

const Page = () => {
  const { module } = useModule();
  const nodeOperatorId = useNodeOperatorId();
  const { data: groupId, isPending } = useOperatorGroupId({
    nodeOperatorId,
    module,
  });

  return (
    <PageGate path={PATH.GROUP}>
      {isPending ? (
        <LoadingPage />
      ) : groupId && nodeOperatorId !== undefined ? (
        <GroupPage nodeOperatorId={nodeOperatorId} />
      ) : (
        <Navigate path={PATH.MY_OPERATORS} />
      )}
    </PageGate>
  );
};

export default Page;
