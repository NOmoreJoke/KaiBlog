import { describe, expect, it } from 'vitest';
import { InvariantViolation } from '../shared/DomainError.js';
import { Slug } from '../shared/Slug.js';
import { Tag } from './Tag.js';
import { TagId } from './TagId.js';
import { TaxonomyName } from './TaxonomyName.js';

const ID = TagId.of('33333333-3333-4333-8333-333333333333');
const NAME = TaxonomyName.of('typescript');
const RENAMED = TaxonomyName.of('TypeScript');
const SLUG = Slug.of('typescript');
const NEW_SLUG = Slug.of('lang-ts');
const NOW = new Date('2026-05-02T00:00:00Z');
const LATER = new Date('2026-05-03T00:00:00Z');

describe('Tag.create', () => {
  it('initialises with timestamps and a snapshot view', () => {
    const t = Tag.create({ id: ID, name: NAME, slug: SLUG, now: NOW });
    expect(t.createdAt).toEqual(NOW);
    expect(t.updatedAt).toEqual(NOW);
    expect(t.toSnapshot()).toEqual({
      id: ID.value,
      name: 'typescript',
      slug: 'typescript',
      createdAt: NOW,
      updatedAt: NOW,
    });
  });
});

describe('Tag mutations', () => {
  it('rename updates name and bumps updatedAt', () => {
    const t = Tag.create({ id: ID, name: NAME, slug: SLUG, now: NOW });
    t.rename(RENAMED, LATER);
    expect(t.name.equals(RENAMED)).toBe(true);
    expect(t.updatedAt).toEqual(LATER);
  });

  it('changeSlug updates slug and bumps updatedAt', () => {
    const t = Tag.create({ id: ID, name: NAME, slug: SLUG, now: NOW });
    t.changeSlug(NEW_SLUG, LATER);
    expect(t.slug.equals(NEW_SLUG)).toBe(true);
    expect(t.updatedAt).toEqual(LATER);
  });
});

describe('Tag.rehydrate', () => {
  it('rejects updatedAt earlier than createdAt', () => {
    expect(() =>
      Tag.rehydrate({
        id: ID,
        name: NAME,
        slug: SLUG,
        createdAt: LATER,
        updatedAt: NOW,
      }),
    ).toThrow(InvariantViolation);
  });
});
