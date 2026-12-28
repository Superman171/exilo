"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchCurrentUser } from "@/lib/api";

interface AuthGateLinkProps {
  href: string;
  className?: string;
  title?: string;
  children: React.ReactNode;
}

export function AuthGateLink({ href, className, title, children }: AuthGateLinkProps) {
  const router = useRouter();

  const handleClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Allow modified clicks (new tab, etc.)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    const user = await fetchCurrentUser();
    if (user) {
      router.push(href);
      return;
    }
    window.dispatchEvent(
      new CustomEvent("exilo-require-auth", {
        detail: { redirectTo: href }
      })
    );
  };

  return (
    <Link href={href} onClick={(e) => void handleClick(e)} className={className} title={title}>
      {children}
    </Link>
  );
}
