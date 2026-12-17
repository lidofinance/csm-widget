import { DataList, Stack } from '@lidofinance/lido-app-ui';
import { FC, PropsWithChildren, ReactNode } from 'react';

export type SubmitAsideProps = PropsWithChildren<{
  confirm?: ReactNode;
  rows?: ReactNode;
  rowsTestId?: string;
}>;

export const SubmitAside: FC<SubmitAsideProps> = ({
  confirm,
  rows,
  rowsTestId,
  children,
}) => (
  <Stack gap={24}>
    {confirm}
    {rows && (
      <DataList divided dataTestId={{ root: rowsTestId }}>
        {rows}
      </DataList>
    )}
    <Stack gap={12}>{children}</Stack>
  </Stack>
);
