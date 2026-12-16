import { test } from "node:test";
import assert from "node:assert/strict";
import { MockVault, evaluate, validateRecord } from "../agent/vault.mjs";
import { checkGate } from "../agent/questpass-agent.mjs";

test("adult passes 13 and 18 gates, country gate matches", async () => {
  const v = new MockVault();
  await v.store("did:t3n:a", { birth_year: 2000, country: "ID" });
  assert.equal((await checkGate(v, "did:t3n:a", "teen-13")).allowed, true);
  assert.equal((await checkGate(v, "did:t3n:a", "adult-18-sea")).allowed, true);
});

test("minor fails 18 gate but passes 13", async () => {
  const v = new MockVault();
  const y = new Date().getUTCFullYear() - 15;
  await v.store("did:t3n:b", { birth_year: y, country: "US" });
  assert.equal((await checkGate(v, "did:t3n:b", "teen-13")).allowed, true);
  assert.equal((await checkGate(v, "did:t3n:b", "adult-18")).allowed, false);
});

test("answers contain booleans only, never raw values", async () => {
  const v = new MockVault();
  await v.store("did:t3n:c", { birth_year: 1995, country: "SG" });
  const { answers } = await v.check("did:t3n:c", { min_age: 18, country_in: ["SG"] });
  assert.deepEqual(Object.values(answers), [true, true]);
  assert.ok(!JSON.stringify(answers).includes("1995"));
  assert.ok(!JSON.stringify(answers).includes("SG"));
});

test("validation rejects extra PII fields", () => {
  assert.throws(() => validateRecord({ birth_year: 2000, country: "ID", name: "x" }));
  assert.throws(() => validateRecord({ birth_year: 99, country: "ID" }));
  assert.throws(() => validateRecord({ birth_year: 2000, country: "Indonesia" }));
});

test("forget deletes; check after forget fails", async () => {
  const v = new MockVault();
  await v.store("did:t3n:d", { birth_year: 2000, country: "ID" });
  assert.equal((await v.forget("did:t3n:d")).deleted, true);
  await assert.rejects(() => v.check("did:t3n:d", { min_age: 13 }));
});

test("evaluate is conservative on birth-year-only age", () => {
  const now = new Date(Date.UTC(2026, 11, 17));
  assert.equal(evaluate({ birth_year: 2008, country: "ID" }, { min_age: 18 }, now).min_age, true);
  assert.equal(evaluate({ birth_year: 2009, country: "ID" }, { min_age: 18 }, now).min_age, false);
});
