# Fastest Bulk IBAN Checksum Validator in Node

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/sanschiko3-dotcom/iban-mod97-20261217-v2/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/sanschiko3-dotcom/iban-mod97-20261217-v2/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

[Bounty page](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9).

Bulk IBAN validation (ISO 13616 mod-97) in pure Node, built for least
CPU time: a single pass over the input bytes, spaces skipped and case
folded as they come, the rearranged number folded into a running
remainder that is reduced mod 97 whenever it passes 1e9 — no BigInt,
no regular expressions, no per-line string allocation. `main.ts`
reads the one `/input/<id>.in` file and writes `<CC> VALID` /
`<CC> INVALID` (or `XX INVALID`) per line to `/output/<id>.out`.
