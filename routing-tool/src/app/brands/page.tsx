"use client";

import { AppShell } from "@/components/layout/app-shell";
import { useAppStore } from "@/lib/store";
import Link from "next/link";
import { Building2, Users, FolderOpen, Plus } from "lucide-react";

export default function BrandsPage() {
  const brands = useAppStore((s) => s.brands);
  const currentRole = useAppStore((s) => s.currentRole);

  return (
    <AppShell>
      <div style={{ background: "var(--bg-base)", minHeight: "100%" }}>
        <div className="px-6 py-6">
          {/* Page header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1
                className="text-2xl font-light"
                style={{
                  color: "var(--text-primary)",
                  letterSpacing: "-0.5px",
                  fontFamily: "var(--font-display)",
                }}
              >
                Brands
              </h1>
              <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
                Manage your brand portfolios and projects.
              </p>
            </div>
            {currentRole === "pm" && (
              <button
                className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-md transition-colors"
                style={{
                  background: "var(--accent)",
                  color: "var(--bg-surface)",
                  border: "none",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.opacity = "0.9")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.opacity = "1")
                }
              >
                <Plus size={16} />
                New Brand
              </button>
            )}
          </div>

          {/* Brand grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {brands.map((brand) => (
              <BrandCard key={brand.id} brand={brand} />
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function BrandCard({ brand }: { brand: ReturnType<typeof useAppStore.getState>["brands"][number] }) {
  return (
    <Link
      href={`/brands/${brand.id}`}
      className="block rounded-lg p-5 transition-colors no-underline"
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border-subtle)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--border-default)";
        e.currentTarget.style.background = "var(--bg-surface)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border-subtle)";
        e.currentTarget.style.background = "var(--bg-elevated)";
      }}
    >
      {/* Brand header */}
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold"
          style={{
            background: brand.color,
            color: "#fff",
            fontFamily: "var(--font-display)",
          }}
        >
          {brand.logoInitials}
        </div>
        <div className="flex-1 min-w-0">
          <div
            className="text-sm font-semibold truncate"
            style={{ color: "var(--text-primary)" }}
          >
            {brand.name}
          </div>
          <div
            className="text-xs truncate mt-0.5"
            style={{ color: "var(--text-muted)" }}
          >
            {brand.description}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div
        className="my-3"
        style={{ borderTop: "1px solid var(--border-subtle)" }}
      />

      {/* Meta row */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <FolderOpen size={13} style={{ color: "var(--text-disabled)" }} />
          <span
            className="text-xs"
            style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}
          >
            {brand.projectCount} projects
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users size={13} style={{ color: "var(--text-disabled)" }} />
          <span
            className="text-xs"
            style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}
          >
            {brand.memberCount} members
          </span>
        </div>
      </div>
    </Link>
  );
}
