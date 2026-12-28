import { Suspense } from "react";
import { AuthPageView } from "@/components/AuthPageView";

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-fg-muted">Loading…</div>}>
      <AuthPageView mode="register" />
    </Suspense>
  );
}
