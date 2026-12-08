import {
  FormLayout,
  type FormLayoutProps,
  Stack,
} from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import {
  FORM_SKELETON_PROPS,
  FormAsideSkeletonContent,
  FormMainSkeletonContent,
} from 'shared/form-page/form-ready';
import { DeleteModeCards } from './delete-mode-cards';

export type DeleteKeysLayoutProps = FormLayoutProps & {
  focusCards?: boolean;
};

export const DeleteKeysLayout: FC<DeleteKeysLayoutProps> = ({
  aside,
  focusCards,
  children,
  ...rest
}) => (
  <FormLayout aside={aside} {...rest}>
    <Stack direction="column" gap={32}>
      <DeleteModeCards focusOnMount={focusCards} />
      {children}
    </Stack>
  </FormLayout>
);

export const DeleteKeysFormSkeleton: FC = () => (
  <DeleteKeysLayout
    {...FORM_SKELETON_PROPS}
    aside={<FormAsideSkeletonContent />}
  >
    <FormMainSkeletonContent />
  </DeleteKeysLayout>
);
