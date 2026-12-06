import test from "node:test";
import assert from "node:assert/strict";
import { base64url, createToken, fromBase64url, matrixFor, sign, verifyToken } from "../lib/logic.mjs";

const payload = { name: "Aline", id: "123", expires: "2099-01-01" };

test("base64url round trip", () => {
  const encoded = base64url(JSON.stringify(payload));
  assert.equal(JSON.parse(fromBase64url(encoded)).name, "Aline");
  assert.equal(encoded.includes("+"), false);
});

test("valid token verifies", async () => {
  const result = await verifyToken(await createToken(payload));
  assert.equal(result.valid, true);
});

test("tampered payload is rejected", async () => {
  const token = await createToken(payload);
  const [body, signature] = token.split(".");
  const forged = base64url(JSON.stringify({ ...payload, name: "Mallory" })) + "." + signature;
  const result = await verifyToken(forged);
  assert.equal(result.valid, false);
  assert.match(result.reason, /Signature/);
});

test("expired token is rejected", async () => {
  const result = await verifyToken(await createToken({ ...payload, expires: "2000-01-01" }));
  assert.equal(result.valid, false);
  assert.match(result.reason, /expired/);
});

test("malformed token is rejected", async () => {
  assert.equal((await verifyToken("nope")).valid, false);
});

test("matrix is deterministic and square", () => {
  const first = matrixFor("abc");
  const second = matrixFor("abc");
  assert.deepEqual(first, second);
  assert.equal(first.length, 21);
  assert.equal(first[0].length, 21);
});

test("secret changes the signature", async () => {
  assert.notEqual(await sign(payload, "one"), await sign(payload, "two"));
});
