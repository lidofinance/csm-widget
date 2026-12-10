import { renderToStaticMarkup } from 'react-dom/server';
import { ValueWithLoader } from './value-with-loader';

const render = (node: React.ReactElement) => renderToStaticMarkup(node);

describe('ValueWithLoader', () => {
  it('shows a skeleton while loading, not the value', () => {
    const html = render(<ValueWithLoader isLoading>42</ValueWithLoader>);
    expect(html).not.toContain('42');
    expect(html).toContain('aria-hidden');
  });

  it('shows the value once loaded, including zero', () => {
    expect(
      render(<ValueWithLoader isLoading={false}>{0}</ValueWithLoader>),
    ).toBe('0');
  });

  it('says "Data unavailable" when there is nothing to show', () => {
    const html = render(
      <ValueWithLoader isLoading={false}>{undefined}</ValueWithLoader>,
    );
    expect(html).toContain('Data unavailable');
  });

  it('takes a custom empty state', () => {
    const html = render(
      <ValueWithLoader isLoading={false} empty="none">
        {null}
      </ValueWithLoader>,
    );
    expect(html).toBe('none');
  });
});
