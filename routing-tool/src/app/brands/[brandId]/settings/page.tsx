"use client";

import { useAppStore } from "@/lib/store";
import { useParams } from "next/navigation";
import { Settings } from "lucide-react";

export default function BrandSettingsPage() {
  const params = useParams();
  const brandId = params.brandId as string;
  const brand = useAppStore((s) => s.brands.find((b) => b.id === brandId));

  if (!brand) {
    return (
      <div
        className="rounded-lg p-12 text-center"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Brand not found.
        </p>
      </div>
    );
  }

  const deliverySettings = [
    {
      label: "White Label Review Links",
      value: "Enabled",
      description:
        "Guest review and upload pages present brand-safe language and suppress platform branding.",
      tone: "success" as const,
    },
    {
      label: "Client Theme Enforcement",
      value: "Enabled",
      description:
        "Brand color and naming are applied on external review surfaces for consistent client-facing delivery.",
      tone: "info" as const,
    },
  ];

  return (
    <div>
      {/* Section header */}
      <div className="flex items-center gap-2 mb-5">
        <Settings size={16} style={{ color: "var(--accent)" }} />
        <span
          className="text-sm font-medium"
          style={{ color: "var(--text-primary)" }}
        >
          Brand Settings
        </span>
      </div>

      {/* Settings form */}
      <div
        className="rounded-lg p-6"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        <div className="flex flex-col gap-5 max-w-lg">
          {/* Brand Name */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              Brand Name
            </label>
            <input
              type="text"
              value={brand.name}
              readOnly
              disabled
              className="px-3 py-2 rounded-md text-sm"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
                fontFamily: "var(--font-sans)",
                opacity: 0.7,
                cursor: "not-allowed",
              }}
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              Description
            </label>
            <textarea
              value={brand.description}
              readOnly
              disabled
              rows={3}
              className="px-3 py-2 rounded-md text-sm resize-none"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
                fontFamily: "var(--font-sans)",
                opacity: 0.7,
                cursor: "not-allowed",
              }}
            />
          </div>

          {/* Brand Color */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              Brand Color
            </label>
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-md flex-shrink-0"
                style={{
                  background: brand.color,
                  border: "1px solid var(--border-subtle)",
                }}
              />
              <input
                type="text"
                value={brand.color}
                readOnly
                disabled
                className="px-3 py-2 rounded-md text-sm flex-1"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-mono)",
                  opacity: 0.7,
                  cursor: "not-allowed",
                }}
              />
            </div>
          </div>

          {/* Slug */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              Slug
            </label>
            <input
              type="text"
              value={brand.slug}
              readOnly
              disabled
              className="px-3 py-2 rounded-md text-sm"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
                fontFamily: "var(--font-mono)",
                opacity: 0.7,
                cursor: "not-allowed",
              }}
            />
          </div>

          {/* Created date */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              Created
            </label>
            <input
              type="text"
              value={new Date(brand.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
              readOnly
              disabled
              className="px-3 py-2 rounded-md text-sm"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
                fontFamily: "var(--font-mono)",
                opacity: 0.7,
                cursor: "not-allowed",
              }}
            />
          </div>
        </div>

        {/* White label and delivery options */}
        <div className="mt-6">
          <h3
            className="text-xs uppercase tracking-wider mb-3"
            style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}
          >
            Delivery Settings
          </h3>
          <div
            className="rounded-lg overflow-hidden"
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            {deliverySettings.map((setting, idx) => {
              const badgeStyle =
                setting.tone === "success"
                  ? {
                      background: "var(--success-subtle)",
                      color: "var(--success-text)",
                    }
                  : {
                      background: "var(--accent-subtle)",
                      color: "var(--accent)",
                    };

              return (
                <div
                  key={setting.label}
                  className="px-4 py-3"
                  style={{
                    borderBottom:
                      idx < deliverySettings.length - 1
                        ? "1px solid var(--border-subtle)"
                        : "none",
                  }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="text-sm font-medium"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {setting.label}
                    </span>
                    <span
                      className="text-caption px-2 py-0.5 rounded-sm"
                      style={{
                        ...badgeStyle,
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      {setting.value}
                    </span>
                  </div>
                  <p className="text-meta mt-1" style={{ color: "var(--text-meta)" }}>
                    {setting.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Note */}
        <div
          className="mt-6 px-4 py-3 rounded-md text-xs"
          style={{
            background: "var(--bg-overlay)",
            border: "1px solid var(--border-subtle)",
            color: "var(--text-muted)",
            lineHeight: 1.6,
          }}
        >
          Brand settings are read-only in this prototype. In production, authorized users would be able to edit these fields.
        </div>
      </div>
    </div>
  );
}
