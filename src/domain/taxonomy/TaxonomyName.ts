import { InvariantViolation } from '../shared/DomainError.js';

const MIN_LENGTH = 1;
const MAX_LENGTH = 30;
const CONTROL_CHAR_PATTERN = new RegExp('[\\u0000-\\u001F\\u007F]');

export class TaxonomyName {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static of(raw: string): TaxonomyName {
    if (typeof raw !== 'string') {
      throw new InvariantViolation('taxonomy name must be a string');
    }
    const trimmed = raw.trim();
    if (trimmed.length < MIN_LENGTH || trimmed.length > MAX_LENGTH) {
      throw new InvariantViolation(
        `taxonomy name length must be between ${MIN_LENGTH} and ${MAX_LENGTH}`,
      );
    }
    if (CONTROL_CHAR_PATTERN.test(trimmed)) {
      throw new InvariantViolation('taxonomy name must not contain control characters');
    }
    return new TaxonomyName(trimmed);
  }

  equals(other: TaxonomyName): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
