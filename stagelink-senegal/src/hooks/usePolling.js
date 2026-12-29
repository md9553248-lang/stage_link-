import { useEffect, useRef } from "react";

// Appelle « task » tout de suite puis à intervalle régulier, seulement si l'onglet est visible.
export function usePolling(task, delay, key) {
  const latest = useRef(task);
  useEffect(() => {
    latest.current = task;
  });

  useEffect(() => {
    const run = () => {
      if (!document.hidden) latest.current();
    };
    run();
    const timer = setInterval(run, delay);
    document.addEventListener("visibilitychange", run);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", run);
    };
  }, [delay, key]);
}
