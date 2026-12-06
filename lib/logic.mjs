const encoder = new TextEncoder();

export const DEMO_SECRET = "roadmap-demo-secret";

export function base64url(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromBase64url(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export async function sign(payload, secret = DEMO_SECRET) {
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(JSON.stringify(payload)));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function createToken(payload, secret = DEMO_SECRET) {
  return base64url(JSON.stringify(payload)) + "." + (await sign(payload, secret));
}

export async function verifyToken(token, secret = DEMO_SECRET) {
  const parts = String(token || "").split(".");
  if (parts.length !== 2) return { valid: false, reason: "Malformed token" };
  let payload;
  try {
    payload = JSON.parse(fromBase64url(parts[0]));
  } catch {
    return { valid: false, reason: "Unreadable payload" };
  }
  const expected = await sign(payload, secret);
  if (expected !== parts[1]) return { valid: false, reason: "Signature does not match", payload };
  if (payload.expires && new Date(payload.expires) < new Date()) {
    return { valid: false, reason: "ID expired", payload };
  }
  return { valid: true, reason: "Signature and expiry are valid", payload };
}

export function matrixFor(text, size = 21) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  const rows = [];
  for (let y = 0; y < size; y += 1) {
    const row = [];
    for (let x = 0; x < size; x += 1) {
      const corner = (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
      const bit = Math.imul(hash ^ (x * 73856093) ^ (y * 19349663), 2654435761) >>> 0;
      row.push(corner ? (x + y) % 2 === 0 : bit % 3 !== 0);
    }
    rows.push(row);
  }
  return rows;
}
