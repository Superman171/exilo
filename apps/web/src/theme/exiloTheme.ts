import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

export const exiloTheme = defineTheme({
  name: "exilo",
  extends: neutralTheme,
  tokens: {
    "--font-family-body": 'var(--font-sans, "IBM Plex Sans", system-ui, sans-serif)',
    "--font-family-heading": 'var(--font-sans, "IBM Plex Sans", system-ui, sans-serif)',
    "--font-family-code": 'var(--font-mono, "JetBrains Mono", ui-monospace, SFMono-Regular, monospace)',
    "--color-background-body": ["#f6f7f9", "#111317"],
    "--color-background-surface": ["#ffffff", "#171a20"],
    "--color-background-card": ["#ffffff", "#171a20"],
    "--color-background-popover": ["#ffffff", "#171a20"],
    "--color-background-muted": ["#edf0f4", "#20242c"],
    "--color-text-primary": ["#111827", "#eef0f5"],
    "--color-text-secondary": ["#4b5565", "#a3a9b8"],
    "--color-text-disabled": ["#646f82", "#7e8699"],
    "--color-accent": ["#2563eb", "#2563eb"],
    "--color-on-accent": ["#ffffff", "#ffffff"],
    "--color-text-accent": ["#1d4ed8", "#60a5fa"],
    "--color-icon-accent": ["#2563eb", "#60a5fa"],
    "--color-accent-muted": ["#2563eb18", "#3b82f626"],
    "--color-border": ["#11182717", "#eef0f514"],
    "--color-border-emphasized": ["#1118272e", "#eef0f529"],
    "--color-border-control": ["#1118272e", "#eef0f529"],
    "--color-success": ["#16a34a", "#4cc38a"],
    "--color-text-success": ["#15803d", "#4cc38a"],
    "--color-warning": ["#b45309", "#e5a93c"],
    "--color-text-warning": ["#b45309", "#e5a93c"],
    "--color-error": ["#dc2626", "#e5484d"],
    "--color-text-error": ["#b91c1c", "#f87171"],
    "--radius-inner": "0.375rem",
    "--radius-element": "0.5rem",
    "--radius-container": "0.75rem"
  }
});
