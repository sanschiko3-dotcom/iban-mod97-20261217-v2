// Fastest Bulk IBAN Checksum Validator in Node.
//
// One pass over the input bytes: spaces are skipped, a-z is upper-cased
// in place, and the rearranged number (characters from position 4 on,
// then the first four) is folded into a running remainder mod 97.
// Digits fold as rem*10+d, letters as rem*100+(10..35); the remainder
// is reduced whenever it grows past 1e9, so every intermediate stays
// far below 2^53 and no BigInt is ever needed.

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

let inName = '';
try {
  for (const f of readdirSync(inDir)) {
    if (f.endsWith('.in')) { inName = f; break; }
  }
} catch { /* fall through to stdin for local sample runs */ }

const data = inName ? readFileSync(inDir + '/' + inName) : readFileSync(0);
const outName = inName ? inName.slice(0, -3) + '.out' : 'entry.out';

// Answers are at most 11 bytes ("XX INVALID\n"); grow geometrically.
let out = Buffer.allocUnsafe(1 << 20);
let op = 0;

// Per-line state.
let pos = 0;        // non-space characters seen on this line
let bad = 0;        // pattern violation flag
let c0 = 0;         // first leading letter (upper-case byte) or 0
let c1 = 0;         // second leading letter or 0
let rem = 0;        // running remainder of characters from position 4
let started = 0;    // any byte seen since the last newline
const headAdd = new Int32Array(4);  // first four chars: value to add
const headMul = new Int32Array(4);  // first four chars: 10 or 100

function emit() {
  let valid = 0;
  if (!bad && pos >= 15 && pos <= 34) {
    let r = rem % 97;
    r = r * headMul[0] + headAdd[0];
    r = r * headMul[1] + headAdd[1];
    r = r * headMul[2] + headAdd[2];
    r = r * headMul[3] + headAdd[3];
    valid = r % 97 === 1 ? 1 : 0;
  }
  if (op + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2);
    out.copy(bigger, 0, 0, op);
    out = bigger;
  }
  // CC only when both leading characters are ASCII letters, else XX.
  if (c0 && c1) {
    out[op++] = c0;
    out[op++] = c1;
  } else {
    out[op++] = 88; // 'X'
    out[op++] = 88;
  }
  out[op++] = 32; // ' '
  if (valid) {
    out[op++] = 86; out[op++] = 65; out[op++] = 76;
    out[op++] = 73; out[op++] = 68; out[op++] = 10; // VALID\n
  } else {
    out[op++] = 73; out[op++] = 78; out[op++] = 86; out[op++] = 65;
    out[op++] = 76; out[op++] = 73; out[op++] = 68; out[op++] = 10; // INVALID\n
  }
  pos = 0; bad = 0; c0 = 0; c1 = 0; rem = 0; started = 0;
}

for (let i = 0; i < data.length; i++) {
  const b = data[i];
  if (b >= 48 && b <= 57) {          // digit
    started = 1;
    const d = b - 48;
    if (pos < 4) {
      headAdd[pos] = d;
      headMul[pos] = 10;
      if (pos < 2) bad = 1;          // leading positions must be letters
    } else {
      rem = rem * 10 + d;
      if (rem > 1e9) rem %= 97;
    }
    pos++;
  } else {
    const l = (b | 32) - 97;         // 0..25 iff ASCII letter
    if (l >= 0 && l < 26) {          // letter, either case
      started = 1;
      const v = l + 10;              // A=10 .. Z=35
      if (pos < 4) {
        headAdd[pos] = v;
        headMul[pos] = 100;
        if (pos === 0) c0 = l + 65;
        else if (pos === 1) c1 = l + 65;
        else bad = 1;                // check digits must be digits
      } else {
        rem = rem * 100 + v;
        if (rem > 1e9) rem %= 97;
      }
      pos++;
    } else if (b === 32) {           // space: stripped
      started = 1;
    } else if (b === 10) {           // newline: answer the line
      emit();
    } else {                         // punctuation / non-ASCII / other
      started = 1;
      bad = 1;
      if (pos < 4) { headAdd[pos] = 0; headMul[pos] = 10; }
      pos++;
    }
  }
}
if (started) emit();                 // final line without a trailing LF

try { mkdirSync(outDir, { recursive: true }); } catch { /* exists */ }
writeFileSync(outDir + '/' + outName, out.subarray(0, op));
