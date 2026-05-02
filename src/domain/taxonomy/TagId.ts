import { Id } from '../shared/Id.js';

export class TagId extends Id<'TagId'> {
  private constructor(value: string) {
    super(value, 'TagId');
  }

  static of(value: string): TagId {
    return new TagId(value);
  }
}
