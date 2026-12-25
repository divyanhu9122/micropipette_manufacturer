"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePresence } from "@/components/motion/motion";
import type QuoteForm from "./QuoteForm";
import { useDialog } from "./use-dialog";

// Kept once it has arrived, so later popups open without a loading step.
let loadedForm: typeof QuoteForm | undefined;
const loadForm = () =>
  import("./QuoteForm").then((module) => (loadedForm = module.default));
const LoadingForm = dynamic(loadForm, {
  // As tall as the form, so the popup keeps its size when the form arrives.
  loading: () => (
    <p role="status" style={{ minHeight: 520 }}>
      Loading quote form…
    </p>
  ),
});

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProduct?: string;
}

export default function QuoteModal(props: QuoteModalProps) {
  // Fetch the form once the page has settled, so the popup opens complete.
  // If that fails, opening the popup asks for it again.
  useEffect(() => {
    const timer = window.setTimeout(() => loadForm().catch(() => {}), 3000);
    return () => window.clearTimeout(timer);
  }, []);
  const present = usePresence(props.isOpen);
  if (!present) return null;
  return (
    <QuoteModalContent key={props.defaultProduct || "general"} {...props} />
  );
}

function QuoteModalContent({
  isOpen,
  onClose,
  defaultProduct = "",
}: QuoteModalProps) {
  const dialogRef = useDialog<HTMLDivElement>(isOpen, onClose);
  // Chosen once: changing it while open would clear what the visitor typed.
  const [Form] = useState(() => loadedForm ?? LoadingForm);

  return (
    <div className="modal-backdrop" inert={!isOpen} onClick={onClose}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-label="Request a quotation"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close quote modal"
        >
          ✕
        </button>

        <Form defaultProduct={defaultProduct} onClose={onClose} />
      </div>
    </div>
  );
}
