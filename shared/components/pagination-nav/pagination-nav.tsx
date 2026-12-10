import { Pagination, type PaginationProps } from '@lidofinance/lido-app-ui';
import { FC } from 'react';

type PaginationNavProps = PaginationProps & {
  /** Names the landmark, e.g. "Operators pages"; a page can have several */
  label: string;
};

/**
 * lido-app-ui `Pagination` inside a labelled `<nav>`. The library renders a
 * plain `<div>` (2.2.0); once it renders a landmark itself, this wrapper can
 * pass through and the call sites stay as they are.
 */
export const PaginationNav: FC<PaginationNavProps> = ({ label, ...props }) => (
  <nav aria-label={label}>
    <Pagination {...props} />
  </nav>
);
