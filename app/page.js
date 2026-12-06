"use client";

import { useState } from "react";
import { createToken, matrixFor, verifyToken } from "@/lib/logic";

function Matrix({ text }) {
  const rows = matrixFor(text || "empty");
  const size = 8;
  return (
    <svg width="210" height="210" viewBox={"0 0 " + rows.length * size + " " + rows.length * size} role="img" aria-label="Verification matrix">
      {rows.map((row, y) => row.map((on, x) => on ? <rect key={x + "-" + y} x={x * size} y={y * size} width={size} height={size} fill="#0b0f14" /> : null))}
    </svg>
  );
}

export default function Page() {
  const [form, setForm] = useState({ name: "Aline Uwase", id: "1199870012345678", dob: "1998-04-12", expires: "2028-12-31" });
  const [token, setToken] = useState("");
  const [result, setResult] = useState(null);
  const [candidate, setCandidate] = useState("");
  const [busy, setBusy] = useState(false);

  async function make(event) {
    event.preventDefault();
    setBusy(true);
    const next = await createToken(form);
    setToken(next);
    setCandidate(next);
    setBusy(false);
    setResult(null);
  }

  async function check(event) {
    event.preventDefault();
    setBusy(true);
    setResult(await verifyToken(candidate.trim()));
    setBusy(false);
  }

  return (
    <div>
      <header className="top"><span className="brand">Digital ID</span><nav><a href="#create">Create</a><a href="#verify">Verify</a></nav></header>
      <main className="wrap">
        <h1>Signed digital ID</h1>
        <p className="muted">HMAC-SHA-256 signing in the browser. Nothing is uploaded.</p>
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(310px,1fr))" }}>
          <form className="card" id="create" onSubmit={make}>
            <h2>Create an ID</h2>
            <label>Full name</label><input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            <label>ID number</label><input value={form.id} onChange={(event) => setForm({ ...form, id: event.target.value })} required />
            <label>Date of birth</label><input type="date" value={form.dob} onChange={(event) => setForm({ ...form, dob: event.target.value })} />
            <label>Expires</label><input type="date" value={form.expires} onChange={(event) => setForm({ ...form, expires: event.target.value })} />
            <button type="submit" style={{ marginTop: 14 }} disabled={busy}>{busy ? "Signing..." : "Sign ID"}</button>
            {token ? (
              <div style={{ marginTop: 16 }}>
                <div className="toolbar"><h2 style={{ margin: 0 }}>Token</h2><span className="badge ok">signed</span></div>
                <textarea readOnly rows={4} value={token} />
              </div>
            ) : null}
          </form>

          <div className="card">
            <h2>Verification code</h2>
            <div style={{ background: "#fff", display: "inline-block", padding: 10, borderRadius: 10 }}><Matrix text={token} /></div>
            <p className="muted">A deterministic matrix for this token. It is a visual check, not a scannable QR standard.</p>
          </div>
        </div>

        <form className="card" id="verify" onSubmit={check}>
          <h2>Verify a token</h2>
          <label>Paste a token</label>
          <textarea rows={4} value={candidate} onChange={(event) => setCandidate(event.target.value)} />
          <button type="submit" style={{ marginTop: 12 }} disabled={busy}>Verify</button>
          {result ? (
            <div className={"card " + (result.valid ? "" : "")} style={{ marginTop: 14, borderColor: result.valid ? "#1f6f4a" : "#8a2f2f" }}>
              <strong className={result.valid ? "green" : "red"}>{result.valid ? "Valid ID" : "Rejected"}</strong>
              <p className="muted">{result.reason}</p>
              {result.payload ? <p className="muted">{result.payload.name} - {result.payload.id}</p> : null}
            </div>
          ) : null}
        </form>
      </main>
      <footer>Project #85 - Built by Manzi</footer>
    </div>
  );
}
