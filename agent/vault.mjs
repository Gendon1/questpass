// QuestPass vault boundary.
//
// One interface, two backends:
//   - MockVault: in-memory, used until the Terminal 3 API key is claimed.
//     Mirrors the TEE contract semantics exactly: store/check/forget,
//     check returns booleans only, raw values never come back out.
//   - T3Vault: real Terminal 3 Agent Developer Kit (@terminal3/t3n-sdk).
//     Activated by setting T3N_API_KEY + AGENT_API_KEY + QUESTPASS_CONTRACT
//     in the environment. The SDK is imported dynamically so the demo and
//     tests run with zero dependencies before the key exists.
//
// Rules (same shape the TEE contract accepts):
//   { min_age: 13|18, country_in: ["ID","SG",...] }
// Answers: { min_age: bool, country_in: bool } — nothing else, ever.

export function evaluate(record, rules, now = new Date()) {
  const answers = {};
  if (rules.min_age !== undefined) {
    // Birth year only (no month/day collected): age is a lower bound,
    // so a "true" is always safe; borderline birthdays may read false
    // until Jan 1. Conservative by design for a gate.
    answers.min_age = now.getUTCFullYear() - record.birth_year >= rules.min_age;
  }
  if (rules.country_in !== undefined) {
    answers.country_in = rules.country_in.includes(record.country);
  }
  return answers;
}

export function validateRecord(record) {
  if (!record || typeof record !== "object") throw new Error("record required");
  const y = record.birth_year;
  if (!Number.isInteger(y) || y < 1900 || y > new Date().getUTCFullYear())
    throw new Error("birth_year must be a 4-digit year");
  if (!/^[A-Z]{2}$/.test(record.country ?? ""))
    throw new Error("country must be a 2-letter ISO code");
  const extra = Object.keys(record).filter((k) => !["birth_year", "country"].includes(k));
  if (extra.length) throw new Error(`unknown fields: ${extra.join(", ")}`);
  return { birth_year: y, country: record.country };
}

export class MockVault {
  #store = new Map();
  async store(did, record) {
    this.#store.set(did, validateRecord(record));
    return { stored: true };
  }
  async check(did, rules) {
    const record = this.#store.get(did);
    if (!record) throw new Error("no record sealed for this DID");
    return { answers: evaluate(record, rules) };
  }
  async forget(did) {
    return { deleted: this.#store.delete(did) };
  }
}

// Real backend. Player-side calls (store/grant) run with the player's own
// session; the game agent only ever calls check() with its own API key and
// the player's DID as pii_did, exactly like the ADK walkthrough
// (docs.terminal3.io/developers/adk/get-started/walkthrough/invoke-contract).
export class T3Vault {
  constructor({ nodeUrl, contractName, agentApiKey }) {
    this.nodeUrl = nodeUrl;
    this.contractName = contractName;
    this.agentApiKey = agentApiKey;
  }
  async #sdk() {
    return import("@terminal3/t3n-sdk");
  }
  async check(playerDid, rules) {
    const { invoke, getContractVersion } = await this.#sdk();
    const version = await getContractVersion(this.nodeUrl, this.contractName);
    const result = await invoke({
      baseUrl: this.nodeUrl,
      apiKey: this.agentApiKey,
      request: {
        contract_id: this.contractName,
        contract_version: version,
        function_name: "check",
        pii_did: playerDid,
        input: { rules },
      },
    });
    return { answers: result.answers };
  }
  // store/forget are player self-calls and intentionally not exposed to
  // the game agent: the contract refuses delegated store/forget anyway.
}

export function createVault(env = process.env) {
  if (env.AGENT_API_KEY && env.QUESTPASS_CONTRACT) {
    return new T3Vault({
      nodeUrl: env.T3N_NODE_URL ?? "https://api.terminal3.io",
      contractName: env.QUESTPASS_CONTRACT,
      agentApiKey: env.AGENT_API_KEY,
    });
  }
  return new MockVault();
}
