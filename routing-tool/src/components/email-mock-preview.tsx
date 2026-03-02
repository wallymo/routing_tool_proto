"use client";

import React from "react";
import { Mail } from "lucide-react";

export interface EmailMockPreviewProps {
  fromName?: string;
  brandName?: string;
  toName: string;
  toEmail: string;
  proofName: string;
  customMessage: string;
  proofUrl?: string;
}

function truncateMessage(message: string, maxLength = 84): string {
  const cleaned = message.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 1)}…`;
}

export function EmailMockPreview({
  fromName,
  brandName,
  toName,
  toEmail,
  proofName,
  customMessage,
  proofUrl,
}: EmailMockPreviewProps) {
  const senderBrand = brandName?.trim() || fromName?.trim() || "Your Brand";
  const sanitizedMessage =
    customMessage.trim() ||
    `Hi ${toName}, your review is needed for "${proofName}". Please take a look when you can.`;
  const ctaHref = proofUrl?.trim() || "#";

  return (
    <div
      className="w-full overflow-hidden rounded-xl border shadow-sm"
      style={{
        background: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
        fontFamily: "var(--font-sans)",
        color: "var(--text-primary)",
      }}
    >
      <div
        className="border-b px-4 py-3 sm:px-5"
        style={{
          borderColor: "var(--border-subtle)",
          background: "var(--bg-elevated)",
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}
            >
              <span style={{ color: "var(--text-muted)" }}>From:</span> {senderBrand} via
              {" Hedgehox "}
              &lt;noreply@hedgehox.io&gt;
            </p>
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}
            >
              <span style={{ color: "var(--text-muted)" }}>To:</span> {toName} &lt;{toEmail}
              &gt;
            </p>
          </div>
          <span
            className="pt-0.5 text-[11px] uppercase tracking-[0.08em]"
            style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}
          >
            EMAIL PREVIEW
          </span>
        </div>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <div
          className="rounded-lg border px-4 py-3"
          style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}
        >
          <p className="text-[11px] uppercase tracking-[0.08em]" style={{ color: "var(--text-meta)" }}>
            Subject
          </p>
          <p
            className="mt-1 text-sm font-semibold"
            style={{ color: "var(--text-primary)", fontFamily: "var(--font-sans)" }}
          >
            Your review is needed: {proofName}
          </p>
        </div>

        <div
          className="space-y-4 rounded-lg border px-4 py-4"
          style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}
        >
          <p className="text-sm leading-6 whitespace-pre-wrap" style={{ color: "var(--text-secondary)" }}>
            {sanitizedMessage}
          </p>

          <div className="pt-1">
            <a
              href={ctaHref}
              className="inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium no-underline transition-colors"
              style={{
                background: "var(--accent)",
                color: "#ffffff",
                fontFamily: "var(--font-sans)",
              }}
            >
              Open Proof in Hedgehox
            </a>
          </div>
        </div>
      </div>

      <div
        className="border-t px-5 py-3 text-xs sm:px-6"
        style={{
          borderColor: "var(--border-subtle)",
          color: "var(--text-meta)",
          background: "var(--bg-elevated)",
          fontFamily: "var(--font-sans)",
        }}
      >
        This is a preview. Emails are not actually sent in prototype mode.
      </div>
    </div>
  );
}

export function EmailMockPreviewCompact({
  toName,
  proofName,
  message,
}: {
  toName: string;
  proofName: string;
  message: string;
}) {
  return (
    <div
      className="inline-flex max-w-full items-center gap-2 rounded-md border px-2.5 py-2 text-xs"
      style={{
        borderColor: "var(--border-subtle)",
        background: "var(--bg-elevated)",
        color: "var(--text-secondary)",
        fontFamily: "var(--font-sans)",
      }}
      title={`Email to ${toName} about ${proofName}`}
    >
      <Mail size={14} style={{ color: "var(--accent)", flexShrink: 0 }} aria-hidden />
      <span className="font-medium" style={{ color: "var(--text-primary)" }}>
        Email to {toName}:
      </span>
      <span className="truncate" style={{ color: "var(--text-muted)", maxWidth: "20rem" }}>
        {truncateMessage(message)}
      </span>
    </div>
  );
}
