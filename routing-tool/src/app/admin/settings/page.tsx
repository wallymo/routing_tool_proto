"use client";

import { AppShell } from "@/components/layout/app-shell";
import { PrototypeSettingsPanel } from "@/components/settings/prototype-settings-panel";

export default function AdminSettingsPage() {
  return (
    <AppShell>
      <div style={{ background: "var(--bg-base)", minHeight: "100%" }}>
        <div className="px-6 py-6">
          <PrototypeSettingsPanel />
        </div>
      </div>
    </AppShell>
  );
}
