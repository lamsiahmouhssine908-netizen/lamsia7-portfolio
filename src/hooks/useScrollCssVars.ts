"use client";

export type ThemeMode =
  | "home"
  | "tone-light"
  | "tone-dark"
  | "tone-red"
  | "tech-light";

export function setRootCssVar(name: string, value: string | number) {
  if (typeof document === "undefined") return;
  document.documentElement.style.setProperty(name, String(value));
}

export function setDocumentTheme(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  if (document.documentElement.getAttribute("data-theme") !== theme) {
    document.documentElement.setAttribute("data-theme", theme);
  }
}
