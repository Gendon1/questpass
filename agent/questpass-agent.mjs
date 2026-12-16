#!/usr/bin/env node
// QuestPass game agent — the only thing a game backend talks to.
// It asks the vault yes/no questions and returns booleans. It has no
// code path that can read a birth year or country back out.
//
// Usage (mock mode, no key needed):
//   node agent/questpass-agent.mjs demo
// Real mode: set AGENT_API_KEY + QUESTPASS_CONTRACT (+ T3N_NODE_URL).

import { createVault, MockVault } from "./vault.mjs";

// Gate presets a game picks from. Country list is the game's policy,
// evaluated inside the vault against the sealed country.
export const GATES = {
  "teen-13": { min_age: 13 },
  "adult-18": { min_age: 18 },
  "adult-18-sea": { min_age: 18, country_in: ["ID", "MY", "SG", "TH", "PH", "VN"] },
};

export async function checkGate(vault, playerDid, gateName) {
  const rules = GATES[gateName];
  if (!rules) throw new Error(`unknown gate: ${gateName}`);
  const { answers } = await vault.check(playerDid, rules);
  return { gate: gateName, allowed: Object.values(answers).every(Boolean), answers };
}

if (process.argv[2] === "demo") {
  const vault = createVault();
  const did = "did:t3n:demo-player";
  if (vault instanceof MockVault) {
    await vault.store(did, { birth_year: 2005, country: "ID" });
    console.log("sealed: birth_year + country (mock vault)");
  }
  for (const gate of Object.keys(GATES)) {
    console.log(gate, JSON.stringify(await checkGate(vault, did, gate)));
  }
  console.log("note: the agent only ever saw booleans above.");
}
