# QuestPass TEE contract

Adaptation of Terminal 3's official `agent-vault-starter`
(github.com/Terminal-3/agent-vault-starter) — same `store` / `check` /
`forget` envelope, same tenant-base world (no HTTP import, so a sealed
record can never leave the enclave), narrowed to two fields.

## Record (what `store` accepts)

```json
{ "birth_year": 2004, "country": "ID" }
```

`deny_unknown_fields` — no name, no full birth date, no document numbers.
Data minimization is the product: even the vault holds almost nothing.

## Rules (what `check` answers, booleans only)

| Rule | Example | True when |
|---|---|---|
| `min_age` | `18` | current year − birth_year ≥ 18 (conservative lower bound) |
| `country_in` | `["ID","MY","SG"]` | sealed country is in the game's list |

Response: `{ "answers": { "min_age": true, "country_in": false } }`

## Access rules (inherited from starter, unchanged)

- Record keyed by `calling_user_did()` — an agent can only reach the
  player who granted it, never a DID named in input.
- `store`/`forget` refuse delegated calls; the game agent is granted
  `check` only (BoundGrant: one contract, one function, no hosts).
- Errors and logs name fields, never values.

## Build & register (after API key claim — see ../CLAIM_STEPS.md)

1. `git clone https://github.com/Terminal-3/agent-vault-starter`
2. Replace the record struct + rules in `src/logic.rs` with the schema
   above; keep `lib.rs` dispatch and `wit/world.wit` as-is.
3. `cargo test` (logic tests), then build the WASM component per
   docs.terminal3.io walkthrough step 2.
4. Register the contract + create the `vault` KV map (walkthrough step 3);
   contract name becomes `z:<tid>:vault` → set as `QUESTPASS_CONTRACT`.
5. Create org agent, fund it with credits, grant it `check` only
   (walkthrough step 4). Agent pays per check from its own balance —
   that credit consumption across player DIDs is the traction metric.
