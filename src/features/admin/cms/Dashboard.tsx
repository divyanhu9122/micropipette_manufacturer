import Link from "next/link";
import { requireStaffPage } from "@/lib/auth/page";
import { notificationConfig } from "@/lib/enquiries/notifications";
import ActionIcon from "../components/ActionIcon";
import styles from "../Admin.module.css";
import css from "./Cms.module.css";
export default async function Dashboard() {
  const { client, staff } = await requireStaffPage("staff:manage");
  const tables = [
    "products",
    "brands",
    "categories",
    "blog_articles",
    "resources",
    "enquiries",
  ];
  const [counts, contact, audit, notifications] = await Promise.all([
    client.rpc("staff_catalogue_counts"),
    client
      .from("settings")
      .select("value")
      .eq("key", "contact")
      .eq("is_public", true)
      .maybeSingle(),
    client
      .from("audit_events")
      .select("id,table_name,operation,record_id,actor_id,created_at")
      .order("created_at", { ascending: false })
      .limit(15),
    client.rpc("staff_notification_status"),
  ]);
  const recordNames = new Map<string, string>();
  const sections: Record<string, { path: string; name: string }> = {
    products: { path: "products", name: "title" },
    brands: { path: "brands", name: "name" },
    categories: { path: "categories", name: "name" },
    blog_articles: { path: "blog", name: "title" },
    resources: { path: "resources", name: "title" },
    pages: { path: "pages", name: "title" },
    banners: { path: "banners", name: "title" },
    settings: { path: "settings", name: "key" },
    enquiries: { path: "enquiries", name: "enquiry_id" },
  };
  await Promise.all(
    Object.entries(sections).map(async ([table, section]) => {
      const ids =
        audit.data
          ?.filter((event) => event.table_name === table)
          .map((event) => event.record_id) || [];
      if (!ids.length) return;
      const { data } = await client
        .from(table)
        .select(`id,${section.name}`)
        .in("id", ids);
      for (const row of data || []) {
        const record = row as unknown as Record<string, string>;
        recordNames.set(`${table}:${record.id}`, record[section.name]);
      }
    }),
  );
  type Counts = { section: string; total: number; published: number | null };
  const byTable = new Map(
    (counts.data as Counts[] | null)?.map((row) => [row.section, row]),
  );
  const failed = Boolean(counts.error || audit.error || contact.error);
  const queue = notifications.error
    ? null
    : (notifications.data?.[0] as
        | {
            pending: number;
            exhausted: number;
            accepted: number;
            oldest_pending_at: string | null;
          }
        | undefined);
  const alertsConfigured = Boolean(notificationConfig());
  const productCount = byTable.get("products")?.published;
  const documentCount = byTable.get("resources")?.published;
  return (
    <div className={styles.workspace}>
      <div className={styles.pageHead}>
        <div>
          <div className={styles.eyebrow}>Operations</div>
          <h1>Dashboard</h1>
          <p className={styles.pageDesc}>
            Current catalogue and enquiry activity.
          </p>
        </div>
        <Link className="btn primary" href="/admin/enquiries">
          Review enquiries <ActionIcon name="next" />
        </Link>
      </div>
      {failed && (
        <p role="alert" className={css.error}>
          Some dashboard data could not load. Refresh to try again.
        </p>
      )}
      <section
        className={`${styles.panel} ${styles.panelBody}`}
        aria-labelledby="notification-heading"
      >
        <h2 id="notification-heading">Enquiry email alerts</h2>
        <p>
          {alertsConfigured
            ? "Email sending is configured. Provider acceptance does not confirm inbox delivery."
            : "Email alerts are off. Review saved enquiries here until a sender is configured."}
        </p>
        {queue ? (
          <>
            <p>
              Waiting to send {queue.pending} · Needs attention{" "}
              {queue.exhausted} · Accepted by provider {queue.accepted}
            </p>
            {queue.oldest_pending_at && (
              <p>
                Oldest unfinished alert received{" "}
                {new Date(queue.oldest_pending_at).toLocaleString("en-GB", {
                  timeZone: "Asia/Kolkata",
                })}{" "}
                IST.
              </p>
            )}
            {Number(queue.exhausted) > 0 && (
              <p role="alert" className={css.error}>
                Some alerts reached the retry limit. Review those enquiries and
                investigate delivery before retrying.
              </p>
            )}
          </>
        ) : (
          <p role="status">
            Queue status is unavailable. Enquiries can still be reviewed.
          </p>
        )}
      </section>
      <div className={styles.kpis}>
        {tables.map((table) => {
          const row = byTable.get(table);
          return (
            <Link
              className={styles.kpi}
              key={table}
              href={`/admin/${sections[table].path}`}
            >
              <div className={styles.kpiLabel}>
                {table === "blog_articles"
                  ? "Articles"
                  : table === "resources"
                    ? "Documents"
                    : table[0].toUpperCase() + table.slice(1)}
                <span aria-hidden="true">→</span>
              </div>
              {row ? (
                <>
                  <div className={styles.kpiValue}>{row.total}</div>
                  <small>
                    {row.published !== null
                      ? `${row.published} published · ${row.total - row.published} ${row.total - row.published === 1 ? "draft" : "drafts"}`
                      : "All requests"}
                  </small>
                </>
              ) : (
                <small>Count unavailable</small>
              )}
            </Link>
          );
        })}
      </div>
      <section className={css.readiness} aria-labelledby="readiness-title">
        <h2 id="readiness-title">Website checks</h2>
        <p className={alertsConfigured ? css.notice : css.warning}>
          <strong>
            {alertsConfigured
              ? "Email alerts configured."
              : "Email alerts are off."}
          </strong>{" "}
          {alertsConfigured
            ? "You can also review requests in Enquiries."
            : "Add a sending provider to receive alerts. New requests are saved in Enquiries."}
        </p>
        <ul>
          <li>
            <Link href="/admin/products">Products</Link> —{" "}
            {productCount == null
              ? "Publication count unavailable."
              : productCount
                ? "Review photos and specifications for published products."
                : "Publish your first product."}
          </li>
          <li>
            <Link href="/admin/resources">Documents</Link> —{" "}
            {documentCount == null
              ? "Publication count unavailable."
              : documentCount
                ? "Check the published PDF links."
                : "Upload and publish approved PDFs."}
          </li>
          <li>
            <Link href="/admin/settings">Contact details</Link> —{" "}
            {contact.error
              ? "Settings unavailable."
              : contact.data?.value?.email || contact.data?.value?.phone
                ? "Public contact details are set."
                : "Add a public email address or phone number."}
          </li>
        </ul>
      </section>
      <div className={styles.pageActions}>
        <Link className="btn secondary" href="/admin/pages">
          Edit website pages
        </Link>
        <Link className="btn secondary" href="/admin/staff">
          Manage staff
        </Link>
      </div>
      <article className={`${styles.panel} ${css.activity}`}>
        <div className={styles.panelHead}>
          <h2>Recent changes</h2>
        </div>
        <div
          className={styles.tableWrap}
          role="region"
          aria-label="Recent changes"
          tabIndex={0}
        >
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>Section</th>
                <th>Action</th>
                <th>Record</th>
                <th>Changed by</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {audit.data?.map((event) => (
                <tr key={event.id}>
                  <td>{event.table_name.replaceAll("_", " ")}</td>
                  <td>{event.operation}</td>
                  <td>
                    {sections[event.table_name] ? (
                      <Link href={`/admin/${sections[event.table_name].path}`}>
                        {recordNames.get(
                          `${event.table_name}:${event.record_id}`,
                        ) || event.record_id}
                      </Link>
                    ) : (
                      event.record_id
                    )}
                  </td>
                  <td>
                    {event.actor_id === staff.id
                      ? staff.email
                      : event.actor_id || "System"}
                  </td>
                  <td>
                    {new Date(event.created_at).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}
                  </td>
                </tr>
              ))}
              {!audit.data?.length && (
                <tr>
                  <td colSpan={5}>No changes recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
}
