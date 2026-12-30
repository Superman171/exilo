"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import {
  DropdownMenu,
  DropdownMenuDivider,
  DropdownMenuItem
} from "@astryxdesign/core/DropdownMenu";
import { IconButton } from "@astryxdesign/core/IconButton";
import {
  BookOpen,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  User
} from "lucide-react";
import { exiloTheme } from "@/theme/exilo";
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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const initial = loadTheme();
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
    document.documentElement.dataset.theme = initial;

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
    setMobileNavOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    setMobileNavOpen(false);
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
    document.documentElement.dataset.theme = next;
  };

  const isNavActive = (href: string) =>
    pathname === href ||
    (href !== "/dashboard" && pathname.startsWith(href.split("/").slice(0, 2).join("/")));

  const isSimulatorRoute =
    pathname.startsWith("/labs/") ||
    pathname.startsWith("/challenges/") ||
    pathname === "/playground";

  return (
    <Theme theme={exiloTheme} mode={theme}>
      <LinkProvider component={Link}>
        <div className="min-h-screen bg-bg text-fg">
          <header className="sticky top-0 z-40 h-14 border-b border-border bg-bg/95 backdrop-blur-sm">
            <div
              className={`mx-auto flex h-full items-center justify-between px-4 sm:px-6 ${
                isSimulatorRoute ? "max-w-full" : "max-w-[1440px]"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3 md:gap-6">
                <div className="flex items-center md:hidden">
                  <IconButton
                    label="Open navigation menu"
                    variant="ghost"
                    size="sm"
                    icon={<Menu className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />}
                    onClick={() => setMobileNavOpen(true)}
                  />
                </div>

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
                    const active = isNavActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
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
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="flex h-8 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-border bg-bg-elevated px-3 text-xs text-fg-muted transition-colors duration-150 hover:border-border-strong hover:text-fg"
                  aria-label="Open search palette"
                >
                  <Search className="h-4 w-4 shrink-0 text-fg-subtle" strokeWidth={1.5} />
                  <span className="hidden sm:inline">Search</span>
                  <kbd className="hidden whitespace-nowrap lg:inline-flex">Ctrl K</kbd>
                </button>

                <IconButton
                  label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
                  tooltip={theme === "light" ? "Dark theme" : "Light theme"}
                  variant="secondary"
                  size="sm"
                  onClick={toggleTheme}
                  icon={
                    theme === "light" ? (
                      <Moon className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                    ) : (
                      <Sun className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                    )
                  }
                />

                {user ? (
                  <DropdownMenu
                    placement="below"
                    alignment="end"
                    menuWidth={224}
                    header={
                      <div className="border-b border-border px-3 py-2">
                        <div className="truncate text-sm font-medium text-fg">{user.displayName}</div>
                        <div className="truncate text-xs text-fg-muted">{user.email}</div>
                      </div>
                    }
                    renderTrigger={(triggerProps) => (
                      <button
                        {...triggerProps}
                        type="button"
                        aria-label="Open profile menu"
                        title={user.displayName || user.username}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-bg-subtle text-xs font-medium text-fg transition-colors duration-150 hover:bg-bg-elevated"
                      >
                        {userInitials}
                      </button>
                    )}
                  >
                    <DropdownMenuItem
                      label="Profile"
                      href="/profile"
                      icon={<User className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />}
                    />
                    <DropdownMenuItem
                      label="Settings"
                      href="/settings"
                      icon={<Settings className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />}
                    />
                    <DropdownMenuDivider />
                    <DropdownMenuItem
                      label="Sign out"
                      variant="destructive"
                      icon={<LogOut className="h-4 w-4" strokeWidth={1.5} />}
                      onClick={() => void handleLogout()}
                    />
                  </DropdownMenu>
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

          <Drawer
            isOpen={mobileNavOpen}
            onOpenChange={setMobileNavOpen}
            side="start"
            width={280}
            label="Main navigation"
          >
            <Layout
              header={
                <DrawerHeader
                  title="EXILO"
                  subtitle="AZ-104 engineering labs"
                  onOpenChange={setMobileNavOpen}
                  hasDivider
                />
              }
              content={
                <LayoutContent>
                  <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                    {NAV_ITEMS.map((item) => {
                      const active = isNavActive(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setMobileNavOpen(false)}
                          className={`flex h-9 items-center rounded-lg px-3 text-sm transition-colors duration-150 ${
                            active
                              ? "bg-bg-subtle font-medium text-fg"
                              : "text-fg-muted hover:bg-bg-subtle/70 hover:text-fg"
                          }`}
                        >
                          {item.label}
                        </Link>
                      );
                    })}

                    <div className="my-2 border-t border-border" />

                    <Link
                      href="/glossary"
                      aria-current={pathname === "/glossary" ? "page" : undefined}
                      onClick={() => setMobileNavOpen(false)}
                      className={`flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm transition-colors duration-150 ${
                        pathname === "/glossary"
                          ? "bg-bg-subtle font-medium text-fg"
                          : "text-fg-muted hover:bg-bg-subtle/70 hover:text-fg"
                      }`}
                    >
                      <BookOpen className="h-4 w-4 text-fg-subtle" strokeWidth={1.5} />
                      Glossary
                    </Link>

                    {user ? (
                      <>
                        <Link
                          href="/profile"
                          onClick={() => setMobileNavOpen(false)}
                          className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm text-fg-muted transition-colors duration-150 hover:bg-bg-subtle/70 hover:text-fg"
                        >
                          <User className="h-4 w-4 text-fg-subtle" strokeWidth={1.5} />
                          Profile
                        </Link>
                        <Link
                          href="/settings"
                          onClick={() => setMobileNavOpen(false)}
                          className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm text-fg-muted transition-colors duration-150 hover:bg-bg-subtle/70 hover:text-fg"
                        >
                          <Settings className="h-4 w-4 text-fg-subtle" strokeWidth={1.5} />
                          Settings
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleLogout()}
                          className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-left text-sm text-danger transition-colors duration-150 hover:bg-bg-subtle/70"
                        >
                          <LogOut className="h-4 w-4" strokeWidth={1.5} />
                          Sign out
                        </button>
                      </>
                    ) : (
                      <Link
                        href="/login"
                        onClick={() => setMobileNavOpen(false)}
                        className="mt-2 inline-flex h-9 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover"
                      >
                        Sign in
                      </Link>
                    )}
                  </nav>
                </LayoutContent>
              }
            />
          </Drawer>

          <main>{children}</main>

          {!isSimulatorRoute && <SiteFooter />}

          {searchOpen && (
            <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
          )}
        </div>
      </LinkProvider>
    </Theme>
  );
}
