"use client";

import { AppShell } from "@/components/layout/app-shell";
import { useAppStore } from "@/lib/store";
import Link from "next/link";
import { TrendingUp, FileText, Users } from "lucide-react";

export default function ActiveProjectsPage() {
  const projects = useAppStore((s) => s.projects);
  const brands = useAppStore((s) => s.brands);
  const users = useAppStore((s) => s.users);
  const activeProjects = projects.filter((p) => p.status === "active");
  const draftProjects = projects.filter((p) => p.status === "draft");

  return (
    <AppShell>
      <div style={{ background: "var(--bg-base)", minHeight: "100%" }}>
        <div className="px-6 py-6">
          <div className="mb-6">
            <h1
              className="text-2xl font-light"
              style={{
                color: "var(--text-primary)",
                letterSpacing: "-0.5px",
                fontFamily: "var(--font-display)",
              }}
            >
              Active Projects
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              All projects currently in progress across your brands.
            </p>
          </div>

          {/* Active */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={16} style={{ color: "var(--cyan-vivid)" }} />
              <span
                className="text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                Active
              </span>
              <span
                className="text-caption px-2 py-0.5 rounded-full"
                style={{
                  background: "var(--accent-subtle)",
                  color: "var(--accent)",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {activeProjects.length}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeProjects.map((project) => {
                const brand = brands.find((b) => b.id === project.brandId);
                const pm = users.find((u) => u.id === project.pmId);
                return (
                  <Link
                    key={project.id}
                    href={`/brands/${project.brandId}/projects/${project.id}`}
                    className="p-4 rounded-lg transition-colors no-underline"
                    style={{
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border-subtle)",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.borderColor = "var(--border-default)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.borderColor = "var(--border-subtle)")
                    }
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: brand?.color || "var(--accent)" }}
                      />
                      <span
                        className="text-caption uppercase tracking-wider"
                        style={{ color: "var(--text-meta)" }}
                      >
                        {brand?.name}
                      </span>
                    </div>
                    <div
                      className="text-sm font-medium mb-1"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {project.name}
                    </div>
                    <div
                      className="text-xs mb-3 line-clamp-2"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {project.description}
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5">
                        <FileText
                          size={12}
                          style={{ color: "var(--text-disabled)" }}
                        />
                        <span
                          className="text-meta"
                          style={{
                            color: "var(--text-muted)",
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          {project.proofCount} proofs
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users
                          size={12}
                          style={{ color: "var(--text-disabled)" }}
                        />
                        <span
                          className="text-meta"
                          style={{
                            color: "var(--text-muted)",
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          {project.memberIds.length}
                        </span>
                      </div>
                      {pm && (
                        <div className="flex items-center gap-1.5 ml-auto">
                          <div
                            className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-medium"
                            style={{
                              background: "var(--accent-muted)",
                              color: "var(--accent)",
                            }}
                          >
                            {pm.initials}
                          </div>
                          <span
                            className="text-caption"
                            style={{ color: "var(--text-meta)" }}
                          >
                            {pm.name.split(" ")[0]}
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Draft */}
          {draftProjects.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span
                  className="text-sm font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Drafts
                </span>
                <span
                  className="text-caption px-2 py-0.5 rounded-full"
                  style={{
                    background: "var(--bg-overlay)",
                    color: "var(--text-muted)",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  {draftProjects.length}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {draftProjects.map((project) => {
                  const brand = brands.find((b) => b.id === project.brandId);
                  return (
                    <Link
                      key={project.id}
                      href={`/brands/${project.brandId}/projects/${project.id}`}
                      className="p-4 rounded-lg transition-colors no-underline"
                      style={{
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border-subtle)",
                        opacity: 0.7,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = "var(--border-default)";
                        e.currentTarget.style.opacity = "1";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "var(--border-subtle)";
                        e.currentTarget.style.opacity = "0.7";
                      }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ background: brand?.color || "var(--accent)" }}
                        />
                        <span
                          className="text-caption uppercase tracking-wider"
                          style={{ color: "var(--text-meta)" }}
                        >
                          {brand?.name}
                        </span>
                        <span
                          className="text-caption px-1.5 py-0.5 rounded ml-auto"
                          style={{
                            background: "var(--bg-overlay)",
                            color: "var(--text-muted)",
                          }}
                        >
                          Draft
                        </span>
                      </div>
                      <div
                        className="text-sm font-medium"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {project.name}
                      </div>
                      <div
                        className="text-xs mt-1"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {project.description}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
