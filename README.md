# Chile-Rut

[English](./README.md) | [Español](./README.es.md)

[![Build main](https://img.shields.io/github/actions/workflow/status/cristiansantana/chile-rut/build.yml?branch=main&event=push&label=build%20main&logo=github)](https://github.com/cristiansantana/chile-rut/actions/workflows/build.yml?query=branch%3Amain)
[![Node.js](https://img.shields.io/node/v/@cristiansantana/chile-rut?logo=node.js&label=Node.js)](https://www.npmjs.com/package/@cristiansantana/chile-rut)
[![Environment](https://img.shields.io/badge/environment-Browser%20%2B%20Node.js-2ea44f?logo=javascript)](#compatibility)

Chile-Rut is an ESM JavaScript package with TypeScript declarations for working with the Chilean identification number known as RUT or RUN.

It validates syntax and modulo-11 check digits. Checking whether a RUT was issued or currently exists requires a separate verification.

## Quick start

```sh
npm install @cristiansantana/chile-rut
```

```js
import { validateRut } from "@cristiansantana/chile-rut";

validateRut("12.345.678-5"); // true
validateRut("12.345.678-6"); // false
```

Use an environment that supports ECMAScript modules (ESM). On Node.js, use version 16.14 or newer.

## Choose a function

| To… | Use | Result |
| --- | --- | --- |
| Validate a RUT entered in a form | [`validateRut`](#validaterut) | `true` or `false` |
| Store a RUT in a consistent format | [`parseRut`](#parserut) | A canonical RUT such as `12345678-5` or a reason for rejection |
| Display a RUT with dots | [`formatRut`](#formatrut) with `style: "dotted"` | A string such as `12.345.678-5`, or `null` for invalid input |
| Calculate a check digit from an identifier | [`getCheckDigit`](#getcheckdigit) | The check digit as a string |

## API

Import public functions by name from the package root, `@cristiansantana/chile-rut`.

### `validateRut`

`validateRut(rut)` expects a complete RUT, including the hyphen and check digit. It returns `true` when the format and check digit are valid. It returns `false` for malformed input, inputs exceeding either length limit, incorrect check digits and identifiers consisting only of zeros.

```js
import { validateRut } from "@cristiansantana/chile-rut";

validateRut("18.765.002-k"); // true
validateRut("19.876.543-0"); // true
validateRut("0-0"); // false
```

### `parseRut`

`parseRut(input)` validates the same syntax and modulo-11 check digit as `validateRut`. On success, it returns `ok: true`, the identifier as digits without leading zeros, the check digit with uppercase `K`, and a canonical string for storage.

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

### `formatRut`

`formatRut(input, { style })` validates the RUT and returns it for display with `dotted` or in canonical form with `plain`. The style is required. Invalid inputs and missing or unsupported styles return `null`.

```js
import { formatRut } from "@cristiansantana/chile-rut";

formatRut("18.765.002-k", { style: "dotted" }); // "18.765.002-K"
formatRut("18.765.002-k", { style: "plain" }); // "18765002-K"
formatRut("12.345.678-6", { style: "dotted" }); // null
```

### `getCheckDigit`

`getCheckDigit(rutId)` takes the identifier alone, with or without grouping separators, and returns its modulo-11 check digit as a string. It throws an `Error` when the identifier has an unsupported format, exceeds either length limit, or consists only of zeros.

```js
import { getCheckDigit } from "@cristiansantana/chile-rut";

const id = "20.123.456";
const rut = `${id}-${getCheckDigit(id)}`; // "20.123.456-5"

getCheckDigit("18.765.002"); // "K"
getCheckDigit("19.876.543"); // "0"
getCheckDigit("0"); // throws
```

### `validateRutFormat`

`validateRutFormat(rut)` checks the syntax and length limits of the complete RUT. Values such as `"0-0"` can pass this check and still fail `validateRut`.

```js
import { validateRutFormat } from "@cristiansantana/chile-rut";

validateRutFormat("12.345.678-5"); // true
validateRutFormat("123456785"); // false
validateRutFormat("0-0"); // true (syntactically valid)
```

### `validateRutIdFormat`

`validateRutIdFormat(rutId)` checks whether an identifier uses a supported syntax and meets both length limits. `"0"` has a valid format and `getCheckDigit("0")` throws.

```js
import { validateRutIdFormat } from "@cristiansantana/chile-rut";

validateRutIdFormat("12345678"); // true
validateRutIdFormat("12.345.678"); // true
validateRutIdFormat("12.345,678"); // false
```

### `validateRutCheckDigitFormat`

`validateRutCheckDigitFormat(checkDigit)` returns `true` for one numeric digit or the letter `K`, in either case.

```js
import { validateRutCheckDigitFormat } from "@cristiansantana/chile-rut";

validateRutCheckDigitFormat("5"); // true
validateRutCheckDigitFormat("K"); // true
validateRutCheckDigitFormat("k"); // true
validateRutCheckDigitFormat("10"); // false
```

## Supported formats

RUT identifiers can be unseparated or grouped consistently with dots or commas. The first group contains one to three digits. Each following group contains three digits.

```text
12345678
12.345.678
12,345,678
012345678
00.012.345.678
```

A complete RUT adds a hyphen followed by the check digit.

```text
12345678-5
12.345.678-5
12,345,678-5
18.765.002-K
18.765.002-k
```

Complete RUTs and identifiers accept surrounding whitespace. The original input can contain up to 64 characters as measured by JavaScript's `length`, including whitespace, leading zeros and separators. The identifier can contain up to 9 significant digits after removing separators and leading zeros.

## Compatibility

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

## Development

Use Node.js 24 to develop and build the package. Install the locked dependencies and run the complete release check.

```sh
nvm use
npm ci
npm run check
```

You can also run each check individually.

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
