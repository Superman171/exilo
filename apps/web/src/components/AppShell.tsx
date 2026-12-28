"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Moon, Search, Settings, Sun, User } from "lucide-react";
import {
  AUTH_CACHE_KEY,
  fetchCurrentUser,
  fetchServerProgress,
  loadCachedAuthUser,
  logoutAccount,
  saveCachedAuthUser,
  type AuthUser
} from "@/lib/api";
import {
  clearLegacyActivity,
  loadActivity,
  loadTheme,
  mergeServerProgress,
  saveActivity,
  saveTheme
} from "@/lib/storage";
import { SiteFooter } from "./SiteFooter";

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
    const syncUserProfile = (u: AuthUser | null, hydrateServer = false) => {
      setUser(u);
      clearLegacyActivity();
      if (!u) {
        window.dispatchEvent(new Event("exilo-activity-updated"));
        return;
      }
      const act = loadActivity(u.id);
      const nextHeadline = u.headline || act.profile.headline;
      if (
        act.profile.displayName !== u.displayName ||
        act.profile.username !== u.username ||
        act.profile.headline !== nextHeadline
      ) {
        saveActivity(
          {
            ...act,
            profile: {
              ...act.profile,
              displayName: u.displayName,
              username: u.username,
              headline: nextHeadline
            }
          },
          u.id
        );
      } else {
        window.dispatchEvent(new Event("exilo-activity-updated"));
      }

      if (hydrateServer) {
        void fetchServerProgress().then((progress) => {
          if (progress) {
            mergeServerProgress(u.id, progress);
          }
        });
      }
    };

    // Immediately show cached signed-in user across all tabs without flashing "Sign in"
    const cached = loadCachedAuthUser();
    if (cached) {
      syncUserProfile(cached, false);
    } else {
      clearLegacyActivity();
    }

    void fetchCurrentUser().then((u) => syncUserProfile(u, true));

    const onAuthChanged = () => {
      const latestCached = loadCachedAuthUser();
      setUser(latestCached);
      void fetchCurrentUser().then((u) => syncUserProfile(u, true));
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === AUTH_CACHE_KEY) {
        syncUserProfile(loadCachedAuthUser(), false);
      }
    };
    const onRequireAuth = (e: Event) => {
      const detail = (e as CustomEvent<{ redirectTo?: string }>).detail;
      const next = detail?.redirectTo;
      router.push(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
    };
    window.addEventListener("exilo-auth-changed", onAuthChanged);
    window.addEventListener("storage", onStorage);
    window.addEventListener("exilo-require-auth", onRequireAuth);
    return () => {
      window.removeEventListener("exilo-auth-changed", onAuthChanged);
      window.removeEventListener("storage", onStorage);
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
      saveCachedAuthUser(null);
      clearLegacyActivity();
      setUser(null);
      window.dispatchEvent(new Event("exilo-auth-changed"));
      window.dispatchEvent(new Event("exilo-activity-updated"));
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
            isSimulatorRoute ? "max-w-full" : "max-w-[1440px]"
          }`}
        >
          <div className="flex min-w-0 items-center gap-6">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2 whitespace-nowrap text-base font-medium tracking-tight text-fg"
            >
              <img
                src="/exilo-logo.png"
                alt="EXILO logo"
                width={24}
                height={24}
                className="h-6 w-6 shrink-0 object-contain"
              />
              <span>EXILO</span>
            </Link>

            <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
              {NAV_ITEMS.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href.split("/").slice(0, 2).join("/")));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex h-8 items-center whitespace-nowrap rounded-lg px-3 text-sm transition-colors duration-150 ${
                      active
                        ? "bg-bg-subtle font-medium text-fg"
                        : "text-fg-muted hover:bg-bg-subtle/70 hover:text-fg"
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
              className="flex h-8 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-border bg-bg-elevated px-3 text-xs text-fg-muted transition-colors duration-150 hover:border-border-strong hover:text-fg"
              aria-label="Open search palette"
            >
              <Search className="h-4 w-4 shrink-0 text-fg-subtle" strokeWidth={1.5} />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden whitespace-nowrap lg:inline-flex">Ctrl K</kbd>
            </button>

            <button
              onClick={toggleTheme}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-bg-elevated text-fg-muted transition-colors duration-150 hover:border-border-strong hover:text-fg"
              aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
            >
              {theme === "light" ? (
                <Moon className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Sun className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>

            {user ? (
              <div ref={profileRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setProfileOpen((o) => !o)}
                  aria-label="Open profile menu"
                  aria-expanded={profileOpen}
                  title={user.displayName || user.username}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-bg-subtle text-xs font-medium text-fg transition-colors duration-150 hover:bg-bg-elevated"
                >
                  {userInitials}
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-10 z-50 w-56 rounded-xl border border-border bg-bg-elevated p-1 shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-none"
                  >
                    <div className="border-b border-border px-3 py-2">
                      <div className="truncate text-sm font-medium text-fg">{user.displayName}</div>
                      <div className="truncate text-xs text-fg-muted">{user.email}</div>
                    </div>
                    <div className="py-1">
                      <Link
                        href="/profile"
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                        className="flex h-8 items-center gap-2 rounded-lg px-3 text-sm text-fg transition-colors duration-150 hover:bg-bg-subtle"
                      >
                        <User className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                        Profile
                      </Link>
                      <Link
                        href="/settings"
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                        className="flex h-8 items-center gap-2 rounded-lg px-3 text-sm text-fg transition-colors duration-150 hover:bg-bg-subtle"
                      >
                        <Settings className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                        Settings
                      </Link>
                    </div>
                    <div className="border-t border-border pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex h-8 w-full items-center gap-2 rounded-lg px-3 text-left text-sm text-danger transition-colors duration-150 hover:bg-bg-subtle"
                      >
                        <LogOut className="h-4 w-4" strokeWidth={1.5} />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-sm font-medium text-fg-muted transition-colors duration-150 hover:bg-bg-subtle hover:text-fg"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main>{children}</main>

      {!isSimulatorRoute && <SiteFooter />}

      {searchOpen && (
        <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      )}
    </div>
  );
}
