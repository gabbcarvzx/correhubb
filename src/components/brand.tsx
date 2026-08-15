import { Route } from "lucide-react";
import Link from "next/link";

export function Brand() {
  return (
    <Link aria-label="CorreHub — início" className="inline-flex items-center gap-2.5 text-foreground" href="/">
      <span className="grid size-9 place-items-center rounded-xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_24px_rgb(55_143_255_/_0.18)]">
        <Route aria-hidden="true" className="size-5" strokeWidth={2.4} />
      </span>
      <span className="font-display text-xl font-semibold tracking-[-0.06em]">CorreHub</span>
    </Link>
  );
}
