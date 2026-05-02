import { InvariantViolation } from '../shared/DomainError.js';
import { type Slug } from '../shared/Slug.js';
import { type CategoryId } from './CategoryId.js';
import { type TaxonomyName } from './TaxonomyName.js';

export interface CategorySnapshot {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateInput {
  id: CategoryId;
  name: TaxonomyName;
  slug: Slug;
  now?: Date;
}

interface RehydrateInput {
  id: CategoryId;
  name: TaxonomyName;
  slug: Slug;
  createdAt: Date;
  updatedAt: Date;
}

export class Category {
  readonly id: CategoryId;
  readonly createdAt: Date;

  #name: TaxonomyName;
  #slug: Slug;
  #updatedAt: Date;

  private constructor(props: RehydrateInput) {
    this.id = props.id;
    this.createdAt = props.createdAt;
    this.#name = props.name;
    this.#slug = props.slug;
    this.#updatedAt = props.updatedAt;
  }

  static create(input: CreateInput): Category {
    const now = input.now ?? new Date();
    return new Category({
      id: input.id,
      name: input.name,
      slug: input.slug,
      createdAt: now,
      updatedAt: now,
    });
  }

  static rehydrate(input: RehydrateInput): Category {
    if (input.updatedAt < input.createdAt) {
      throw new InvariantViolation('updatedAt must not be earlier than createdAt');
    }
    return new Category(input);
  }

  get name(): TaxonomyName { return this.#name; }
  get slug(): Slug { return this.#slug; }
  get updatedAt(): Date { return this.#updatedAt; }

  rename(name: TaxonomyName, now: Date = new Date()): void {
    this.#name = name;
    this.#updatedAt = now;
  }

  changeSlug(slug: Slug, now: Date = new Date()): void {
    this.#slug = slug;
    this.#updatedAt = now;
  }

  toSnapshot(): CategorySnapshot {
    return {
      id: this.id.value,
      name: this.#name.value,
      slug: this.#slug.value,
      createdAt: this.createdAt,
      updatedAt: this.#updatedAt,
    };
  }
}
