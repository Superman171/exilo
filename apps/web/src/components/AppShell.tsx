"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Moon, Search, Settings, Sun, TerminalSquare, User } from "lucide-react";
import { fetchCurrentUser, logoutAccount, type AuthUser } from "@/lib/api";
import { loadTheme, saveTheme } from "@/lib/storage";

const CommandPalette = dynamic(
  () => import("./CommandPalette").then((m) => m.CommandPalette),
  { ssr: false }
);

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/courses/az-104", label: "Learn" },
  { href: "/labs", label: "Labs" },
  { href: "/challenges", label: "Challenges" },
  { href: "/playground", label: "Playground" },
  { href: "/progress", label: "Progress" }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initial = loadTheme();
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
    void fetchCurrentUser().then((u) => setUser(u));

    const onAuthChanged = () => {
      void fetchCurrentUser().then((u) => setUser(u));
    };
    const onRequireAuth = (e: Event) => {
      const detail = (e as CustomEvent<{ redirectTo?: string }>).detail;
      const next = detail?.redirectTo;
      router.push(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
    };
    window.addEventListener("exilo-auth-changed", onAuthChanged);
    window.addEventListener("exilo-require-auth", onRequireAuth);
    return () => {
      window.removeEventListener("exilo-auth-changed", onAuthChanged);
      window.removeEventListener("exilo-require-auth", onRequireAuth);
    };
  }, [router]);

  useEffect(() => {
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!profileOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [profileOpen]);

  const handleLogout = async () => {
    setProfileOpen(false);
    try {
      await logoutAccount();
    } finally {
      setUser(null);
      window.dispatchEvent(new Event("exilo-auth-changed"));
    }
  };

  const userInitials = user
    ? (user.displayName || user.username)
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("") || "U"
    : "";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    saveTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  const isSimulatorRoute =
    pathname.startsWith("/labs/") ||
    pathname.startsWith("/challenges/") ||
    pathname === "/playground";

  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-40 h-14 border-b border-border bg-bg/95 backdrop-blur-sm">
        <div
          className={`mx-auto flex h-full items-center justify-between px-4 sm:px-6 ${
            isSimulatorRoute ? "max-w-full" : "max-w-7xl"
          }`}
        >
          <div className="flex min-w-0 items-center gap-4 lg:gap-7">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight text-fg"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded border border-border-strong bg-bg-elevated">
                <TerminalSquare className="h-3.5 w-3.5 text-accent" />
              </span>
              <span className="tracking-wider">EXILO</span>
            </Link>

            <nav className="hidden items-center gap-0.5 md:flex lg:gap-1" aria-label="Main navigation">
              {NAV_ITEMS.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href.split("/").slice(0, 2).join("/")));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`whitespace-nowrap rounded-md px-2 py-1.5 text-sm transition-colors lg:px-2.5 ${
                      active
                        ? "bg-bg-subtle font-medium text-fg"
                        : "text-fg-muted hover:bg-bg-subtle/60 hover:text-fg"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-border bg-bg-elevated px-2.5 py-1.5 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
              aria-label="Open search palette"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden whitespace-nowrap lg:inline-flex">Ctrl K</kbd>
            </button>

            <button
              onClick={toggleTheme}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-bg-elevated text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
              aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
            >
              {theme === "light" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>

            {user ? (
              <div ref={profileRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setProfileOpen((o) => !o)}
                  aria-label="Open profile menu"
                  aria-expanded={profileOpen}
                  title={user.displayName || user.username}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-strong bg-accent text-xs font-semibold text-white transition-opacity hover:opacity-90"
                >
                  {userInitials}
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-10 z-50 w-52 overflow-hidden rounded-lg border border-border bg-bg-elevated py-1 shadow-lg"
                  >
                    <div className="border-b border-border px-3 py-2">
                      <div className="truncate text-xs font-semibold text-fg">{user.displayName}</div>
                      <div className="truncate text-[11px] text-fg-muted">{user.email}</div>
                    </div>
                    <Link
                      href={`/portfolio/${encodeURIComponent(user.username)}`}
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs text-fg hover:bg-bg-subtle"
                    >
                      <User className="h-3.5 w-3.5 text-fg-muted" />
                      Portfolio
                    </Link>
                    <Link
                      href="/settings"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs text-fg hover:bg-bg-subtle"
                    >
                      <Settings className="h-3.5 w-3.5 text-fg-muted" />
                      Settings
                    </Link>
                    <div className="my-1 border-t border-border" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-danger hover:bg-bg-subtle"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="shrink-0 whitespace-nowrap rounded-md bg-accent px-2.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main>{children}</main>

      {!isSimulatorRoute && (
        <footer className="mt-20 border-t border-border bg-bg-subtle/40">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-fg-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <span className="font-medium tracking-wide text-fg">EXILO</span> — Experience the possible. Browser-based simulation platform; no real cloud resources are deployed.
            </div>
            <div className="flex items-center gap-5">
              <Link href="/courses/az-104" className="hover:text-fg">AZ-104 Path</Link>
              <Link href="/glossary" className="hover:text-fg">Glossary</Link>
              <Link href="/portfolio/learner" className="hover:text-fg">Portfolio</Link>
              <Link href="/settings" className="hover:text-fg">Settings</Link>
            </div>
          </div>
        </footer>
      )}

      {searchOpen && (
        <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      )}
    </div>
  );
}
