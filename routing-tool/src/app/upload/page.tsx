"use client";

import { ShieldX } from "lucide-react";

export default function UploadLandingPage() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: "var(--bg-base)" }}
    >
      <div
        className="flex flex-col items-center gap-5 p-8 rounded-xl max-w-sm w-full text-center"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center"
          style={{ background: "var(--error-subtle)" }}
        >
          <ShieldX size={24} style={{ color: "var(--error)" }} />
        </div>
        <div>
          <h1
            className="text-lg font-medium"
            style={{
              color: "var(--text-primary)",
              fontFamily: "var(--font-display)",
              letterSpacing: "-0.3px",
            }}
          >
            Invalid Upload Link
          </h1>
          <p
            className="text-sm mt-2 leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            This upload link is not valid. Please check the link you received
            and try again, or contact the person who shared it with you.
          </p>
        </div>
      </div>
      <p
        className="text-xs mt-8"
        style={{ color: "var(--text-meta)" }}
      >
        Powered by Hedgehox
      </p>
    </div>
  );
}
