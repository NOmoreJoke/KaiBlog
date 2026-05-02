import { InvariantViolation } from '../shared/DomainError.js';
import { type Slug } from '../shared/Slug.js';
import { type TagId } from './TagId.js';
import { type TaxonomyName } from './TaxonomyName.js';

export interface TagSnapshot {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateInput {
  id: TagId;
  name: TaxonomyName;
  slug: Slug;
  now?: Date;
}

interface RehydrateInput {
  id: TagId;
  name: TaxonomyName;
  slug: Slug;
  createdAt: Date;
  updatedAt: Date;
}

export class Tag {
  readonly id: TagId;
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

  static create(input: CreateInput): Tag {
    const now = input.now ?? new Date();
    return new Tag({
      id: input.id,
      name: input.name,
      slug: input.slug,
      createdAt: now,
      updatedAt: now,
    });
  }

  static rehydrate(input: RehydrateInput): Tag {
    if (input.updatedAt < input.createdAt) {
      throw new InvariantViolation('updatedAt must not be earlier than createdAt');
    }
    return new Tag(input);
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

  toSnapshot(): TagSnapshot {
    return {
      id: this.id.value,
      name: this.#name.value,
      slug: this.#slug.value,
      createdAt: this.createdAt,
      updatedAt: this.#updatedAt,
    };
  }
}
