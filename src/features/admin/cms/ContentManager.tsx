"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import ProductImages, { type ProductImageEntry } from "./ProductImages";
import {
  productFamily,
  productSlug,
  suggestedSpecs,
} from "@/lib/cms/product-fields";
import ObjectFields from "./ObjectFields";
import ArticleEditor from "./ArticleEditor";
import { HttpError } from "@/lib/http/errors";
import {
  parseProductInput,
  parseBlogInput,
  parseBrandInput,
  parseCategoryInput,
  parseResourceInput,
  parsePageInput,
  parseSettingsInput,
} from "@/lib/validation/admin";
import Link from "next/link";
import Image from "next/image";
import { createBrowserSupabaseClient } from "@/lib/cms/browser";
import {
  CONTENT_DEFINITIONS,
  type ContentEntity,
  type ContentField,
} from "./content-config";
import {
  cmsRequest,
  CmsRequestError,
  loadLookup,
  type CmsRecord,
  type ContentPage,
} from "./api";
import type { StaffRole } from "@/lib/auth/permissions";
import ActionIcon from "../components/ActionIcon";
import styles from "../Admin.module.css";
import css from "./Cms.module.css";

function formValue(field: ContentField, value: unknown): string {
  if (value === null || value === undefined) return String(field.default ?? "");
  if (field.type === "json") return JSON.stringify(value, null, 2);
  if (field.type === "lines")
    return Array.isArray(value) ? value.join("\n") : String(value);
  if (field.type === "date") return String(value).slice(0, 10);
  return String(value);
}

