import type { StaticImageData } from 'next/image';
import { FC } from 'react';
import { StoryTitle } from '../story/styles';
import { type ArtEffect, ChapterLayout } from './chapter-layout';
import { Metric } from './metric';

type CountChapterProps = {
  art: StaticImageData;
  artEffect: ArtEffect;
  title: string;
  value: string;
  label: string;
};

export const CountChapter: FC<CountChapterProps> = ({
  art,
  artEffect,
  title,
  value,
  label,
}) => (
  <ChapterLayout art={art} artEffect={artEffect}>
    <StoryTitle>{title}</StoryTitle>
    <Metric size={140} value={value} label={label} />
  </ChapterLayout>
);
