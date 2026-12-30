import { Suspense } from "react";
import { ForgotPasswordView } from "@/components/ForgotPasswordView";

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-fg-muted">
          Loading
        </div>
      }
    >
      <ForgotPasswordView />
    </Suspense>
  );
}
