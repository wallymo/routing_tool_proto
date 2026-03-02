"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import type { UserRole } from "@/lib/types";

const roleLabels: Record<UserRole, string> = {
  pm: "Project Manager",
  "content-art": "Content / Art",
  "review-only": "Review Only",
};

function roleLandingPath(role: UserRole): string {
  if (role === "content-art") return "/active";
  if (role === "review-only") return "/queue";
  return "/";
}

export default function LoginPage() {
  const router = useRouter();
  const mockSignIn = useAppStore((s) => s.mockSignIn);
  const isAuthenticated = useAppStore((s) => !!s.authSession?.isAuthenticated);
  const [email, setEmail] = useState("keilly.fernandez@routingtool.io");
  const [role, setRole] = useState<UserRole>("pm");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(roleLandingPath(role));
    }
  }, [isAuthenticated, role, router]);

  const handleSignIn = () => {
    const result = mockSignIn(email, role);
    if (!result.ok) {
      setError(result.error ?? "Sign in failed");
      return;
    }
    setError("");
    router.replace(roleLandingPath(role));
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "var(--bg-base)" }}
    >
      <div
        className="w-full max-w-md rounded-xl p-6"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-subtle)",
          boxShadow: "var(--shadow-md)",
        }}
      >
        <h1
          className="text-xl font-semibold"
          style={{ color: "var(--text-primary)", fontFamily: "var(--font-display)" }}
        >
          Hedgehox SSO (Mock)
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          Use your MKG email to enter the Release 1 demo.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              MKG Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@mkg.com"
              className="w-full mt-1 rounded-md px-3 py-2 text-sm outline-none"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-default)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          <div>
            <label className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
              Role
            </label>
            <div className="mt-1 grid grid-cols-1 gap-2">
              {(Object.keys(roleLabels) as UserRole[]).map((option) => (
                <button
                  key={option}
                  onClick={() => setRole(option)}
                  className="px-3 py-2 rounded-md text-sm text-left"
                  style={{
                    border: "1px solid var(--border-default)",
                    background:
                      role === option ? "var(--accent-subtle)" : "var(--bg-surface)",
                    color: role === option ? "var(--text-primary)" : "var(--text-secondary)",
                    cursor: "pointer",
                  }}
                >
                  {roleLabels[option]}
                </button>
              ))}
            </div>
          </div>

          {error ? (
            <p className="text-sm" style={{ color: "var(--error-text)" }}>
              {error}
            </p>
          ) : null}

          <button
            onClick={handleSignIn}
            className="w-full rounded-md px-3 py-2 text-sm font-medium"
            style={{
              background: "var(--accent)",
              color: "var(--bg-deep)",
              border: "none",
              cursor: "pointer",
            }}
          >
            Sign in with SSO
          </button>
        </div>
      </div>
    </div>
  );
}
