import {
  Description,
  H2,
  IconButton,
  IconLink,
  Stack,
  useCopy,
  VisuallyHidden,
} from '@lidofinance/lido-app-ui';
import { FC, PropsWithChildren, ReactNode, useCallback } from 'react';
import styles from '../overview.module.css';

type OverviewSectionProps = {
  id: string;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
};

const getSectionUrl = (id: string) =>
  `${window.location.origin}${window.location.pathname}#${id}`;

const CopySectionLink: FC<{ id: string; title: string }> = ({ id, title }) => {
  const { copy, copied } = useCopy(getSectionUrl(id));
  const handleClick = useCallback(() => void copy(), [copy]);

  return (
    <>
      <IconButton
        className={styles.copyLink}
        variant="ghost"
        icon={<IconLink />}
        aria-label={`Copy link to ${title}`}
        onClick={handleClick}
      />
      <VisuallyHidden aria-live="polite">
        {copied ? 'Link copied' : ''}
      </VisuallyHidden>
    </>
  );
};

export const OverviewSection: FC<PropsWithChildren<OverviewSectionProps>> = ({
  id,
  title,
  description,
  action,
  children,
}) => (
  <Stack
    as="section"
    id={id}
    aria-labelledby={`${id}-title`}
    className={styles.section}
    direction="column"
    gap={16}
    align="stretch"
  >
    <Stack direction="column" gap={8} align="stretch">
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <H2 id={`${id}-title`}>{title}</H2>
          <CopySectionLink id={id} title={title} />
        </div>
        {action}
      </div>
      {description && <Description>{description}</Description>}
    </Stack>
    {children}
  </Stack>
);
