const paths = {
  add: "M12 5v14M5 12h14",
  refresh:
    "M20 10a8 8 0 0 0-14-3L4 10m0-6v6h6M4 14a8 8 0 0 0 14 3l2-3m0 6v-6h-6",
  edit: "m15 5 4 4M4 20l4-1L21 6l-4-4L4 15Z",
  save: "m5 12 4 4L19 6",
  signOut: "M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5",
  export: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  next: "M5 12h14m-6-6 6 6-6 6",
  preview: "M14 4h6v6m0-6L10 14m0-10H4v16h16v-6",
};

export default function ActionIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
