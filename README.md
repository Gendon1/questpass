# QuestPass 🛡️

**The private age gate for web games.** Players seal their birth year and
country once in a Terminal 3 TEE vault. Games ask yes/no questions —
`age ≥ 13?`, `age ≥ 18?`, `country allowed?` — and receive booleans.
Raw data never leaves the vault; the game never stores a birthday.

Built for the Terminal 3 Build+Scale Agent Micro Grant by the developer
behind live HTML5 portal games (CrazyGames / GamePix / Playgama), where
age and region gates are a real, recurring compliance headache: collecting
birth dates creates COPPA/GDPR burden, while asking nothing creates risk.
QuestPass removes the database entirely.

## How it works

1. **Seal** — player stores `{birth_year, country}` in their vault record
   (TEE contract, keyed by their DID; unknown fields rejected).
2. **Grant** — player delegates exactly one function, `check`, to the
   game agent (BoundGrant, no hosts, revocable, 90-day expiry).
3. **Check** — game backend calls `checkGate(vault, playerDid, "adult-18")`
   and gets `{ allowed, answers }` — booleans only. The agent pays for
   the call from its own credit balance.
4. **Forget** — player deletes the sealed record anytime; delegated
   store/forget are refused by the contract itself.

## Run the demo (no key needed)

```bash
node agent/questpass-agent.mjs demo   # agent-side gate checks
node --test tests/vault.test.mjs      # vault semantics tests (6 passing)
# open index.html in a browser        # player-facing seal + gate UI
```

Demo mode uses `MockVault`, which mirrors the TEE contract semantics
exactly (store/check/forget, boolean-only answers, strict validation).
Set `AGENT_API_KEY` + `QUESTPASS_CONTRACT` and the same code talks to
Terminal 3 via `@terminal3/t3n-sdk` — see `CLAIM_STEPS.md`.

## Layout

- `index.html` — player demo page (one-click seal, gate results, share card)
- `agent/vault.mjs` — vault boundary: MockVault + T3Vault (real SDK)
- `agent/questpass-agent.mjs` — gate presets + `checkGate()` for game backends
- `contract/README.md` — TEE contract schema, rules, build/register steps
- `tests/` — node:test suite for vault semantics
- `DEMO_SCRIPT.md` — 2-minute demo video script
- `TRACTION.md` — adoption + visibility plan (80/20 judging)
- `CLAIM_STEPS.md` — exact steps to claim the Terminal 3 API key and go live

## Privacy notes

- Birth **year only** — age answers are a conservative lower bound, so a
  "yes" is always safe for the game.
- The contract imports no HTTP capability: sealed data cannot be sent
  anywhere, by construction.
- Errors/logs never contain values, only field names.

## Live on T3N testnet (17 Dec 2026)

- Organisation: `did:t3n:fbe1ddfe7e6284979029e4a17ed2ca9bf7b2014c`
- Agent: `did:t3n:b9aacf6eff9d433be54de44f1ea9cdbb3fc1c7b4` (funded, pays for its own calls)
- Tenant: `did:t3n:d1444940dfaae0b4a024c903320a85a96c60efc0`
- Contract: `1313` (`z:d1444940dfaae0b4a024c903320a85a96c60efc0:vault`), private contract-only map
- Proven end-to-end: record sealed, agent granted `check` only, invoke returned
  `{"country_in": true, "min_age": true}` — booleans only, no raw data.

Honest scope note: the public demo page runs the mock vault in-browser so
anyone can try the UX with no key; the live TEE check runs through the
agent (`agent/vault.mjs` T3Vault + `contract/register.mjs`). Traction is
counted from real agent invocations across unique DIDs, not demo clicks.

## Become a tester in 2 minutes

Real traction = real unique DIDs sealing records and running checks.
You can be one, free, no capital:

1. Claim free test credits + your key at https://www.terminal3.io/claim-page
   (shown once — save it; never commit it).
2. Clone this repo, then:

```bash
export T3N_API_KEY="your-key"
npm i @terminal3/t3n-sdk
node tester.mjs 2000 ID        # your birth year + country code
```

3. You authenticate as your own `did:t3n`, seal `{birth_year, country}`
   into contract 1313's TEE vault, grant the QuestPass agent check-only
   access, and get boolean answers back. Screenshot the `TESTER_DID` +
   `CHECK` lines and send them to Arsa — that is the traction proof.
   Dry run first if you like: `node tester.mjs --dry-run 2000 ID`.

Your record stays sealed under your DID; the agent can never read it,
only ask `min_age` / `country_in`. Delete it anytime via `forget`.
