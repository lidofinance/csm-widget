import { MODULE_NAME } from '@lidofinance/lido-csm-sdk';
import { renderToStaticMarkup } from 'react-dom/server';
import { NodeOperatorContext, useNodeOperator } from './node-operator-provider';
import { ModuleNodeOperator } from './types';
import {
  useShowOwnerLinks,
  ViewedOperatorProvider,
} from './viewed-operator-provider';

const operator = (nodeOperatorId: bigint, module = MODULE_NAME.CSM) =>
  ({ nodeOperatorId, module }) as ModuleNodeOperator;

const Probe = () => {
  const { nodeOperator, activeModule } = useNodeOperator();
  const links = useShowOwnerLinks();
  return <>{`${nodeOperator?.nodeOperatorId}:${activeModule}:${links}`}</>;
};

const render = (active: ModuleNodeOperator | undefined) =>
  renderToStaticMarkup(
    <NodeOperatorContext.Provider value={{ nodeOperator: active } as never}>
      <ViewedOperatorProvider operator={operator(7n)}>
        <Probe />
      </ViewedOperatorProvider>
    </NodeOperatorContext.Provider>,
  );

describe('ViewedOperatorProvider', () => {
  it('scopes the subtree to the viewed operator', () => {
    expect(render(operator(1n, MODULE_NAME.CM))).toBe(
      `7:${MODULE_NAME.CSM}:false`,
    );
    expect(render(undefined)).toBe(`7:${MODULE_NAME.CSM}:false`);
  });

  it('keeps the owner links for the active operator only', () => {
    expect(render(operator(7n))).toBe(`7:${MODULE_NAME.CSM}:true`);
    expect(render(operator(7n, MODULE_NAME.CM))).toBe(
      `7:${MODULE_NAME.CSM}:false`,
    );
  });
});
