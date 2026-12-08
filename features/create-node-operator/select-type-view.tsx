import { Card, H2, Stack } from '@lidofinance/lido-app-ui';
import { FC } from 'react';
import { CuratedModuleBanner } from './curated-module-banner';
import { TypeCard } from './operator-type-cards/type-card';
import { TypesDocsNote } from './operator-type-cards/types-docs-note';
import { useVisibleTypes } from './operator-type-cards/use-visible-types';
import s from './select-type-view.module.css';

export const SelectTypeView: FC = () => {
  const types = useVisibleTypes();

  return (
    <>
      <Stack gap={8}>
        <H2 as="h1">Choose operator type</H2>
        <TypesDocsNote />
      </Stack>
      <Card align="stretch">
        <div className={s.types}>
          <div className={s.grid} data-count={types.length}>
            {types.map((type) => (
              <div key={type.key} className={s.cell}>
                <TypeCard type={type} />
              </div>
            ))}
          </div>
        </div>
      </Card>
      <CuratedModuleBanner />
    </>
  );
};
