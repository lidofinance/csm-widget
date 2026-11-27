import { FC, PropsWithChildren, useCallback, useMemo, useState } from 'react';
import { TableContext } from './context';
import { Sort, SortFunctions } from './types';
import { applySortCriteria, cropPage } from './utils';

const EMPTY: never[] = [];

type Props<T = any> = {
  data: T[] | undefined;
  sort?: SortFunctions<T>;
  defaultSort?: Sort<T>;
};

export const TableProvider: FC<PropsWithChildren<Props>> = ({
  children,
  data: rawData = EMPTY,
  sort: sortFunctions,
  defaultSort,
}) => {
  const [page, setPage] = useState(0);
  const [pageSize, _setPageSize] = useState(10);
  const [sort, setSort] = useState<Sort | undefined>(defaultSort);

  const setPageSize = useCallback((size: number) => {
    setPage(0);
    _setPageSize(size);
  }, []);

  const [data, pages] = useMemo(() => {
    const sortedData = Array.from(rawData);
    if (sort) {
      sortedData.sort(applySortCriteria(sort, sortFunctions));
    }
    return cropPage(sortedData, page, pageSize);
  }, [rawData, sort, page, pageSize, sortFunctions]);

  const value = useMemo(
    () => ({
      rawData,
      sortFunctions,
      data,
      pageSize,
      pages,
      page,
      sort,
      setPage,
      setPageSize,
      setSort,
    }),
    [rawData, sortFunctions, data, pageSize, pages, page, sort, setPageSize],
  );

  return (
    <TableContext.Provider value={value}>{children}</TableContext.Provider>
  );
};
