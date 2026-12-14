"use client";
import { FormEvent, useState } from "react";

export default function OwnerLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/our-space/owner-unlock", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not unlock.");
      window.location.reload();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not unlock."); }
    finally { setBusy(false); }
  }
  return <main style={{ minHeight: "100vh", background: "#171614", color: "#f1e9df", display: "grid", placeItems: "center", padding: 24 }}>
    <form onSubmit={submit} style={{ width: "min(100%, 380px)", display: "grid", gap: 16 }}>
      <p style={{ color: "#b89a75", letterSpacing: ".18em", fontSize: 11 }}>PRIVATE · OWNER ONLY</p>
      <h1 style={{ fontFamily: "Georgia,serif", fontWeight: 400 }}>Your dashboard</h1>
      <label htmlFor="owner-password">Dashboard password</label>
      <input id="owner-password" type="password" inputMode="numeric" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required style={{ padding: 14, background: "#25221e", color: "#fff", border: "1px solid #66543d" }} />
      {error && <p role="alert" style={{color:"#d99b8b"}}>{error}</p>}
      <button disabled={busy} style={{ padding: 14, background: "#b89a75", color: "#171614", border: 0 }}>{busy ? "Unlocking…" : "Unlock dashboard"}</button>
    </form>
  </main>;
}
