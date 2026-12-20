"use client";

import { useEffect } from "react";

// Replaces the root layout when it fails, so it cannot use site styles or data.
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          maxWidth: 560,
          margin: "15vh auto",
          padding: "0 20px",
          lineHeight: 1.6,
        }}
      >
        <title>Temporarily unavailable</title>
        <h1>This site is temporarily unavailable</h1>
        <p>Please try again in a few minutes.</p>
        {error.digest && <p>Error reference: {error.digest}</p>}
        <button
          type="button"
          onClick={() => retry()}
          style={{ padding: "10px 18px", font: "inherit", cursor: "pointer" }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
