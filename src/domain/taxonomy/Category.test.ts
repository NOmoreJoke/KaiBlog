import { describe, expect, it } from 'vitest';
import { InvariantViolation } from '../shared/DomainError.js';
import { Slug } from '../shared/Slug.js';
import { Category } from './Category.js';
import { CategoryId } from './CategoryId.js';
import { TaxonomyName } from './TaxonomyName.js';

const ID = CategoryId.of('22222222-2222-4222-8222-222222222222');
const NAME = TaxonomyName.of('AI 专栏');
const NEW_NAME = TaxonomyName.of('个人成长');
const SLUG = Slug.of('ai-column');
const NEW_SLUG = Slug.of('personal-growth');
const NOW = new Date('2026-05-02T00:00:00Z');
const LATER = new Date('2026-05-03T00:00:00Z');

describe('Category.create', () => {
  it('stamps createdAt and updatedAt to the same instant', () => {
    const c = Category.create({ id: ID, name: NAME, slug: SLUG, now: NOW });
    expect(c.createdAt).toEqual(NOW);
    expect(c.updatedAt).toEqual(NOW);
    expect(c.name.value).toBe('AI 专栏');
    expect(c.slug.value).toBe('ai-column');
  });

  it('exposes a stable snapshot for persistence', () => {
    const c = Category.create({ id: ID, name: NAME, slug: SLUG, now: NOW });
    expect(c.toSnapshot()).toEqual({
      id: ID.value,
      name: 'AI 专栏',
      slug: 'ai-column',
      createdAt: NOW,
      updatedAt: NOW,
    });
  });
});

describe('Category mutations', () => {
  it('rename updates name and bumps updatedAt', () => {
    const c = Category.create({ id: ID, name: NAME, slug: SLUG, now: NOW });
    c.rename(NEW_NAME, LATER);
    expect(c.name.equals(NEW_NAME)).toBe(true);
    expect(c.updatedAt).toEqual(LATER);
  });

  it('changeSlug updates slug and bumps updatedAt', () => {
    const c = Category.create({ id: ID, name: NAME, slug: SLUG, now: NOW });
    c.changeSlug(NEW_SLUG, LATER);
    expect(c.slug.equals(NEW_SLUG)).toBe(true);
    expect(c.updatedAt).toEqual(LATER);
  });
});

describe('Category.rehydrate', () => {
  it('rejects updatedAt earlier than createdAt', () => {
    expect(() =>
      Category.rehydrate({
        id: ID,
        name: NAME,
        slug: SLUG,
        createdAt: LATER,
        updatedAt: NOW,
      }),
    ).toThrow(InvariantViolation);
  });
});
