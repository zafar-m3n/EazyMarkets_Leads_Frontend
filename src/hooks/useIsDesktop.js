import { useSyncExternalStore } from "react";

const query = window.matchMedia("(min-width: 1280px)");

const subscribe = (callback) => {
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
};

// Wide enough for the leads table beside the menu. For parts too heavy to render twice and hide one with CSS
export const useIsDesktop = () => useSyncExternalStore(subscribe, () => query.matches);
