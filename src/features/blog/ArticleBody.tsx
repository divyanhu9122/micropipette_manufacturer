import { Fragment, type ReactNode } from "react";
import type { RootContent } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { mdxJsx } from "micromark-extension-mdx-jsx";
import { mdxJsxFromMarkdown } from "mdast-util-mdx-jsx";
import { gfmTable } from "micromark-extension-gfm-table";
import { gfmTableFromMarkdown } from "mdast-util-gfm-table";
import styles from "./ArticleBody.module.css";

function approvedLink(url: string) {
  if (/[\u0000-\u001f\u007f\\]/.test(url)) return false;
  if (/^\/(?!\/)|^#/.test(url)) return true;
  try {
    const target = new URL(url);
    return target.protocol === "https:" && !target.username && !target.password;
  } catch {
    return false;
  }
}

// Parse the JSX subset only. Never compile CMS strings into JS, spread props
// from an article, evaluate expressions or pass raw markup to the browser.
function renderSource(source: string) {
  const tree = fromMarkdown(source, {
    extensions: [gfmTable(), mdxJsx()],
    mdastExtensions: [gfmTableFromMarkdown(), mdxJsxFromMarkdown()],
  });
  let unsupported = false;
  function render(nodes: RootContent[], level = 0): ReactNode {
    if (level > 32) throw new Error("Article nesting is too deep");
    return nodes.map((node, index) => {
      function children() {
        return "children" in node ? render(node.children, level + 1) : null;
      }
      switch (node.type) {
        case "text":
          return node.value;
        case "paragraph":
          return <p key={index}>{children()}</p>;
        case "heading":
          return node.depth <= 2 ? (
            <h2 key={index}>{children()}</h2>
          ) : (
            <h3 key={index}>{children()}</h3>
          );
        case "strong":
          return <strong key={index}>{children()}</strong>;
        case "emphasis":
          return <em key={index}>{children()}</em>;
        case "break":
          return <br key={index} />;
        case "thematicBreak":
          return <hr key={index} />;
        case "inlineCode":
          return <code key={index}>{node.value}</code>;
        case "code":
          return (
            <pre key={index}>
              <code>{node.value}</code>
            </pre>
          );
        case "blockquote":
          return <blockquote key={index}>{children()}</blockquote>;
        case "list":
          return node.ordered ? (
            <ol key={index} start={node.start ?? 1}>
              {children()}
            </ol>
          ) : (
            <ul key={index}>{children()}</ul>
          );
        case "listItem":
          return <li key={index}>{children()}</li>;
        case "link":
          if (approvedLink(node.url))
            return (
              <a key={index} href={node.url}>
                {children()}
              </a>
            );
          unsupported = true;
          return <Fragment key={index}>{children()}</Fragment>;
        case "mdxJsxFlowElement":
          if (
            !node.attributes.length &&
            (node.name === "Note" || node.name === "Tip")
          )
            return (
              <aside
                key={index}
                className={node.name === "Tip" ? styles.tip : styles.note}
              >
                <strong>{node.name}</strong>
                {children()}
              </aside>
            );
          break;
        case "table": {
          const [head, ...rows] = node.children;
          if (!head) return null;
          return (
            <div
              key={index}
              className={styles.table}
              tabIndex={0}
              role="region"
              aria-label="Article table"
            >
              <table>
                <thead>
                  <tr>
                    {head.children.map((cell, i) => (
                      <th scope="col" key={i}>
                        {render(cell.children, level + 1)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i}>
                      {row.children.map((cell, j) => (
                        <td key={j}>{render(cell.children, level + 1)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
      }
      unsupported = true;
      // Unknown markup stays visible as escaped text, including legacy copy.
      return source.slice(
        node.position?.start.offset,
        node.position?.end.offset,
      );
    });
  }
  const content = render(tree.children);
  return { content, unsupported };
}

function formatArticle(source: string) {
  try {
    return renderSource(source);
  } catch {
    // Incomplete tags during editing should never break a preview or a page.
    return {
      content: <div className={styles.literal}>{source}</div>,
      unsupported: true,
    };
  }
}

export default function ArticleBody({
  source,
  preview = false,
}: {
  source: string;
  preview?: boolean;
}) {
  const { content, unsupported } = formatArticle(source);
  return (
    <div className={styles.body}>
      {preview && unsupported && (
        <p role="status" className={styles.warning}>
          Some formatting is shown as plain text. Check tag pairs and use HTTPS
          or site links.
        </p>
      )}
      {content}
    </div>
  );
}
