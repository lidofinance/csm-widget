export const getPageCount = (total: number, pageSize: number) =>
  Math.max(1, Math.ceil(total / Math.max(1, pageSize)));

/** 1-based page, clamped to the available range */
export const paginate = <T>(rows: T[], page: number, pageSize: number) => {
  const size = Math.max(1, pageSize);
  const current = Math.min(Math.max(1, page), getPageCount(rows.length, size));
  return rows.slice((current - 1) * size, current * size);
};
