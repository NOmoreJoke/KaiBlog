import { type Slug } from '../shared/Slug.js';
import { type Category } from './Category.js';
import { type CategoryId } from './CategoryId.js';

export interface CategoryRepository {
  findById(id: CategoryId): Promise<Category | null>;
  findBySlug(slug: Slug): Promise<Category | null>;
  listAll(): Promise<readonly Category[]>;
  save(category: Category): Promise<void>;
  delete(id: CategoryId): Promise<void>;
}
