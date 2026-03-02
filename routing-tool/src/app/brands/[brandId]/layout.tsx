"use client";

import { AppShell } from "@/components/layout/app-shell";
import { SecondaryTabs } from "@/components/layout/secondary-tabs";
import { useAppStore } from "@/lib/store";
import { useParams, usePathname } from "next/navigation";

export default function BrandDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const pathname = usePathname();
  const brandId = params.brandId as string;
  const brand = useAppStore((s) => s.brands.find((b) => b.id === brandId));
  const isProjectContext = pathname.includes(`/brands/${brandId}/projects/`);

  const brandTabs = [
    { label: "Projects", href: `/brands/${brandId}` },
    { label: "People", href: `/brands/${brandId}/people` },
    { label: "Activity", href: `/brands/${brandId}/activity` },
    { label: "Settings", href: `/brands/${brandId}/settings` },
  ];

  if (!brand) {
    return (
      <AppShell>
        <div
          style={{ background: "var(--bg-base)", minHeight: "100%" }}
          className="flex items-center justify-center"
        >
          <div className="text-center">
            <h2
              className="text-lg font-medium mb-2"
              style={{ color: "var(--text-primary)" }}
            >
              Brand not found
            </h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              The brand you are looking for does not exist or has been removed.
            </p>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div style={{ background: "var(--bg-base)", minHeight: "100%" }}>
        {/* Brand header */}
        <div
          className={`w-full ${isProjectContext ? "px-6 pt-3 pb-2" : "px-6 pt-6 pb-4"}`}
        >
          <div className={`flex items-center ${isProjectContext ? "gap-2.5" : "gap-4"}`}>
            <div
              className={`${isProjectContext ? "w-8 h-8 text-xs rounded-md" : "w-12 h-12 text-base rounded-lg"} flex items-center justify-center font-bold`}
              style={{
                background: brand.color,
                color: "#fff",
                fontFamily: "var(--font-display)",
              }}
            >
              {brand.logoInitials}
            </div>
            <div>
              <h1
                className={isProjectContext ? "text-base font-medium" : "text-xl font-semibold"}
                style={{
                  color: "var(--text-primary)",
                  letterSpacing: "-0.3px",
                  fontFamily: "var(--font-display)",
                }}
              >
                {brand.name}
              </h1>
              {!isProjectContext && (
                <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
                  {brand.description}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Secondary tabs */}
        {!isProjectContext && (
          <div className="w-full px-6">
            <SecondaryTabs tabs={brandTabs} />
          </div>
        )}

        {/* Content */}
        <div className={`w-full ${isProjectContext ? "" : "px-6 py-6"}`}>
          {children}
        </div>
      </div>
    </AppShell>
  );
}
