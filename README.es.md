# Chile-Rut

[English](./README.md) | [Español](./README.es.md)

[![Build main](https://img.shields.io/github/actions/workflow/status/cristiansantana/chile-rut/build.yml?branch=main&event=push&label=build%20main&logo=github)](https://github.com/cristiansantana/chile-rut/actions/workflows/build.yml?query=branch%3Amain)
[![Node.js](https://img.shields.io/node/v/@cristiansantana/chile-rut?logo=node.js&label=Node.js)](https://www.npmjs.com/package/@cristiansantana/chile-rut)
[![Entorno](https://img.shields.io/badge/entorno-Browser%20%2B%20Node.js-2ea44f?logo=javascript)](#compatibilidad)

Chile-Rut es un paquete de JavaScript ESM con declaraciones de TypeScript para trabajar con el número de identificación chileno conocido como RUT o RUN.

Valida la sintaxis y los dígitos verificadores mediante módulo 11. Confirmar la emisión o existencia de un RUT requiere una verificación aparte.

## Inicio rápido

```sh
npm install @cristiansantana/chile-rut
```

```js
import { validateRut } from "@cristiansantana/chile-rut";

validateRut("12.345.678-5"); // true
validateRut("12.345.678-6"); // false
```

Usa un entorno compatible con módulos ECMAScript (ESM). En Node.js, usa la versión 16.14 o posterior.

## Qué función usar

| Si quieres… | Usa | Resultado |
| --- | --- | --- |
| Validar un RUT ingresado en un formulario | [`validateRut`](#validaterut) | `true` o `false` |
| Guardar un RUT en un formato consistente | [`parseRut`](#parserut) | Un RUT canónico como `12345678-5` o el motivo del rechazo |
| Mostrar un RUT con puntos | [`formatRut`](#formatrut) con `style: "dotted"` | Un texto como `12.345.678-5`, o `null` si la entrada es inválida |
| Calcular el dígito verificador a partir del identificador | [`getCheckDigit`](#getcheckdigit) | El dígito verificador como texto |

## API

Importa las funciones públicas por nombre desde la raíz del paquete, `@cristiansantana/chile-rut`.

### `validateRut`

`validateRut(rut)` recibe el RUT completo, incluido el guion y el dígito verificador. Devuelve `true` cuando el formato y el dígito verificador son correctos. Devuelve `false` para entradas malformadas, entradas que superan algún límite de longitud, dígitos verificadores incorrectos e identificadores compuestos únicamente por ceros.

```js
import { validateRut } from "@cristiansantana/chile-rut";

validateRut("18.765.002-k"); // true
validateRut("19.876.543-0"); // true
validateRut("0-0"); // false
```

### `parseRut`

`parseRut(input)` comprueba la misma sintaxis y el mismo dígito verificador de módulo 11 que `validateRut`. Si el RUT es válido, devuelve `ok: true`, el identificador con solo dígitos y sin ceros iniciales, el dígito verificador con `K` mayúscula y una cadena canónica para guardar.

```js
import { parseRut } from "@cristiansantana/chile-rut";

parseRut(" 00.012.345.678-5 ");
// { ok: true, id: "12345678", checkDigit: "5", canonical: "12345678-5" }
```

Si el RUT es inválido, devuelve `{ ok: false, reason }` con uno de estos motivos.

- `input_too_long` para cadenas de más de 64 caracteres antes de quitar espacios o validar el formato.
- `invalid_format` para valores que no son cadenas o cuya sintaxis no se admite.
- `id_too_long` para un RUT con formato admitido cuyo identificador tiene más de 9 dígitos significativos tras quitar separadores y ceros iniciales.
- `zero_id` para identificadores compuestos solo por ceros.
- `invalid_check_digit` cuando el dígito verificador no coincide.

### `formatRut`

`formatRut(input, { style })` valida el RUT y lo devuelve con puntos para mostrarlo (`dotted`) o en su forma canónica (`plain`). El estilo es obligatorio. Una entrada inválida o un estilo ausente o no admitido devuelve `null`.

```js
import { formatRut } from "@cristiansantana/chile-rut";

formatRut("18.765.002-k", { style: "dotted" }); // "18.765.002-K"
formatRut("18.765.002-k", { style: "plain" }); // "18765002-K"
formatRut("12.345.678-6", { style: "dotted" }); // null
```

### `getCheckDigit`

`getCheckDigit(rutId)` recibe solo el identificador, con o sin separadores de agrupación, y devuelve su dígito verificador de módulo 11 como texto. Lanza un `Error` cuando el identificador tiene un formato no admitido, supera algún límite de longitud o está compuesto únicamente por ceros.

```js
import { getCheckDigit } from "@cristiansantana/chile-rut";

const id = "20.123.456";
const rut = `${id}-${getCheckDigit(id)}`; // "20.123.456-5"

getCheckDigit("18.765.002"); // "K"
getCheckDigit("19.876.543"); // "0"
getCheckDigit("0"); // lanza un error
```

### `validateRutFormat`

`validateRutFormat(rut)` comprueba la sintaxis y los límites de longitud del RUT completo. Un valor como `"0-0"` puede pasar esta comprobación y fallar en `validateRut`.

```js
import { validateRutFormat } from "@cristiansantana/chile-rut";

validateRutFormat("12.345.678-5"); // true
validateRutFormat("123456785"); // false
validateRutFormat("0-0"); // true (sintácticamente válido)
```

### `validateRutIdFormat`

`validateRutIdFormat(rutId)` comprueba si un identificador usa una sintaxis admitida y respeta ambos límites de longitud. `"0"` tiene un formato válido y `getCheckDigit("0")` lanza un error.

```js
import { validateRutIdFormat } from "@cristiansantana/chile-rut";

validateRutIdFormat("12345678"); // true
validateRutIdFormat("12.345.678"); // true
validateRutIdFormat("12.345,678"); // false
```

### `validateRutCheckDigitFormat`

`validateRutCheckDigitFormat(checkDigit)` devuelve `true` para un único dígito numérico o la letra `K`, en mayúscula o minúscula.

```js
import { validateRutCheckDigitFormat } from "@cristiansantana/chile-rut";

validateRutCheckDigitFormat("5"); // true
validateRutCheckDigitFormat("K"); // true
validateRutCheckDigitFormat("k"); // true
validateRutCheckDigitFormat("10"); // false
```

## Formatos admitidos

Los identificadores de RUT pueden escribirse sin separadores o agruparse usando el mismo separador, punto o coma. El primer grupo contiene de uno a tres dígitos. Cada grupo siguiente contiene tres dígitos.

```text
12345678
12.345.678
12,345,678
012345678
00.012.345.678
```

Un RUT completo añade un guion seguido del dígito verificador.

```text
12345678-5
12.345.678-5
12,345,678-5
18.765.002-K
18.765.002-k
```

Los RUT completos y los identificadores admiten espacios en los extremos. La entrada original admite hasta 64 caracteres según `length` de JavaScript, incluidos espacios, ceros iniciales y separadores. El identificador admite hasta 9 dígitos significativos tras quitar los separadores y los ceros iniciales.

## Compatibilidad

| Entorno | Compatibilidad |
| --- | --- |
| Navegadores modernos | ✅ |
| Node.js 26.x | ✅ |
| Node.js 24.x | ✅ |
| Node.js 22.x | ✅ |
| Node.js 20.x | ✅ |
| Node.js 18.x | ✅ |
| Node.js 16.14 o posterior | ✅ |

Para aplicaciones nuevas en producción, usa una versión de Node.js con soporte vigente.

## Desarrollo

Usa Node.js 24 para desarrollar y compilar el paquete. Instala las dependencias bloqueadas y ejecuta la comprobación completa previa a una publicación.

```sh
nvm use
npm ci
npm run check
```

También puedes ejecutar cada comprobación por separado.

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

`npm run check` también verifica la lista exacta de archivos que se publicarían. Publicar desde el repositorio ejecuta automáticamente `npm run check` y `npm run audit`. La integración continua ejecuta ambos comandos, genera el tarball una vez con Node.js 24 y luego instala y prueba ese mismo artefacto, incluidas sus declaraciones de TypeScript, en Node.js 16.14, 18, 20, 22, 24 y 26. También importa y ejecuta ese artefacto en un navegador real sin interfaz. La publicación y el etiquetado siguen siendo pasos manuales.

## Información del proyecto

- [Registro de cambios](./CHANGELOG.md)
- [Seguimiento de incidencias](https://github.com/cristiansantana/chile-rut/issues)
- [Repositorio de código fuente](https://github.com/cristiansantana/chile-rut)
- [Licencia ISC](./LICENSE)
