"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { StaffIdentity } from "@/lib/auth/authorize";
import { createBrowserSupabaseClient } from "@/lib/cms/browser";
import ActionIcon from "./ActionIcon";
import styles from "../Admin.module.css";

interface AdminTopbarProps {
  staff: StaffIdentity;
  title: string;
  contextText?: string;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

export default function AdminTopbar({
  staff,
  title,
  contextText = "Micropipette Central Management",
  onToggleSidebar,
  sidebarOpen,
}: AdminTopbarProps) {
  const router = useRouter();
  const [signOutError, setSignOutError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  async function signOut() {
    setSigningOut(true);
    setSignOutError("");
    try {
      const { error } = await createBrowserSupabaseClient().auth.signOut({
        scope: "local",
      });
      if (error) throw error;
      router.replace("/staff/login");
      router.refresh();
    } catch {
      setSigningOut(false);
      setSignOutError("Sign-out failed. Please try again.");
    }
  }
  return (
    <header className={styles.topbar}>
      <div className={styles.topbarLeft}>
        <button
          type="button"
          className={styles.menuToggle}
          onClick={onToggleSidebar}
          id="admin-menu-toggle"
          aria-expanded={sidebarOpen}
          aria-controls="admin-navigation"
          aria-label="Toggle navigation menu"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div>
          <div className={styles.topTitle}>{title}</div>
          <div className={styles.topContext}>{contextText}</div>
        </div>
      </div>

      <div className={styles.topbarRight}>
        <div className={styles.profile}>
          <div className={styles.avatar} title={staff.email}>
            {staff.email.slice(0, 2).toUpperCase()}
          </div>
          <div className={styles.profileInfo}>
            <strong title={staff.email}>{staff.email}</strong>
            <span>{staff.role}</span>
          </div>
        </div>
        <button
          className="btn secondary"
          type="button"
          onClick={signOut}
          disabled={signingOut}
          aria-busy={signingOut}
        >
          <ActionIcon name="signOut" />
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
      {signOutError && (
        <span className={styles.signOutError} role="alert">
          {signOutError}
        </span>
      )}
    </header>
  );
}
