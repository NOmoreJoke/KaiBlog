import { type Slug } from '../shared/Slug.js';
import { type Tag } from './Tag.js';
import { type TagId } from './TagId.js';

export interface TagRepository {
  findById(id: TagId): Promise<Tag | null>;
  findBySlug(slug: Slug): Promise<Tag | null>;
  findManyByIds(ids: readonly TagId[]): Promise<readonly Tag[]>;
  listAll(): Promise<readonly Tag[]>;
  save(tag: Tag): Promise<void>;
  delete(id: TagId): Promise<void>;
}
