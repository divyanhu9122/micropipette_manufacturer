"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import css from "./ArticleEditor.module.css";

const ArticleBody = dynamic(() => import("@/features/blog/ArticleBody"), {
  loading: () => <p role="status">Preparing preview…</p>,
});

const actions = [
  ["Heading", "## ", "Section title", "", true],
  ["Bold", "**", "Important text", "**"],
  ["Italic", "*", "Emphasis", "*"],
  ["List", "- ", "First item", "", true],
  ["Link", "[", "Product catalogue", "](/products)"],
  ["Note", "<Note>\n", "Add a note", "\n</Note>", true],
  ["Tip", "<Tip>\n", "Add a tip", "\n</Tip>", true],
  ["Table", "", "Model | Range", "\n--- | ---\nExample | Value", true],
] as const;

type Props = {
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
};

export default function ArticleEditor({ value, onChange, invalid }: Props) {
  const editor = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);
  const [notice, setNotice] = useState("");
  function insert([
    name,
    before,
    example,
    after,
    block,
  ]: (typeof actions)[number]) {
    const field = editor.current;
    if (!field) return;
    const start = field.selectionStart,
      end = field.selectionEnd;
    const left = value.slice(0, start),
      right = value.slice(end);
    const prefix = block && left && !left.endsWith("\n\n") ? "\n\n" : "";
    const suffix = block && right && !right.startsWith("\n\n") ? "\n\n" : "";
    const selected = value.slice(start, end) || example;
    const content =
      name === "List" ? selected.replaceAll("\n", "\n- ") : selected;
    const next = left + prefix + before + content + after + suffix + right;
    if (next.length > 100000) {
      setNotice("This change would exceed 100,000 characters.");
      return;
    }
    setNotice("");
    onChange(next);
    const from = start + prefix.length + before.length;
    requestAnimationFrame(() => {
      field.focus();
      if (name === "Link" && start !== end)
        field.setSelectionRange(
          from + content.length + 2,
          from + content.length + after.length - 1,
        );
      else field.setSelectionRange(from, from + content.length);
    });
  }
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  return (
    <div className={css.editor}>
      <div className={css.header}>
        <div role="group" aria-label="Article view" className={css.mode}>
          <button
            type="button"
            aria-pressed={!preview}
            onClick={() => setPreview(false)}
          >
            Write
          </button>
          <button
            type="button"
            aria-pressed={preview}
            onClick={() => setPreview(true)}
          >
            Preview
          </button>
        </div>
        <span className={css.count}>
          {words} {words === 1 ? "word" : "words"}
        </span>
      </div>
      {!preview && (
        <div className={css.toolbar} role="group" aria-label="Format article">
          {actions.map((action) => (
            <button
              key={action[0]}
              type="button"
              onClick={() => insert(action)}
            >
              {action[0]}
            </button>
          ))}
        </div>
      )}
      <textarea
        ref={editor}
        id="field-content"
        name="content"
        hidden={preview}
        className={css.input}
        aria-invalid={invalid}
        aria-describedby={
          invalid ? "article-help error-content" : "article-help"
        }
        maxLength={100000}
        rows={11}
        placeholder="Write your article here. Leave a blank line between paragraphs."
        value={value}
        onChange={(event) => {
          setNotice("");
          onChange(event.target.value);
        }}
      />
      {preview && (
        <div role="region" aria-label="Article preview" className={css.preview}>
          {value.trim() ? (
            <ArticleBody source={value} preview />
          ) : (
            <p>Write some text to preview your article.</p>
          )}
        </div>
      )}
      {notice && <p role="alert">{notice}</p>}
      <p className={css.help} id="article-help">
        {preview
          ? "Preview includes unsaved changes. Return to Write to edit."
          : "Select text and choose a format, or type Markdown. Use HTTPS or site links. Note and Tip are the supported MDX blocks."}
      </p>
    </div>
  );
}
