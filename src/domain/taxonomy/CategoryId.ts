import { Id } from '../shared/Id.js';

export class CategoryId extends Id<'CategoryId'> {
  private constructor(value: string) {
    super(value, 'CategoryId');
  }

  static of(value: string): CategoryId {
    return new CategoryId(value);
  }
}
