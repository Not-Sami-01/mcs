import { describe, expect, it } from 'vitest';

import { duplicateSeoProblems } from './seo-unique';

const others = [
  { title: 'Pest Control in Lahore', description: 'Lahore pest control.' },
  { title: 'Termite Control', description: 'Termite treatment in Lahore.' },
];

describe('duplicateSeoProblems', () => {
  it('accepts a unique title and description', () => {
    expect(
      duplicateSeoProblems(
        { title: 'Cockroach Control', description: 'Cockroach treatment.' },
        others,
      ),
    ).toEqual([]);
  });

  it('matches titles case-insensitively and ignores extra whitespace', () => {
    expect(duplicateSeoProblems({ title: '  pest control   in lahore ' }, others)).toEqual([
      {
        field: 'seo.metaTitle',
        message: 'Another published page already uses this meta title. Make it unique.',
      },
    ]);
  });

  it('reports a repeated description separately', () => {
    expect(
      duplicateSeoProblems(
        { title: 'New page', description: 'Termite treatment in Lahore.' },
        others,
      ),
    ).toEqual([
      {
        field: 'seo.metaDescription',
        message: 'Another published page already uses this meta description. Make it unique.',
      },
    ]);
  });

  it('does not compare an empty description', () => {
    expect(duplicateSeoProblems({ title: 'New page', description: '' }, others)).toEqual([]);
  });
});
