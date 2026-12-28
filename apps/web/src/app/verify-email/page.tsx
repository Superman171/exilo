import { Suspense } from "react";
import { VerifyEmailView } from "@/components/VerifyEmailView";

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-fg-muted">Loading…</div>}>
      <VerifyEmailView />
    </Suspense>
  );
}
