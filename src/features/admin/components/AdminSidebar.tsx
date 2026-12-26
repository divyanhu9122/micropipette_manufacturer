"use client";

import { useDialog } from "@/components/ui/use-dialog";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import styles from "../Admin.module.css";
import {
  hasPermission,
  permissionForAdminPath,
  type StaffRole,
} from "@/lib/auth/permissions";

const navigation = [
  {
    label: "Operations",
    links: [
      {
        href: "/admin",
        label: "Dashboard",
        id: "admin-nav-dashboard",
        icon: (
          <svg viewBox="0 0 24 24">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
          </svg>
        ),
      },
      {
        href: "/admin/enquiries",
        label: "Enquiries & quotes",
        id: "admin-nav-enquiries",
        icon: (
          <svg viewBox="0 0 24 24">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
          </svg>
        ),
      },
    ],
  },
  {
    label: "Catalogue & content",
    links: [
      {
        href: "/admin/products",
        label: "Products",
        id: "admin-nav-products",
        icon: (
          <svg viewBox="0 0 24 24">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </svg>
        ),
      },
      {
        href: "/admin/categories",
        label: "Categories",
        id: "admin-nav-categories",
        icon: (
          <svg viewBox="0 0 24 24">
            <line x1="8" y1="6" x2="21" y2="6" />
            <line x1="8" y1="12" x2="21" y2="12" />
            <line x1="8" y1="18" x2="21" y2="18" />
            <line x1="3" y1="6" x2="3.01" y2="6" />
            <line x1="3" y1="12" x2="3.01" y2="12" />
            <line x1="3" y1="18" x2="3.01" y2="18" />
          </svg>
        ),
      },
      {
        href: "/admin/brands",
        label: "Brands",
        id: "admin-nav-brands",
        icon: (
          <svg viewBox="0 0 24 24">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        ),
      },
      {
        href: "/admin/blog",
        label: "Articles",
        id: "admin-nav-blog",
        icon: (
          <svg viewBox="0 0 24 24">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        ),
      },
      {
        href: "/admin/resources",
        label: "Documents",
        id: "admin-nav-resources",
        icon: (
          <svg viewBox="0 0 24 24">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        ),
      },
      {
        href: "/admin/banners",
        label: "Home page banners",
        id: "admin-nav-banners",
        icon: (
          <svg viewBox="0 0 24 24">
            <rect x="2" y="5" width="20" height="11" rx="2" />
            <path d="m6 16 4-5 3 3 2-2 4 4M8 20h.01M12 20h.01M16 20h.01" />
          </svg>
        ),
      },
      {
        href: "/admin/pages",
        label: "Website pages",
        id: "admin-nav-pages",
        icon: (
          <svg viewBox="0 0 24 24">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M3 9h18M8 9v11" />
          </svg>
        ),
      },
    ],
  },
  {
    label: "Workspace",
    links: [
      {
        href: "/admin/staff",
        label: "Staff access",
        id: "admin-nav-staff",
        icon: (
          <svg viewBox="0 0 24 24">
            <circle cx="9" cy="8" r="4" />
            <path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m1-17a4 4 0 0 1 0 8m2 2a5 5 0 0 1 3 5v2" />
          </svg>
        ),
      },
      {
        href: "/admin/settings",
        label: "Settings",
        id: "admin-nav-settings",
        icon: (
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        ),
      },
      {
        href: "/",
        label: "View public site",
        id: "admin-nav-public-site",
        icon: (
          <svg viewBox="0 0 24 24">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        ),
      },
    ],
  },
];

interface AdminSidebarProps {
  role: StaffRole;
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({
  isOpen,
  onClose,
  role,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const drawer = useDialog<HTMLDivElement>(isOpen, onClose);

  const isNavActive = (href: string) => {
    if (href === "/admin") {
      return pathname === "/admin";
    }
    return pathname?.startsWith(href);
  };

  return (
    <div
      className={styles.navLayer}
      ref={drawer}
      role={isOpen ? "dialog" : undefined}
      aria-modal={isOpen || undefined}
      aria-label={isOpen ? "Staff navigation" : undefined}
    >
      {/* Mobile Backdrop */}
      <div
        className={`${styles.modalOverlay} ${isOpen ? styles.modalOverlayOpen : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="admin-navigation"
        className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ""}`}
        aria-label="Admin navigation"
      >
        {isOpen && (
          <button
            type="button"
            className={styles.drawerClose}
            onClick={onClose}
          >
            Close menu
          </button>
        )}
        <div className={styles.brand}>
          <Image
            className={styles.brandLogo}
            src="/images/brand/micropipette-manufacturer-logo.png"
            alt="Micropipette Manufacturer"
            width={200}
            height={44}
          />
        </div>

        <div className={styles.sideScroll}>
          {navigation.map((group) => {
            const links = group.links.filter(({ href }) => {
              if (href === "/") return true;
              if (href === "/admin") return role === "admin";
              return hasPermission(role, permissionForAdminPath(href));
            });
            if (!links.length) return null;
            return (
              <nav
                className={styles.nav}
                aria-label={group.label}
                key={group.label}
              >
                <div className={styles.navLabel}>{group.label}</div>
                {links.map(({ href, label, id, icon }) => {
                  const current = href !== "/" && isNavActive(href);
                  return (
                    <Link
                      key={href}
                      id={id}
                      href={href}
                      aria-current={current ? "page" : undefined}
                      className={`${styles.navBtn} ${current ? styles.navBtnActive : ""}`}
                      target={href === "/" ? "_blank" : undefined}
                      rel={href === "/" ? "noopener noreferrer" : undefined}
                      onClick={onClose}
                    >
                      <span className={styles.navIcon} aria-hidden="true">
                        {icon}
                      </span>
                      <span className={styles.navText}>{label}</span>
                    </Link>
                  );
                })}
              </nav>
            );
          })}
        </div>

        <div className={styles.sideFoot}>
          <strong>Staff workspace</strong>
          <span>Catalogue and enquiries</span>
        </div>
      </aside>
    </div>
  );
}
