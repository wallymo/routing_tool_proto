"use client";

import { AppShell } from "@/components/layout/app-shell";
import { useAppStore } from "@/lib/store";
import { Shield, Users, Building2, FileText, Activity } from "lucide-react";

export default function AdminPage() {
  const users = useAppStore((s) => s.users);
  const brands = useAppStore((s) => s.brands);
  const projects = useAppStore((s) => s.projects);
  const proofs = useAppStore((s) => s.proofs);
  const currentRole = useAppStore((s) => s.currentRole);

  const stats = [
    { label: "Users", value: users.length, icon: Users, color: "var(--accent)" },
    { label: "Brands", value: brands.length, icon: Building2, color: "var(--cyan-vivid)" },
    { label: "Projects", value: projects.length, icon: Activity, color: "var(--warning)" },
    { label: "Proofs", value: proofs.length, icon: FileText, color: "var(--success)" },
  ];

  if (currentRole !== "pm") {
    return (
      <AppShell>
        <div
          style={{ background: "var(--bg-base)", minHeight: "100%" }}
        >
          <div className="px-6 py-6">
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-4"
                style={{
                  background: "var(--error-subtle)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <Shield size={24} style={{ color: "var(--error)" }} />
              </div>
              <h2
                className="text-lg font-medium mb-1"
                style={{ color: "var(--text-primary)" }}
              >
                Access Restricted
              </h2>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Admin settings are only available to Project Managers.
                <br />
                Switch to PM role from the user menu to access this page.
              </p>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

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
              Admin
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              System overview and workspace settings.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="p-4 rounded-lg"
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <stat.icon size={16} style={{ color: stat.color }} />
                  <span
                    className="text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {stat.label}
                  </span>
                </div>
                <div
                  className="text-2xl font-light"
                  style={{
                    color: "var(--text-primary)",
                    fontFamily: "var(--font-display)",
                  }}
                >
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          {/* Users Table */}
          <div
            className="rounded-lg overflow-hidden mb-8"
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <div
              className="px-5 py-3 flex items-center gap-2"
              style={{ borderBottom: "1px solid var(--border-subtle)" }}
            >
              <Users size={16} style={{ color: "var(--accent)" }} />
              <span
                className="text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                Users
              </span>
            </div>
            <div>
              {/* Header */}
              <div
                className="grid grid-cols-4 gap-4 px-5 py-2 text-caption uppercase tracking-wider"
                style={{
                  color: "var(--text-meta)",
                  fontFamily: "var(--font-mono)",
                  borderBottom: "1px solid var(--border-subtle)",
                  background: "var(--bg-surface)",
                }}
              >
                <span>Name</span>
                <span>Email</span>
                <span>Role</span>
                <span>Status</span>
              </div>
              {users.map((user) => (
                <div
                  key={user.id}
                  className="grid grid-cols-4 gap-4 px-5 py-3 items-center"
                  style={{
                    borderBottom: "1px solid var(--border-subtle)",
                  }}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-caption font-medium"
                      style={{
                        background: "var(--accent-muted)",
                        color: "var(--accent)",
                      }}
                    >
                      {user.initials}
                    </div>
                    <span
                      className="text-sm"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {user.name}
                    </span>
                  </div>
                  <span
                    className="text-xs"
                    style={{
                      color: "var(--text-muted)",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    {user.email}
                  </span>
                  <span
                    className="text-caption font-medium px-2 py-0.5 rounded-sm w-fit"
                    style={{
                      background:
                        user.role === "pm"
                          ? "var(--accent-subtle)"
                          : "var(--bg-overlay)",
                      color:
                        user.role === "pm"
                          ? "var(--accent)"
                          : "var(--text-muted)",
                    }}
                  >
                    {user.role === "pm"
                      ? "Project Manager"
                      : user.role === "content-art"
                      ? "Content / Art"
                      : "Review Only"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ background: "var(--success)" }}
                    />
                    <span
                      className="text-xs"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Active
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SSO Placeholder */}
          <div
            className="rounded-lg p-5"
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Shield size={16} style={{ color: "var(--accent)" }} />
              <span
                className="text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                Single Sign-On (SSO)
              </span>
              <span
                className="text-caption px-2 py-0.5 rounded-full ml-2"
                style={{
                  background: "var(--bg-overlay)",
                  color: "var(--text-meta)",
                }}
              >
                Placeholder
              </span>
            </div>
            <p
              className="text-sm"
              style={{ color: "var(--text-muted)", lineHeight: 1.6 }}
            >
              SSO configuration will be available in production. This prototype uses
              local role switching via the user menu as a stand-in for authentication.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
