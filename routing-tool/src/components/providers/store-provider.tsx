"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useAppStore } from "@/lib/store";
import {
  buildWhiteLabelCssVars,
  WHITE_LABEL_OVERRIDE_KEYS,
  type AppTheme,
} from "@/lib/white-label";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const themeMode = useSyncExternalStore<AppTheme>(
    (onStoreChange) => {
      if (typeof document === "undefined") return () => {};
      const observer = new MutationObserver(onStoreChange);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
      return () => observer.disconnect();
    },
    () => (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark"),
    () => "dark"
  );
  const whiteLabel = useAppStore((s) => s.whiteLabel);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const rootStyle = document.documentElement.style;

    if (whiteLabel.mode === "custom" && whiteLabel.isApplied) {
      const vars = buildWhiteLabelCssVars(whiteLabel.primaryColor, themeMode);
      Object.entries(vars).forEach(([key, value]) => {
        rootStyle.setProperty(key, value);
      });
      return;
    }

    WHITE_LABEL_OVERRIDE_KEYS.forEach((key) => rootStyle.removeProperty(key));
  }, [themeMode, whiteLabel.mode, whiteLabel.isApplied, whiteLabel.primaryColor]);

  if (!hydrated) {
    return (
      <div
        style={{
          background: "var(--bg-base)",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 24,
            height: 24,
            border: "2px solid var(--border-default)",
            borderTopColor: "var(--accent)",
            borderRadius: "50%",
            animation: "spin 0.6s linear infinite",
          }}
        />
      </div>
    );
  }

  return <>{children}</>;
}
