# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Added `parseRut` to validate and normalize a RUT and return a specific reason for invalid input.
- Added `formatRut` to validate and format a RUT in an explicitly selected dotted or plain style.

### Changed

- **Breaking change** in `validateRut`, `validateRutFormat`, `validateRutIdFormat`, and `getCheckDigit`. The original input is now limited to 64 characters, and the identifier can contain up to 9 significant digits after removing grouping separators and leading zeros. If either limit is exceeded, the validators return `false` and `getCheckDigit` throws an `Error`.
- Complete RUTs and identifiers now accept surrounding whitespace.
- Reorganized both READMEs around a quick start, a guide to choosing a function, and an API reference.

## [1.0.10] - 2026-09-21

### Changed

- Added bilingual documentation and clear browser and Node.js compatibility information.
- Added browser runtime verification for the published package in CI.

## [1.0.9] - 2026-08-23

### Fixed

- `validateRut` now returns `false` instead of throwing when the identifier consists only of zeros.
- Non-string runtime inputs are now handled consistently without changing the public TypeScript signatures.
- Invalid-input errors now use normalized messages without a duplicated `Error:` prefix.
- The build toolchain now matches the documented Node.js 16.14 minimum.
- Updated the build-time `esbuild` dependency to address a low-severity development-server vulnerability.

### Changed

- Development and package builds now use Node.js 24 while the published library continues to support Node.js 16.14 and newer.
- CI now builds one tarball and verifies the installed artifact across Node.js 16, 18, 20, 22, 24 and 26, including its TypeScript declarations.
- CI now uses pinned actions, minimal permissions, concurrency controls, timeouts and automated dependency updates.
- The published package now declares its root ESM entry point explicitly and marks itself as side-effect free.
- Package contents are now restricted to runtime artifacts and essential documentation, with an automated manifest check.
- Production type checking now uses the same ESM module semantics as the published package while tests continue to run through CommonJS.
- Updated the build toolchain and raised dependency auditing to low severity.
- Removed circular dependencies between internal format validators, normalizers and check-digit utilities.
- Simplified internal RUT normalization while preserving the supported string formats.
- Expanded focused success, failure and installed-artifact compatibility tests, with 100% coverage requirements.
- Updated compatible development dependencies and CI validation across Node.js 16, 18, 20, 22, 24 and 26.
- Documented the complete public API, supported formats, runtime requirements and release checks.
