"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { LoadingScreen } from "./LoadingScreen";

export function LoadingProvider({ children }: { children: ReactNode }) {
  const [activeRequests, setActiveRequests] = useState(0);
  const [visible, setVisible] = useState(false);
  const hideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const originalFetch = window.fetch.bind(window);

    window.fetch = async (...args: Parameters<typeof window.fetch>) => {
      setActiveRequests((count) => count + 1);
      setVisible(true);

      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }

      try {
        return await originalFetch(...args);
      } finally {
        setActiveRequests((count) => Math.max(0, count - 1));
      }
    };

    return () => {
      window.fetch = originalFetch;
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (activeRequests > 0 || !visible) {
      return;
    }

    hideTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      hideTimerRef.current = null;
    }, 300);

    return () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };
  }, [activeRequests, visible]);

  return (
    <>
      {children}
      {visible ? <LoadingScreen overlay /> : null}
    </>
  );
}