export default function ContentManager({
  entity,
  role,
}: {
  entity: ContentEntity;
  role: StaffRole;
}) {
  const definition = CONTENT_DEFINITIONS[entity];
  const itemName = {
    products: "product",
    brands: "brand",
    categories: "category",
    blog: "article",
    resources: "document",
    pages: "page",
    settings: "setting",
  }[entity];
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const editorHeading = useRef<HTMLHeadingElement>(null);
  const uploaded = useRef<string[]>([]);
  const [initialValues, setInitialValues] = useState<Record<string, string>>(
    {},
  );
  const [pendingFiles, setPendingFiles] = useState<Record<string, File[]>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [images, setImages] = useState<ProductImageEntry[]>([]);
  const fallbackSlug = useRef("");
  const [manualSlug, setManualSlug] = useState(false);
  const [lookupRevision, setLookupRevision] = useState(0);
  const previousSearch = useRef("");
  const [progress, setProgress] = useState("");
  const [records, setRecords] = useState<CmsRecord[]>([]);
  const [lookups, setLookups] = useState<Record<string, CmsRecord[]>>({});
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<{
    action: "open" | "unpublish" | "save";
    id?: string;
  } | null>(null);
  const busy = pending !== null;
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<CmsRecord | null | undefined>(
    undefined,
  );
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    const controller = new AbortController();
    const load = () => {
      cmsRequest<ContentPage>(
        `/api/admin/content/${entity}?view=summary&page=${page}&q=${encodeURIComponent(search)}`,
        { signal: controller.signal },
      )
        .then((result) => {
          setRecords(result.items);
          setTotal(result.total);
          setHasMore(result.hasMore);
          setLoading(false);
        })
        .catch((cause) => {
          if (!controller.signal.aborted) {
            setRecords([]);
            setLoading(false);
            setError(
              cause instanceof Error
                ? cause.message
                : "Unable to load content.",
            );
          }
        });
    };
    const typing = previousSearch.current !== search;
    previousSearch.current = search;
    const timer = typing ? setTimeout(load, 200) : undefined;
    if (!typing) load();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [entity, page, search, revision]);

  useEffect(() => {
    const controller = new AbortController();
    const needed = Array.from(
      new Set(
        definition.fields.flatMap((field) =>
          field.lookup ? [field.lookup] : [],
        ),
      ),
    );
    Promise.all(
      needed.map(
        async (name) =>
          [name, await loadLookup(name, controller.signal)] as const,
      ),
    )
      .then((entries) => {
        if (!controller.signal.aborted) setLookups(Object.fromEntries(entries));
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError("Related records could not load. Refresh before editing.");
      });
    return () => controller.abort();
  }, [definition, lookupRevision]);

  const dirty =
    editing !== undefined &&
    (JSON.stringify(values) !== JSON.stringify(initialValues) ||
      Object.keys(pendingFiles).length > 0 ||
      images.some((image) => typeof image !== "string"));
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const navigate = (event: MouseEvent) => {
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("a[href]")
          : null;
      if (
        !link ||
        link.target === "_blank" ||
        link.hasAttribute("download") ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      )
        return;
      const destination = new URL(link.href, window.location.href);
      if (
        destination.pathname === window.location.pathname &&
        destination.search === window.location.search
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      if (!window.confirm("Discard unsaved changes and leave this editor?"))
        return;
      void cleanupUploads()
        .then(() => {
          setEditing(undefined);
          setPendingFiles({});
          if (destination.origin === window.location.origin)
            router.push(
              destination.pathname + destination.search + destination.hash,
            );
          else window.location.assign(destination.href);
        })
        .catch(() =>
          setError(
            "Pending uploads could not be cleaned up. Retry before leaving.",
          ),
        );
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", navigate, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", navigate, true);
    };
  }, [dirty, router]);
  useEffect(() => {
    if (editing !== undefined) editorHeading.current?.focus();
  }, [editing]);

  useEffect(() => {
    const key = Object.keys(fieldErrors)[0];
    if (busy || !key) return;
    const wrapper = formRef.current?.querySelector<HTMLElement>(
      "#field-" + key,
    );
    if (!wrapper) return;
    for (
      let parent = wrapper.parentElement;
      parent;
      parent = parent.parentElement
    )
      if (parent instanceof HTMLDetailsElement) parent.open = true;
    const control = wrapper.matches("input,select,textarea")
      ? wrapper
      : wrapper.querySelector<HTMLElement>("input,textarea,button");
    control?.focus();
  }, [busy, fieldErrors]);
  async function cleanupUploads() {
    if (!uploaded.current.length) return;
    await cmsRequest("/api/admin/media", {
      method: "DELETE",
      body: JSON.stringify({ files: uploaded.current }),
    });
    uploaded.current = [];
  }
  async function discard() {
    if (dirty && !window.confirm("Discard unsaved changes?")) return false;
    try {
      await cleanupUploads();
      setPendingFiles({});
      return true;
    } catch {
      setError(
        "Pending uploads could not be cleaned up. Retry before closing.",
      );
      return false;
    }
  }
  const refresh = () => {
    setLoading(true);
    setRevision((value) => value + 1);
  };
  const openEditor = async (record: CmsRecord | null) => {
    if (!(await discard())) return;
    if (record) {
      setPending({ action: "open", id: record.id });
      try {
        record = await cmsRequest<CmsRecord>(
          "/api/admin/content/" + entity + "/" + record.id,
        );
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "Could not open the record.",
        );
        return;
      } finally {
        setPending(null);
      }
    }
    setEditing(record);
    if (entity === "products" && !record)
      fallbackSlug.current = "product-" + crypto.randomUUID().slice(0, 8);
    setManualSlug(Boolean(record));
    setImages(Array.isArray(record?.images) ? record.images : []);
    setError("");
    setNotice("");
    setFieldErrors({});
    const nextValues = Object.fromEntries(
      definition.fields.map((field) => [
        field.key,
        formValue(field, record?.[field.key]),
      ]),
    );
    setValues(nextValues);
    setInitialValues(nextValues);
  };
  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setPending({ action: "save" });
    setProgress("Saving record…");
    setFieldErrors({});
    setError("");
    try {
      const input: Record<string, unknown> = {};
      for (const field of definition.fields) {
        const value = values[field.key]?.trim() ?? "";
        if (field.type === "checkbox") input[field.key] = value === "true";
        else if (field.type === "lines")
          input[field.key] = value
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean);
        else if (field.type === "json") {
          try {
            input[field.key] = JSON.parse(value || "{}");
          } catch {
            throw new HttpError(
              400,
              "INVALID_INPUT",
              `Enter a valid JSON object for ${field.label}.`,
              { [field.key]: "Enter a valid JSON object." },
            );
          }
        } else if (!value && field.nullable) input[field.key] = null;
        else if (field.type === "number") input[field.key] = Number(value);
        else input[field.key] = value;
      }
      const parse = {
        products: parseProductInput,
        blog: parseBlogInput,
        brands: parseBrandInput,
        categories: parseCategoryInput,
        resources: parseResourceInput,
        pages: parsePageInput,
        settings: parseSettingsInput,
      }[entity];
      parse(input, !editing);
      if (entity === "products") {
        if (input.is_active && !editing?.is_active) {
          if (!values.short_description?.trim())
            throw new HttpError(
              400,
              "INVALID_INPUT",
              "Add a short overview before publishing.",
              {
                short_description:
                  "A short overview is required for publication.",
              },
            );
          for (const [field, lookup] of [
            ["brand_id", "brands"],
            ["category_id", "categories"],
          ]) {
            if (
              !lookups[lookup]?.find((row) => row.id === values[field])
                ?.is_active
            )
              throw new HttpError(
                400,
                "INVALID_INPUT",
                "Choose a published record.",
                {
                  [field]:
                    "Choose a published " +
                    (field === "brand_id" ? "brand." : "category."),
                },
              );
          }
        }
        const urls: string[] = [];
        for (const image of images) {
          if (typeof image === "string") urls.push(image);
          else {
            setProgress(
              "Uploading product photo " +
                (urls.length + 1) +
                " of " +
                images.length +
                "…",
            );
            urls.push(
              await upload(
                definition.fields.find((field) => field.key === "images")!,
                image,
              ),
            );
          }
        }
        input.images = urls;
      }
      for (const [key, files] of Object.entries(pendingFiles)) {
        const field = definition.fields.find((item) => item.key === key)!;
        setProgress(`Uploading ${field.label}…`);
        for (const file of files) {
          const url = await upload(field, file);
          input[key] =
            field.type === "lines" ? [...(input[key] as string[]), url] : url;
          if (entity === "resources" && key === "file_url")
            input.file_size_kb = Math.ceil(file.size / 1024);
        }
      }
      setProgress("Saving record…");
      await cmsRequest(
        `/api/admin/content/${entity}${editing ? `/${editing.id}${!editing[definition.publication] && input[definition.publication] !== true ? "?draft=1" : ""}` : ""}`,
        { method: editing ? "PATCH" : "POST", body: JSON.stringify(input) },
      );
      uploaded.current = [];
      setImages([]);
      if (entity === "categories") setLookupRevision((n) => n + 1);
      setPendingFiles({});
      setEditing(undefined);
      setNotice("Saved to the database.");
      refresh();
    } catch (cause) {
      const details =
        cause instanceof HttpError || cause instanceof CmsRequestError
          ? cause.fieldErrors || {}
          : {};
      if (
        details.slug &&
        !editing &&
        !manualSlug &&
        cause instanceof CmsRequestError &&
        cause.message === "This product URL already exists."
      ) {
        const alternate =
          (productSlug(values.title) || "product")
            .slice(0, 145)
            .replace(/-$/, "") +
          "-" +
          crypto.randomUUID().slice(0, 8);
        setValues((previous) => ({ ...previous, slug: alternate }));
        details.slug =
          "A different URL has been generated. Review it and save again.";
      }
      setFieldErrors(details);

      setError(
        cause instanceof Error
          ? cause.message
          : "Saving failed. Your changes are still in the form.",
      );
      try {
        await cleanupUploads();
      } catch {
        setError(
          "Saving was not confirmed and upload cleanup needs a retry. Keep this editor open and try again.",
        );
      }
    } finally {
      setPending(null);
    }
  }
  async function unpublish(record: CmsRecord) {
    if (
      !window.confirm(
        `Unpublish “${String(record[definition.nameField])}” from the website?`,
      )
    )
      return;
    setPending({ action: "unpublish", id: record.id });
    setNotice("");
    setError("");
    try {
      await cmsRequest(`/api/admin/content/${entity}/${record.id}`, {
        method: "DELETE",
      });
      setNotice("Unpublished. The record is retained as a draft.");
      refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unpublishing failed.");
    } finally {
      setPending(null);
    }
  }
  function stageFile(field: ContentField, file?: File) {
    if (!file || !field.upload) return;
    const allowed =
      field.upload === "images"
        ? ["image/jpeg", "image/png", "image/webp"]
        : ["application/pdf"];
    const limit = (field.upload === "images" ? 5 : 16) * 1024 * 1024;
    if (!allowed.includes(file.type) || file.size > limit) {
      setError(
        field.upload === "images"
          ? "Choose a JPG, PNG or WebP image up to 5 MB."
          : "Choose a PDF up to 16 MB.",
      );
      return;
    }
    if (
      field.type === "lines" &&
      (values[field.key] || "").split("\n").filter(Boolean).length +
        (pendingFiles[field.key]?.length || 0) >=
        20
    ) {
      setError(
        "A product can have up to 20 images. Remove an image before adding another.",
      );
      return;
    }
    setPendingFiles((previous) => ({
      ...previous,
      [field.key]:
        field.type === "lines"
          ? [...(previous[field.key] || []), file]
          : [file],
    }));
    setError("");
    setNotice(
      "File selected. It will upload privately when you save this record.",
    );
  }
  async function upload(field: ContentField, file: File) {
    const client = createBrowserSupabaseClient();
    const { data: identity, error: identityError } =
      await client.auth.getUser();
    if (identityError || !identity.user)
      throw new Error("Sign in again before uploading.");
    const extensions: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "application/pdf": "pdf",
    };
    const path = `${identity.user.id}/${crypto.randomUUID()}.${extensions[file.type]}`;
    const { error } = await client.storage
      .from(field.upload!)
      .upload(path, file, {
        upsert: false,
        contentType: file.type,
        cacheControl: "0",
      });
    if (error)
      throw new Error(
        "The upload failed. Check your session and file size, then retry.",
      );
    const url = `/api/media/${field.upload}/${path}`;
    uploaded.current.push(url);
    return url;
  }

  const categories = (lookups.categories || []).map((row) => ({
    id: row.id,
    slug: String(row.slug || ""),
    name: String(row.name || ""),
    parent_id: row.parent_id ? String(row.parent_id) : null,
  }));
  const kind = productFamily(
    categories.find((row) => row.id === values.category_id),
    categories,
  );
  const renderField = (field: ContentField) =>
    field.key === "images" && entity === "products" ? (
      <ProductImages
        key={field.key}
        entries={images}
        error={fieldErrors.images}
        onChange={(entries) => {
          setImages(entries);
          setValues((previous) => ({
            ...previous,
            images: entries
              .filter((e): e is string => typeof e === "string")
              .join("\n"),
          }));
        }}
      />
    ) : (
      <div
        key={field.key}
        className={`${styles.formGroup} ${field.type === "checkbox" ? css.checkboxField : ""} ${field.type === "textarea" || field.type === "json" || field.type === "lines" ? css.wide : ""}`}
      >
        {field.type !== "json" && (
          <label htmlFor={`field-${field.key}`} className={styles.formLabel}>
            {field.label}
            {field.required ? " (required)" : ""}
            {["volume_min", "volume_max"].includes(field.key)
              ? " (" + (values.volume_unit || "µL") + ")"
              : ""}
          </label>
        )}
        {field.type === "json" ? (
          <ObjectFields
            id={`field-${field.key}`}
            label={field.label}
            suggestions={
              entity === "products" && field.key === "specifications"
                ? suggestedSpecs[kind]
                : undefined
            }
            errorId={fieldErrors[field.key] ? "error-" + field.key : undefined}
            group={entity === "settings" ? values.key : undefined}
            value={values[field.key] || "{}"}
            onChange={(value) => setValues({ ...values, [field.key]: value })}
          />
        ) : field.type === "checkbox" ? (
          <input
            id={`field-${field.key}`}
            name={field.key}
            type="checkbox"
            checked={values[field.key] === "true"}
            disabled={field.key === definition.publication && role !== "admin"}
            onChange={(event) =>
              setValues({
                ...values,
                [field.key]: String(event.target.checked),
              })
            }
          />
        ) : field.type === "select" ? (
          <select
            disabled={
              entity === "settings" && Boolean(editing) && field.key === "key"
            }
            id={`field-${field.key}`}
            name={field.key}
            aria-invalid={Boolean(fieldErrors[field.key])}
            aria-describedby={
              [
                field.hint && "hint-" + field.key,
                fieldErrors[field.key] && "error-" + field.key,
              ]
                .filter(Boolean)
                .join(" ") || undefined
            }
            className={styles.field}
            required={field.required}
            value={values[field.key] || ""}
            onChange={(event) =>
              setValues({
                ...values,
                [field.key]: event.target.value,
                ...(entity === "settings" && field.key === "key"
                  ? { value: "{}" }
                  : {}),
              })
            }
          >
            <option value="">Choose…</option>
            {field.lookup
              ? (lookups[field.lookup] ?? [])
                  .filter(
                    (row) =>
                      field.key !== "parent_id" || row.id !== editing?.id,
                  )
                  .map((row) => (
                    <option key={row.id} value={row.id}>
                      {String(row.name)}
                      {row.is_active ? "" : " (draft)"}
                    </option>
                  ))
              : field.options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
          </select>
        ) : entity === "blog" && field.key === "content" ? (
          <ArticleEditor
            value={values.content || ""}
            invalid={Boolean(fieldErrors.content)}
            onChange={(content) =>
              setValues((previous) => ({ ...previous, content }))
            }
          />
        ) : ["textarea", "json", "lines"].includes(field.type || "") ? (
          <textarea
            id={`field-${field.key}`}
            name={field.key}
            aria-invalid={Boolean(fieldErrors[field.key])}
            aria-describedby={
              [
                field.hint && "hint-" + field.key,
                fieldErrors[field.key] && "error-" + field.key,
              ]
                .filter(Boolean)
                .join(" ") || undefined
            }
            className={`${styles.field} ${css.textarea}`}
            required={field.required}
            rows={5}
            value={values[field.key] || ""}
            onChange={(event) =>
              setValues({
                ...values,
                [field.key]: event.target.value,
              })
            }
          />
        ) : (
          <input
            id={`field-${field.key}`}
            name={field.key}
            aria-invalid={Boolean(fieldErrors[field.key])}
            aria-describedby={
              [
                field.hint && "hint-" + field.key,
                fieldErrors[field.key] && "error-" + field.key,
              ]
                .filter(Boolean)
                .join(" ") || undefined
            }
            className={styles.field}
            required={field.required}
            type={
              field.type === "number"
                ? "number"
                : field.type === "date"
                  ? "date"
                  : "text"
            }
            step={
              field.type === "number"
                ? ["channels", "sort_order"].includes(field.key)
                  ? 1
                  : "any"
                : undefined
            }
            min={field.type === "number" ? 0 : undefined}
            max={
              field.key === "channels"
                ? 384
                : ["sort_order", "volume_min", "volume_max"].includes(field.key)
                  ? 1000000
                  : undefined
            }
            readOnly={
              entity === "products" && field.key === "slug" && Boolean(editing)
            }
            value={values[field.key] || ""}
            onChange={(event) => {
              const value = event.target.value;
              if (entity === "products" && field.key === "slug")
                setManualSlug(Boolean(value));
              setValues((previous) => ({
                ...previous,
                [field.key]: value,
                ...(entity === "products" &&
                field.key === "title" &&
                !editing &&
                !manualSlug
                  ? {
                      slug:
                        productSlug(value) ||
                        (value.trim() ? fallbackSlug.current : ""),
                    }
                  : {}),
              }));
            }}
          />
        )}
        {fieldErrors[field.key] && (
          <p id={`error-${field.key}`} role="alert" className={css.fieldError}>
            {fieldErrors[field.key]}
          </p>
        )}
        {field.hint && (
          <small className={css.help} id={"hint-" + field.key}>
            {field.hint}
          </small>
        )}
        {field.upload && (
          <input
            aria-label={`Upload ${field.label}`}
            type="file"
            accept={
              field.upload === "images"
                ? "image/jpeg,image/png,image/webp"
                : "application/pdf"
            }
            onChange={(event) => {
              stageFile(field, event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        )}
        {field.upload && (
          <MediaPreview value={values[field.key] || ""} bucket={field.upload} />
        )}
        {pendingFiles[field.key]?.map((file, index) => (
          <div key={index} className={css.help}>
            {file.name} — selected for upload{" "}
            <button
              type="button"
              className="btn secondary"
              onClick={() =>
                setPendingFiles((previous) => {
                  const next = { ...previous };
                  const remaining = next[field.key].filter(
                    (_, i) => i !== index,
                  );
                  if (remaining.length) next[field.key] = remaining;
                  else delete next[field.key];
                  return next;
                })
              }
            >
              Remove selected file
            </button>
          </div>
        ))}
      </div>
    );
  const fieldsFor = (keys: string[]) =>
    keys.flatMap((key) => {
      const field = definition.fields.find((item) => item.key === key);
      return field ? [renderField(field)] : [];
    });
  const groups = [
    {
      label: "Technical details",
      fields: [
        "mechanism",
        ...(kind === "pipette"
          ? [
              "volume_min",
              "volume_max",
              "volume_unit",
              "channels",
              "is_autoclavable",
              "autoclave_type",
            ]
          : []),
        "specifications",
        "accuracy_tolerances",
      ],
    },
    {
      label: "Overview, features and applications",
      fields: ["description", "features", "applications"],
    },
    { label: "Datasheet", fields: ["datasheet_url"] },
    {
      label: "URL and search appearance",
      fields: ["slug", "meta_title", "meta_description"],
    },
    {
      label: "Homepage and display order",
      fields: ["is_featured", "sort_order"],
    },
  ];
  const readOnly =
    role !== "admin" && Boolean(editing?.[definition.publication]);
  return (
    <div className={styles.workspace}>
      <div className={styles.pageHead}>
        <div>
          <div className={styles.eyebrow}>Content management</div>
          <h1>{definition.title}</h1>
          <p className={styles.pageDesc}>
            {role === "admin"
              ? "Save drafts for review or publish changes to the website."
              : "Prepare and edit drafts for administrator review."}
          </p>
        </div>
        {editing === undefined && (
          <div className={styles.pageActions}>
            <button
              className="btn secondary"
              onClick={() => {
                setError("");
                refresh();
                setLookupRevision((n) => n + 1);
              }}
              disabled={busy || loading}
              aria-busy={loading}
            >
              <ActionIcon name="refresh" /> Refresh
            </button>
            <button
              className="btn primary"
              onClick={() => openEditor(null)}
              disabled={busy}
            >
              <ActionIcon name="add" /> Add {itemName}
            </button>
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className={css.error}>
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className={css.notice}>
          {notice}
        </p>
      )}
      {entity === "products" && editing === undefined && (
        <p className={css.help}>
          Create <Link href="/admin/brands">brands</Link> and{" "}
          <Link href="/admin/categories">categories</Link> before adding
          products.
        </p>
      )}
      {editing !== undefined ? (
        <form
          ref={formRef}
          className={`${styles.panel} ${css.editor}`}
          noValidate={entity === "products"}
          onSubmit={save}
        >
          <div className={css.editorHeader}>
            <h2 tabIndex={-1} ref={editorHeading}>
              {editing ? "Edit" : "New"} {itemName}
            </h2>
            {editing && entity !== "settings" && (
              <Link
                href={`/admin/preview/${entity}/${editing.id}`}
                target="_blank"
                className="btn secondary"
              >
                <ActionIcon name="preview" /> Preview saved {itemName}
              </Link>
            )}
          </div>
          {readOnly && (
            <p className={css.notice}>
              Published records require an administrator to edit. Editors can
              create and edit drafts.
            </p>
          )}
          <fieldset disabled={busy || readOnly} className={css.fieldset}>
            {entity === "products" ? (
              <>
                <div className={styles.formGrid}>
                  {fieldsFor([
                    "title",
                    "brand_id",
                    "category_id",
                    "model_number",
                    "short_description",
                    "images",
                  ])}
                </div>
                {groups.map((group) => (
                  <details className={css.fieldSection} key={group.label}>
                    <summary>{group.label}</summary>
                    <div className={styles.formGrid}>
                      {fieldsFor(group.fields)}
                    </div>
                    {group.fields.includes("slug") && (
                      <small>Product URL: /products/{values.slug}</small>
                    )}
                  </details>
                ))}
                {fieldsFor(["is_active"])}
                {!images.length && values.is_active === "true" && (
                  <small>
                    A primary photo is recommended for published products.
                  </small>
                )}
              </>
            ) : (
              <div className={styles.formGrid}>
                {definition.fields.map(renderField)}
              </div>
            )}
          </fieldset>
          <div className={css.formActions}>
            <button
              type="button"
              className="btn secondary"
              onClick={async () => {
                if (await discard()) setEditing(undefined);
              }}
              disabled={busy}
            >
              Close editor
            </button>
            {!readOnly && (
              <button
                className="btn primary"
                type="submit"
                disabled={busy}
                aria-busy={busy}
              >
                {!busy && <ActionIcon name="save" />}
                {busy
                  ? progress
                  : entity === "products"
                    ? values.is_active === "true"
                      ? editing?.is_active
                        ? "Save published product"
                        : "Publish product"
                      : "Save draft"
                    : entity === "blog"
                      ? values.is_published === "true"
                        ? editing?.is_published
                          ? "Save published article"
                          : "Publish article"
                        : "Save draft"
                      : "Save " + itemName}
              </button>
            )}
          </div>
        </form>
      ) : (
        <>
          <div className={css.listToolbar}>
            <label>
              Search{" "}
              <input
                className={styles.field}
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                  setLoading(true);
                  setError("");
                }}
              />
            </label>
            <span role="status">
              {loading
                ? "Loading…"
                : `${total} ${total === 1 ? "record" : "records"}`}
            </span>
          </div>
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
                          onClick={() => openEditor(record)}
                          disabled={busy || loading}
                          aria-busy={
                            pending?.action === "open" &&
                            pending.id === record.id
                          }
                        >
                          <ActionIcon name="edit" />
                          {pending?.action === "open" &&
                          pending.id === record.id
                            ? "Opening…"
                            : role !== "admin" && record[definition.publication]
                              ? "View"
                              : "Edit"}
                        </button>
                        {role === "admin" &&
                          record[definition.publication] === true && (
                            <button
                              className="btn secondary small"
                              onClick={() => void unpublish(record)}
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
              onClick={() => {
                setPage(page - 1);
                setLoading(true);
              }}
            >
              Previous
            </button>
            <span>Page {page}</span>
            <button
              className="btn secondary"
              disabled={!hasMore || loading || busy}
              onClick={() => {
                setPage(page + 1);
                setLoading(true);
              }}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function MediaPreview({
  value,
  bucket,
}: {
  value: string;
  bucket: "images" | "documents";
}) {
  const urls = value.split("\n").filter(Boolean);
  return (
    <div className={css.mediaPreviews}>
      {urls.map((url) => {
        const prefix = `/api/media/${bucket}/`;
        const href = url.startsWith(prefix)
          ? `/api/admin/media?bucket=${bucket}&path=${encodeURIComponent(url.slice(prefix.length))}`
          : url;
        if (!/^(?:\/(?!\/)|https:\/\/)/.test(href)) return null;
        return (
          <a key={url} href={href} target="_blank" rel="noopener noreferrer">
            {bucket === "images" ? (
              <Image
                unoptimized
                src={href}
                alt="Uploaded image preview"
                width={120}
                height={90}
              />
            ) : (
              "Open PDF"
            )}
          </a>
        );
      })}
    </div>
  );
}
