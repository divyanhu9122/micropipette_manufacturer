import ActionIcon from "../components/ActionIcon";
import styles from "../Admin.module.css";
import type { CmsRecord } from "./api";
import css from "./Cms.module.css";
import type { ContentDefinition } from "./content-config";

export type PendingAction = {
  action: "open" | "unpublish" | "save";
  id?: string;
};

export default function ContentTable({
  records,
  definition,
  isAdmin,
  loading,
  pending,
  onOpen,
  onUnpublish,
  page,
  hasMore,
  onPageChange,
}: {
  records: CmsRecord[];
  definition: ContentDefinition;
  isAdmin: boolean;
  loading: boolean;
  pending: PendingAction | null;
  onOpen: (record: CmsRecord) => void;
  onUnpublish: (record: CmsRecord) => void;
  page: number;
  hasMore: boolean;
  onPageChange: (page: number) => void;
}) {
  const busy = pending !== null;
  return (
    <>
      <div className={`${styles.panel} ${styles.tableWrap}`}>
        <table className={`${styles.dataTable} ${css.contentTable}`}>
          <thead>
            <tr>
              <th>Name</th>
              <th>State</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id}>
                <td id={"record-" + record.id}>
                  {String(record[definition.nameField] ?? "Untitled")}
                </td>
                <td>
                  <span
                    className={`${styles.status} ${record[definition.publication] ? styles.statusPublished : styles.statusDraft}`}
                  >
                    {record[definition.publication] ? "Published" : "Draft"}
                  </span>
                </td>
                <td>
                  <div
                    className={css.rowActions}
                    role="group"
                    aria-labelledby={"record-" + record.id}
                  >
                    <button
                      className="btn secondary small"
                      onClick={() => onOpen(record)}
                      disabled={busy || loading}
                      aria-busy={
                        pending?.action === "open" && pending.id === record.id
                      }
                    >
                      <ActionIcon name="edit" />
                      {pending?.action === "open" && pending.id === record.id
                        ? "Opening…"
                        : !isAdmin && record[definition.publication]
                          ? "View"
                          : "Edit"}
                    </button>
                    {isAdmin && record[definition.publication] === true && (
                      <button
                        className="btn secondary small"
                        onClick={() => onUnpublish(record)}
                        disabled={busy || loading}
                        data-intent="withdraw"
                        aria-busy={
                          pending?.action === "unpublish" &&
                          pending.id === record.id
                        }
                      >
                        {pending?.action === "unpublish" &&
                        pending.id === record.id
                          ? "Working…"
                          : "Unpublish"}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!records.length && (
              <tr>
                <td colSpan={3}>
                  {loading ? "Loading…" : "No records found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className={css.pagination}>
        <button
          className="btn secondary"
          disabled={page <= 1 || loading || busy}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <span>Page {page}</span>
        <button
          className="btn secondary"
          disabled={!hasMore || loading || busy}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </>
  );
}
