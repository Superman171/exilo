"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Moon, Search, Settings, Sun, User } from "lucide-react";
import {
  AUTH_CACHE_KEY,
  fetchCurrentUser,
  loadCachedAuthUser,
  logoutAccount,
  saveCachedAuthUser,
  type AuthUser
} from "@/lib/api";
import { loadActivity, loadTheme, saveActivity, saveTheme } from "@/lib/storage";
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
    const syncUserProfile = (u: AuthUser | null) => {
      setUser(u);
      if (!u) return;
      const act = loadActivity();
      const nextHeadline = u.headline || act.profile.headline;
      if (
        act.profile.displayName !== u.displayName ||
        act.profile.username !== u.username ||
        act.profile.headline !== nextHeadline
      ) {
        saveActivity({
          ...act,
          profile: {
            ...act.profile,
            displayName: u.displayName,
            username: u.username,
            headline: nextHeadline
          }
        });
      }
    };

    // Immediately show cached signed-in user across all tabs without flashing "Sign in"
    const cached = loadCachedAuthUser();
    if (cached) {
      syncUserProfile(cached);
    }

    void fetchCurrentUser().then(syncUserProfile);

    const onAuthChanged = () => {
      const latestCached = loadCachedAuthUser();
      setUser(latestCached);
      void fetchCurrentUser().then(syncUserProfile);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === AUTH_CACHE_KEY) {
        syncUserProfile(loadCachedAuthUser());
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
      setUser(null);
      const act = loadActivity();
      saveActivity({
        ...act,
        profile: {
          ...act.profile,
          displayName: "Learner",
          username: "learner"
        }
      });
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
              <img
                src="/exilo-logo.png"
                alt="EXILO logo"
                width={28}
                height={28}
                className="h-7 w-7 shrink-0 object-contain"
              />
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
                      href="/profile"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs text-fg hover:bg-bg-subtle"
                    >
                      <User className="h-3.5 w-3.5 text-fg-muted" />
                      Profile &amp; Portfolio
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

      {!isSimulatorRoute && <SiteFooter />}

      {searchOpen && (
        <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      )}
    </div>
  );
}
