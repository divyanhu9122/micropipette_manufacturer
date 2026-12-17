"use client";

import dynamic from "next/dynamic";
import { useDialog } from "./use-dialog";

const QuoteForm = dynamic(() => import("./QuoteForm"), {
  loading: () => <p role="status">Loading quote form…</p>,
});

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProduct?: string;
}

export default function QuoteModal(props: QuoteModalProps) {
  if (!props.isOpen) return null;
  return (
    <QuoteModalContent key={props.defaultProduct || "general"} {...props} />
  );
}

function QuoteModalContent({ onClose, defaultProduct = "" }: QuoteModalProps) {
  const dialogRef = useDialog<HTMLDivElement>(true, onClose);

  return (
    <div className="modal-backdrop" onClick={onClose}>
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

        <QuoteForm defaultProduct={defaultProduct} onClose={onClose} />
      </div>
    </div>
  );
}
