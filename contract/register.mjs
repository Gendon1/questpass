// QuestPass register + grant + store + check, run on Arsa's phone (Termux).
// Env in: T3N_API_KEY (developer, silent prompt), AGENT_DID, AGENT_API_KEY
// (from ~/questpass-state.txt), WASM_PATH. Prints DIDs/contract_id/booleans
// only — never keys. Idempotent: re-register same version is skipped, map
// ACL is moved, grant/store/check are safe to repeat.
import { readFile, appendFile } from "fs/promises";
import {
  T3nClient, TenantClient, setEnvironment, loadWasmComponent,
  resolveTrustAnchor, eth_get_address, metamask_sign, createEthAuthInput,
  getNodeUrl, getContractVersion, fanOutGrant, invoke,
} from "@terminal3/t3n-sdk";

const { T3N_API_KEY, AGENT_DID, AGENT_API_KEY, WASM_PATH, STATE_PATH } = process.env;
if (!T3N_API_KEY || !AGENT_DID || !AGENT_API_KEY || !WASM_PATH) {
  console.error("Env kurang. Jalankan lewat questpass-register.sh.");
  process.exit(1);
}

setEnvironment("testnet");
const address = eth_get_address(T3N_API_KEY);
const t3n = new T3nClient({
  trustAnchor: await resolveTrustAnchor("testnet"),
  wasmComponent: await loadWasmComponent(),
  handlers: { EthSign: metamask_sign(address, undefined, T3N_API_KEY) },
});
await t3n.handshake();
const tenantDid = (await t3n.authenticate(createEthAuthInput(address))).value;
console.log("TENANT_DID=" + tenantDid);

const tenant = new TenantClient({ t3n, baseUrl: getNodeUrl(), tenantDid });
await tenant.tenant.me();

const TAIL = "vault", VERSION = "0.1.0";
const contractName = `z:${tenantDid.slice("did:t3n:".length)}:${TAIL}`;
let contractId;
try {
  const r = await tenant.contracts.register({ tail: TAIL, version: VERSION, wasm: await readFile(WASM_PATH) });
  contractId = r.contract_id;
  console.log(`CONTRACT_ID=${contractId} (${contractName})`);
  if (STATE_PATH) await appendFile(STATE_PATH, `CONTRACT_ID=${contractId}\nCONTRACT_NAME=${contractName}\n`);
} catch (err) {
  if (!/not higher than current version/i.test(String(err.message))) throw err;
  console.log(`CONTRACT=${contractName} ${VERSION} sudah terdaftar, lanjut.`);
}
if (contractId !== undefined) {
  const acl = { writers: { only: [contractId] }, readers: { only: [contractId] } };
  try {
    await tenant.maps.create({ tail: "vault", visibility: "private", ...acl });
    console.log("MAP=vault dibuat (private, contract-only)");
  } catch (err) {
    if (!/already.?exists/i.test(String(err.message))) throw err;
    await tenant.maps.update("vault", acl);
    console.log("MAP=vault sudah ada, ACL dipindah ke contract baru");
  }
}

const contractVersion = await getContractVersion(getNodeUrl(), contractName);

await t3n.updateMemberDelegation(fanOutGrant(
  { grantee: AGENT_DID, contract_id: contractName, scopes: [], allowed_hosts: [] },
  ["check"],
));
console.log("GRANT=agent boleh check saja");

const stored = await t3n.executeAndDecode({
  contract_id: contractName, contract_version: contractVersion,
  function_name: "store", input: { birth_year: 2004, country: "ID" },
});
console.log("STORE=" + JSON.stringify(stored));

const result = await invoke({
  baseUrl: getNodeUrl(), apiKey: AGENT_API_KEY,
  request: {
    contract_id: contractName, contract_version: contractVersion,
    function_name: "check", pii_did: tenantDid,
    input: { rules: { min_age: 18, country_in: ["ID", "MY", "SG"] } },
  },
});
console.log("CHECK=" + JSON.stringify(result));
console.log("=== BERES BRO: kontrak live, agent cuma dapat boolean ===");
