# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- S0 scaffold: DDD three-layer repo layout, CLAUDE.md collaboration contract,
  Conventional Commits setup, CI skeleton, PR template, `.editorconfig`,
  `.gitignore`, and placeholder READMEs for each layer.
- S1: shared kernel (`Id`, `DomainError`) and `content` domain — `Content`
  aggregate root with `Slug`, `ContentType`, `ContentStatus`, `MediaRef` value
  objects and `ContentRepository` port. Vitest specs cover invariants and
  lifecycle transitions.
- S1 follow-up: `MediaRef` invariant specs (provider whitelist, http(s)-only
  URL guards, non-negative integer `durationSec`).
- S2: `taxonomy` domain — `Category` and `Tag` aggregates with `TaxonomyName`
  value object, slug-based lookups, and `CategoryRepository` /
  `TagRepository` ports. Vitest specs cover naming invariants, lifecycle
  stamps, and rehydrate guards.

### Changed
- `tsconfig.json` no longer excludes test files so ESLint and `tsc --noEmit`
  cover them; production build still strips them via `tsconfig.build.json`.
- Hoist `Slug` from `domain/content` to `domain/shared` so the Taxonomy
  aggregate can reuse it without a forbidden cross-aggregate import.
- Correct `supabase/migrations/README.md` roadmap: the first SQL migration
  lands in S3 alongside Supabase repositories, not in S2.

[Unreleased]: https://github.com/NOmoreJoke/KaiBlog/commits/main
