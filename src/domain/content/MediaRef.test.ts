import { describe, expect, it } from 'vitest';
import { InvariantViolation } from '../shared/DomainError.js';
import { MediaRef } from './MediaRef.js';

const VALID_URL = 'https://www.xiaoyuzhoufm.com/episode/abc';

describe('MediaRef.of', () => {
  it('builds with provider, url, and optional metadata', () => {
    const ref = MediaRef.of({
      provider: 'youtube',
      externalUrl: 'https://youtu.be/dQw4w9WgXcQ',
      coverUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
      durationSec: 213,
      showName: 'YT Channel',
      episodeTitle: 'Some video',
    });
    expect(ref.provider).toBe('youtube');
    expect(ref.durationSec).toBe(213);
  });

  it('rejects unsupported providers', () => {
    expect(() =>
      MediaRef.of({
        provider: 'soundcloud' as never,
        externalUrl: VALID_URL,
      }),
    ).toThrow(InvariantViolation);
  });

  it.each(['', 'not-a-url', 'ftp://example.com/x', 'javascript:alert(1)'])(
    'rejects non-http(s) externalUrl: %s',
    (url) => {
      expect(() =>
        MediaRef.of({ provider: 'xiaoyuzhou', externalUrl: url }),
      ).toThrow(InvariantViolation);
    },
  );

  it('rejects coverUrl that is not http(s)', () => {
    expect(() =>
      MediaRef.of({
        provider: 'bilibili',
        externalUrl: VALID_URL,
        coverUrl: 'data:image/png;base64,xxx',
      }),
    ).toThrow(InvariantViolation);
  });

  it.each([-1, 1.5, Number.NaN])(
    'rejects non-integer or negative durationSec: %s',
    (duration) => {
      expect(() =>
        MediaRef.of({
          provider: 'apple_podcast',
          externalUrl: VALID_URL,
          durationSec: duration,
        }),
      ).toThrow(InvariantViolation);
    },
  );

  it('accepts durationSec=0 as a degenerate but valid value', () => {
    const ref = MediaRef.of({
      provider: 'apple_podcast',
      externalUrl: VALID_URL,
      durationSec: 0,
    });
    expect(ref.durationSec).toBe(0);
  });
});
