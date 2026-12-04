"use client";

import { getCalApi } from "@calcom/embed-react";
import { profile } from "@/content/profile";

// "https://cal.com/user/15min" -> "user/15min"
const calLink = profile.bookCall.replace(/^https?:\/\/(app\.)?cal\.com\//, "");
const NAMESPACE = "intro";

type CalApi = Awaited<ReturnType<typeof getCalApi>>;
let api: Promise<CalApi> | null = null;

function load() {
  api ??= getCalApi({ namespace: NAMESPACE });
  return api;
}

function look() {
  const root = document.documentElement;
  const theme = root.dataset.theme === "light" ? ("light" as const) : ("dark" as const);
  const accent = getComputedStyle(root).getPropertyValue("--accent").trim() || "#D97757";
  return { theme, accent };
}

/** Warm up the embed script so the first click opens quickly. */
export function preloadBooking() {
  load()
    .then((cal) => cal("preload", { calLink }))
    .catch(() => {});
}

/** Open the Cal.com booking popup; falls back to a new tab if the embed can't load. */
export async function openBooking() {
  try {
    const cal = await load();
    const { theme, accent } = look();
    cal("ui", {
      theme,
      hideEventTypeDetails: false,
      layout: "month_view",
      cssVarsPerTheme: { light: { "cal-brand": accent }, dark: { "cal-brand": accent } },
    });
    cal("modal", { calLink, config: { layout: "month_view", theme } });
  } catch {
    window.open(profile.bookCall, "_blank", "noopener");
  }
}
