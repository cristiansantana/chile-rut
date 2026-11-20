# Chile-Rut

[English](./README.md) | [Español](./README.es.md)

[![Build main](https://img.shields.io/github/actions/workflow/status/cristiansantana/chile-rut/build.yml?branch=main&event=push&label=build%20main&logo=github)](https://github.com/cristiansantana/chile-rut/actions/workflows/build.yml?query=branch%3Amain)
[![Node.js](https://img.shields.io/node/v/@cristiansantana/chile-rut?logo=node.js&label=Node.js)](https://www.npmjs.com/package/@cristiansantana/chile-rut)
[![Environment](https://img.shields.io/badge/environment-Browser%20%2B%20Node.js-2ea44f?logo=javascript)](#compatibility)

Chile-Rut is an ESM JavaScript package with TypeScript declarations for working with the Chilean identification number known as RUT or RUN.

It validates syntax and modulo-11 check digits. It does **not** verify whether a RUT has been legally issued or currently exists.

## Compatibility

Chile-Rut works in both modern browsers and Node.js applications.

| Environment | Compatibility |
| --- | --- |
| Modern browsers | ✅ |
| Node.js 26.x | ✅ |
| Node.js 24.x | ✅ |
| Node.js 22.x | ✅ |
| Node.js 20.x | ✅ |
| Node.js 18.x | ✅ |
| Node.js 16.14+ | ✅ |

For new production applications, use a currently supported Node.js release.

## Requirements

- Node.js 16.14 or newer.
- An environment that supports ECMAScript modules (ESM).

## Installation

```sh
npm install @cristiansantana/chile-rut
```

## Usage

```js
import { getCheckDigit, validateRut } from "@cristiansantana/chile-rut";
```

The package root is the only public entry point. Imports from internal `src` or `dist` paths are not supported.

### Validate a RUT

Pass the complete RUT, including the hyphen and check digit, to `validateRut`. It returns a boolean and does not throw for malformed input.

```js
validateRut("12.345.678-5"); // true
validateRut("12345678-5"); // true
validateRut("18.765.002-K"); // true

validateRut("12.345.678-6"); // false: incorrect check digit
validateRut("12 345 678-5"); // false: unsupported format
```

Validation confirms that the syntax and modulo-11 check digit are correct. It does not confirm that the RUT has been legally issued or currently exists.

### Get a check digit

Pass the identifier without the hyphen or check digit to `getCheckDigit`. The identifier can be written with or without grouping separators.

```js
getCheckDigit("12.345.678"); // "5"
getCheckDigit("12345678"); // "5"
getCheckDigit("18.765.002"); // "K"
```

You can use the result to build a complete RUT:

```js
const rutId = "20.123.456";
const checkDigit = getCheckDigit(rutId); // "5"
const rut = `${rutId}-${checkDigit}`; // "20.123.456-5"
```

### Edge cases

An identifier consisting only of zeros is not considered a valid RUT. Validation returns `false`, while calculating its check digit throws an `Error`.

```js
validateRut("0-0"); // false
getCheckDigit("0"); // throws
```

## API

### `parseRut(input)`

Validates the same syntax and modulo-11 check digit as `validateRut`. On success, it returns `ok: true`, the identifier as digits without leading zeros, the check digit with uppercase `K`, and a canonical string for storage.

```js
import { parseRut } from "@cristiansantana/chile-rut";

parseRut(" 00.012.345.678-5 ");
// { ok: true, id: "12345678", checkDigit: "5", canonical: "12345678-5" }
```

On failure, it returns `{ ok: false, reason }` with one of these values.

- `input_too_long` for strings longer than 64 characters before trimming or validation.
- `invalid_format` for non-string values or unsupported syntax.
- `id_too_long` for a well-formed RUT whose identifier has more than 9 significant digits after removing grouping separators and leading zeros.
- `zero_id` for an identifier consisting only of zeros.
- `invalid_check_digit` for a modulo-11 mismatch.

### `formatRut(input, { style })`

Validates the RUT and returns it for display with `dotted` or in canonical form with `plain`. The style is required. Invalid inputs and missing or unsupported styles return `null`.

```js
import { formatRut } from "@cristiansantana/chile-rut";

formatRut("18.765.002-k", { style: "dotted" }); // "18.765.002-K"
formatRut("18.765.002-k", { style: "plain" }); // "18765002-K"
formatRut("12.345.678-6", { style: "dotted" }); // null
```

### `getCheckDigit(rutId)`

Calculates the modulo-11 check digit for a RUT identifier and returns it as a string. It throws an `Error` when the identifier has an unsupported format, exceeds either length limit, or consists only of zeros.

```js
getCheckDigit("12345678"); // "5"
getCheckDigit("18.765.002"); // "K"
getCheckDigit("19.876.543"); // "0"
getCheckDigit("0"); // throws
```

### `validateRut(rut)`

Returns `true` when the complete RUT has a supported format and the correct check digit. It returns `false` for malformed RUTs, inputs exceeding either length limit, incorrect check digits and identifiers consisting only of zeros.

```js
validateRut("12345678-5"); // true
validateRut("18.765.002-k"); // true
validateRut("19.876.543-0"); // true
validateRut("0-0"); // false
```

### `validateRutFormat(rut)`

Checks the syntax and length limits of the complete RUT. Values such as `"0-0"` can pass this check and still fail `validateRut`.

```js
validateRutFormat("12.345.678-5"); // true
validateRutFormat("123456785"); // false
validateRutFormat("0-0"); // true (syntactically valid)
```

### `validateRutIdFormat(rutId)`

Checks whether an identifier uses a supported syntax and meets both length limits. `"0"` has a valid format and `getCheckDigit("0")` throws.

```js
validateRutIdFormat("12345678"); // true
validateRutIdFormat("12.345.678"); // true
validateRutIdFormat("12.345,678"); // false
```

### `validateRutCheckDigitFormat(checkDigit)`

Returns `true` for one numeric digit or the letter `K`, in either case.

```js
validateRutCheckDigitFormat("5"); // true
validateRutCheckDigitFormat("K"); // true
validateRutCheckDigitFormat("k"); // true
validateRutCheckDigitFormat("10"); // false
```

## Supported formats

RUT identifiers can be unseparated or grouped consistently with dots or commas. Complete RUTs and identifiers accept surrounding whitespace. Their original input is limited to 64 characters as measured by JavaScript's `length`, including whitespace, leading zeros and separators. The identifier may contain up to 9 significant digits after removing separators and leading zeros.

```text
12345678
12.345.678
12,345,678
012345678
00.012.345.678
```

Complete RUTs use a hyphen before the check digit:

```text
12345678-5
12.345.678-5
12,345,678-5
18.765.002-K
18.765.002-k
```

Mixed or incomplete grouping separators are rejected.

## Development

Consuming the published package requires Node.js 16.14 or newer. Developing and building the package requires Node.js 24.

Select the development version, install the locked dependencies and run the complete release check:

```sh
nvm use
npm ci
npm run check
```

Individual commands are also available:

```sh
npm run format-check
npm run type-check
npm test
npm run test-coverage
npm run build
npm run smoke-test
npm run package-check
npm run audit
```

`npm run check` also verifies the exact list of files that would be published. Publishing from the repository runs `npm run check` and `npm run audit` automatically. CI runs both commands, builds the tarball once with Node.js 24, then installs and exercises that exact artifact, including its TypeScript declarations, on Node.js 16.14, 18, 20, 22, 24 and 26. It also imports and runs that artifact in a real headless browser. Publishing and tagging remain manual steps.

## Project information

- [Changelog](./CHANGELOG.md)
- [Issue tracker](https://github.com/cristiansantana/chile-rut/issues)
- [Source repository](https://github.com/cristiansantana/chile-rut)
- [ISC license](./LICENSE)
