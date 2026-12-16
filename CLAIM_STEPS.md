# Go-live steps — what Arsa must do (the only blocker)

Everything else is built. These steps need Arsa's own email/account.

## 1. Claim API key + test credits (~2 minutes)

1. Open https://www.terminal3.io/claim-page
2. Sign in with your email.
3. **Copy the API key immediately — it is shown only once.** Store it in
   the Secure Vault (never paste it in chat).
4. Test credits arrive with the claim; no payment, no approval wait.

## 2. Create the organisation (required even solo)

Follow https://docs.terminal3.io/developers/adk/get-started/create-organisation
— create org, create the QuestPass agent, fund it with a few credits from
your balance (agent starts at 0; each `check` is billed to the agent).
Save: `ORG_DID`, `AGENT_DID`, `AGENT_API_KEY` (Secure Vault).

## 3. Register the vault contract

Per `contract/README.md`: clone agent-vault-starter, swap in the
QuestPass record/rules, build WASM, register, create the `vault` KV map.
Resulting contract name `z:<tid>:vault` → `QUESTPASS_CONTRACT`.

## 4. Flip the demo to live

```bash
npm install @terminal3/t3n-sdk
AGENT_API_KEY=... QUESTPASS_CONTRACT=z:<tid>:vault \
  node agent/questpass-agent.mjs demo
```

Then publish `index.html` (GitHub Pages) wired to the player session
flow, and start the traction push in `TRACTION.md`.

## 5. Submit (needs Arsa approval, deadline 24 Dec 2026 22:59 WIB)

DoraHacks submission needs: repo link, demo video (script in
`DEMO_SCRIPT.md`), traction evidence (activity log / dashboard
screenshots showing unique DIDs + credits consumed).
