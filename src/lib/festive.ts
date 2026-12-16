"use client";

import { useSyncExternalStore } from "react";
import { FESTIVE_KEY, inSeason } from "./season";

/* Christmas mode: data-festive="xmas" on <html>, remembered in localStorage. */

const EVENT = "festive-change";

export function isFestive() {
  return typeof document !== "undefined" && document.documentElement.dataset.festive === "xmas";
}

export function setFestive(on: boolean) {
  const r = document.documentElement;
  if (on) r.dataset.festive = "xmas";
  else delete r.dataset.festive;
  try {
    localStorage.setItem(FESTIVE_KEY, on ? "on" : "off");
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function toggleFestive() {
  setFestive(!isFestive());
}

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};

export function useFestive() {
  return useSyncExternalStore(subscribe, isFestive, () => false);
}

export function useInSeason() {
  return useSyncExternalStore(
    () => () => {},
    () => inSeason(),
    () => false,
  );
}
