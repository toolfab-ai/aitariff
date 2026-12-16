import { decodeUrlState, encodeUrlState, type UrlState } from "@llm-comparator/core";
import { useCallback, useEffect, useState } from "react";

export function useUrlState(initialState: UrlState = {}) {
  const [state, setState] = useState<UrlState>(() => {
    if (typeof window === "undefined") return initialState;
    const fromUrl = decodeUrlState(window.location.search);
    return { ...initialState, ...fromUrl };
  });

  const updateState = useCallback((patch: Partial<UrlState>) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      if (typeof window !== "undefined") {
        const search = encodeUrlState(next).toString();
        const newUrl = search.length > 0 ? `?${search}` : window.location.pathname;
        window.history.replaceState(null, "", newUrl);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handlePopState = () => {
      const fromUrl = decodeUrlState(window.location.search);
      setState(fromUrl);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  return [state, updateState] as const;
}
