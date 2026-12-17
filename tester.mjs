// QuestPass tester kit — become a real unique-DID tester in <2 minutes.
//
// 1. Claim free test credits + key: https://www.terminal3.io/claim-page
// 2. export T3N_API_KEY="your-key"        (never commit it)
// 3. npm i @terminal3/t3n-sdk && node tester.mjs 2000 ID
//
// What happens: you authenticate as YOUR OWN did:t3n, seal {birth_year,
// country} in QuestPass contract 1313's TEE vault, grant the QuestPass
// agent check-only access, and run a boolean check. The game agent can
// never read your record — it only ever receives true/false.
// Dry run (no key, no network): node tester.mjs --dry-run 2000 ID
import { validateRecord, evaluate } from "./agent/vault.mjs";

export const CONTRACT = "z:d1444940dfaae0b4a024c903320a85a96c60efc0:vault";
export const AGENT_DID = "did:t3n:b9aacf6eff9d433be54de44f1ea9cdbb3fc1c7b4";
export const RULES = { min_age: 18, country_in: ["ID", "MY", "SG"] };

export function parseArgs(argv) {
  const dryRun = argv.includes("--dry-run");
  const rest = argv.filter((a) => a !== "--dry-run");
  const record = validateRecord({
    birth_year: Number(rest[0] ?? 2000),
    country: (rest[1] ?? "ID").toUpperCase(),
  });
  return { dryRun, record };
}

async function main() {
  const { dryRun, record } = parseArgs(process.argv.slice(2));
  if (dryRun) {
    console.log("DRY RUN — no key, no network, nothing sealed.");
    console.log("Would seal:", JSON.stringify(record), "into", CONTRACT);
    console.log("Would grant check-only to agent", AGENT_DID);
    console.log("Boolean answers would be:", JSON.stringify(evaluate(record, RULES)));
    return;
  }
  const key = process.env.T3N_API_KEY;
  if (!key) {
    console.error('Set your key first: export T3N_API_KEY="..."  (claim free at https://www.terminal3.io/claim-page)');
    process.exit(1);
  }
  const sdk = await import("@terminal3/t3n-sdk");
  const { T3nClient, TenantClient, setEnvironment, loadWasmComponent,
    resolveTrustAnchor, eth_get_address, metamask_sign, createEthAuthInput,
    getNodeUrl, getContractVersion, fanOutGrant } = sdk;
  setEnvironment("testnet");
  const address = eth_get_address(key);
  const t3n = new T3nClient({
    trustAnchor: await resolveTrustAnchor("testnet"),
    wasmComponent: await loadWasmComponent(),
    handlers: { EthSign: metamask_sign(address, undefined, key) },
  });
  await t3n.handshake();
  const did = (await t3n.authenticate(createEthAuthInput(address))).value;
  console.log("TESTER_DID=" + did);
  const tenant = new TenantClient({ t3n, baseUrl: getNodeUrl(), tenantDid: did });
  await tenant.tenant.me();
  const version = await getContractVersion(getNodeUrl(), CONTRACT);
  const stored = await t3n.executeAndDecode({
    contract_id: CONTRACT, contract_version: version,
    function_name: "store", input: record,
  });
  console.log("STORE=" + JSON.stringify(stored));
  await t3n.updateMemberDelegation(fanOutGrant(
    { grantee: AGENT_DID, contract_id: CONTRACT, scopes: [], allowed_hosts: [] },
    ["check"],
  ));
  console.log("GRANT=QuestPass agent may check only, never read");
  const check = await t3n.executeAndDecode({
    contract_id: CONTRACT, contract_version: version,
    function_name: "check", input: { rules: RULES },
  });
  console.log("CHECK=" + JSON.stringify(check));
  console.log("Done. Screenshot TESTER_DID + CHECK and send it to Arsa — that's the traction proof. Your record stays sealed; delete it anytime with the forget function.");
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
