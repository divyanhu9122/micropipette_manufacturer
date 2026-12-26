"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/cms/browser";
import styles from "./StaffSignIn.module.css";
export default function SetPassword({ factorId = "" }: { factorId?: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [code, setCode] = useState("");
  const [needsCode, setNeedsCode] = useState(Boolean(factorId));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(event: FormEvent) {
    event.preventDefault();
    if (password.length < 12 || password !== confirmation) {
      setError(
        "Choose a password of at least 12 characters and enter it twice.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      const client = createBrowserSupabaseClient();
      // Supabase refuses a new password until an enrolled authenticator is verified.
      if (needsCode) {
        const verified = await client.auth.mfa.challengeAndVerify({
          factorId,
          code: code.trim(),
        });
        setCode("");
        if (verified.error)
          throw new Error(
            "That code could not be verified. Enter a new code from your authenticator.",
          );
        setNeedsCode(false);
      }
      const { error } = await client.auth.updateUser({ password });
      if (error)
        throw new Error(
          "The password could not be saved. Try a stronger password or request a fresh recovery link.",
        );
      setPassword("");
      setConfirmation("");
      router.replace("/staff/login");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Saving failed.");
      setBusy(false);
    }
  }
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1>Choose your password</h1>
        <p>
          Use at least 12 characters.{" "}
          {needsCode && "Then enter the code from your authenticator app."}
          {!factorId && "You will also need an authenticator for staff access."}
        </p>
        {error && <p role="alert">{error}</p>}
        <form onSubmit={save} style={{ display: "grid", gap: 16 }}>
          <label>
            New password
            <input
              required
              className="field"
              type="password"
              minLength={12}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <label>
            Confirm password
            <input
              required
              className="field"
              type="password"
              minLength={12}
              autoComplete="new-password"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
            />
          </label>
          {needsCode && (
            <label>
              Six-digit code
              <input
                required
                className="field"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(event) =>
                  setCode(event.target.value.replace(/\D/g, ""))
                }
              />
            </label>
          )}
          <button className="btn primary" disabled={busy}>
            {busy ? "Saving…" : "Save password"}
          </button>
        </form>
      </section>
    </main>
  );
}
