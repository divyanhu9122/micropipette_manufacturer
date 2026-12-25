import type { ComponentProps } from "react";

/** Opens and closes smoothly to the height of its content (styles/motion.css). */
export default function Collapse({
  open,
  children,
  ...props
}: ComponentProps<"div"> & { open: boolean }) {
  return (
    <div {...props} className="collapse" data-open={open}>
      <div>{children}</div>
    </div>
  );
}
