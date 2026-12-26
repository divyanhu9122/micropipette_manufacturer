"use client";
import { useEffect, useState, type FormEvent } from "react";
import { cmsRequest } from "./api";
import type { StaffRole } from "@/lib/auth/permissions";
import styles from "../Admin.module.css";
import css from "./Cms.module.css";
type Member = {
  user_id: string;
  email: string | null;
  role: StaffRole;
  is_active: boolean;
};
export default function StaffManager({
  currentEmail,
}: {
  currentEmail: string;
}) {
  const [members, setMembers] = useState<Member[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("editor");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState<string | null>(null);
  const [savedId, setSavedId] = useState("");
  const busy = pending !== null;
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    cmsRequest<{ items: Member[]; hasMore: boolean }>(
      `/api/admin/staff?page=${page}`,
      { signal: controller.signal },
    )
      .then((result) => {
        setMembers(result.items);
        setHasMore(result.hasMore);
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error ? cause.message : "Staff could not load.",
          );
      });
    return () => controller.abort();
  }, [page, revision]);
  async function create(event: FormEvent) {
    event.preventDefault();
    setPending("create");
    setError("");
    setLink("");
    setNotice("");
    try {
      const result = await cmsRequest<{
        onboardingUrl: string;
        existingMember: boolean;
        member: Member;
      }>("/api/admin/staff", {
        method: "POST",
        body: JSON.stringify({ email, role }),
      });
      setLink(result.onboardingUrl);
      if (result.existingMember)
        setNotice(
          `${result.member.email || "This person"} is already on your staff. Their role is still ${result.member.role}. This link only sets a new password.`,
        );
      setEmail("");
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Account setup failed.",
      );
    } finally {
      setPending(null);
    }
  }
  async function save(member: Member) {
    setPending(member.user_id);
    setSavedId("");
    setError("");
    try {
      await cmsRequest(`/api/admin/staff/${member.user_id}`, {
        method: "PATCH",
        body: JSON.stringify({
          role: member.role,
          is_active: member.is_active,
        }),
      });
      setSavedId(member.user_id);
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Access could not be updated.",
      );
    } finally {
      setPending(null);
    }
  }
  return (
    <div className={styles.workspace}>
      <div className={styles.pageHead}>
        <div>
          <div className={styles.eyebrow}>Administration</div>
          <h1>Staff access</h1>
          <p className={styles.pageDesc}>
            Admins publish and manage access. Editors prepare drafts. Sales
            manage enquiries. Every staff member must use an authenticator.
          </p>
        </div>
      </div>
      {error && (
        <p role="alert" className={css.error}>
          {error}
        </p>
      )}
      <form
        onSubmit={create}
        className={`${styles.panel} ${css.editor} ${css.form}`}
      >
        <h2>Create or restore staff access</h2>
        <label>
          Email
          <input
            className={styles.field}
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label>
          Role
          <select
            className={styles.field}
            value={role}
            onChange={(event) => setRole(event.target.value as StaffRole)}
          >
            {["admin", "editor", "sales"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <button
          className="btn primary"
          disabled={busy}
          aria-busy={pending === "create"}
        >
          {pending === "create" ? "Preparing…" : "Create private access link"}
        </button>
        <p className={css.help}>
          No email is sent. Share the one-time link privately with this staff
          member. Someone already on your staff gets a link for a new password.
          Their role does not change. Use the list below to change it.
        </p>
        {notice && (
          <p role="status" className={css.help}>
            {notice}
          </p>
        )}
        {link && (
          <label>
            Private one-time link
            <textarea className={styles.field} readOnly value={link} rows={3} />
          </label>
        )}
      </form>
      <div
        role="region"
        aria-label="Staff members"
        tabIndex={0}
        className={`${styles.panel} ${styles.tableWrap} ${css.activity}`}
      >
        <table className={styles.dataTable + " " + css.staffTable}>
          <thead>
            <tr>
              <th>Staff member</th>
              <th>Role</th>
              <th>Active</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.user_id}>
                <td>{member.email || "Staff account"}</td>
                <td>
                  <span className={css.mobileLabel} aria-hidden="true">
                    Role
                  </span>
                  <select
                    className={styles.field}
                    aria-label={`Role for ${member.email || "staff"}`}
                    disabled={
                      busy ||
                      member.email?.toLowerCase() === currentEmail.toLowerCase()
                    }
                    value={member.role}
                    onChange={(event) => {
                      setSavedId("");
                      setMembers((values) =>
                        values.map((item) =>
                          item.user_id === member.user_id
                            ? { ...item, role: event.target.value as StaffRole }
                            : item,
                        ),
                      );
                    }}
                  >
                    {["admin", "editor", "sales"].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <label className={css.activeAccess}>
                    <span className={css.mobileLabel}>Active</span>
                    <input
                      aria-label={`Active access for ${member.email || "staff"}`}
                      type="checkbox"
                      disabled={
                        busy ||
                        member.email?.toLowerCase() ===
                          currentEmail.toLowerCase()
                      }
                      checked={member.is_active}
                      onChange={(event) => {
                        setSavedId("");
                        setMembers((values) =>
                          values.map((item) =>
                            item.user_id === member.user_id
                              ? { ...item, is_active: event.target.checked }
                              : item,
                          ),
                        );
                      }}
                    />
                  </label>
                </td>
                <td>
                  {member.email?.toLowerCase() ===
                  currentEmail.toLowerCase() ? (
                    "Your account"
                  ) : (
                    <div className={css.accessActions}>
                      {savedId === member.user_id && (
                        <span role="status">Saved</span>
                      )}
                      <button
                        className="btn secondary small"
                        aria-busy={pending === member.user_id}
                        disabled={busy}
                        onClick={() => void save(member)}
                      >
                        {pending === member.user_id ? "Saving…" : "Save access"}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={css.pagination}>
        <button
          className="btn secondary"
          disabled={page <= 1 || busy}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </button>
        <span>Page {page}</span>
        <button
          className="btn secondary"
          disabled={!hasMore || busy}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
