"use client";

import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div
        className="w-14 h-14 rounded-xl flex items-center justify-center mb-4"
        style={{
          background: "var(--accent-subtle)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        <Icon size={24} style={{ color: "var(--accent)" }} />
      </div>
      <h3
        className="text-base font-medium mb-1"
        style={{ color: "var(--text-primary)" }}
      >
        {title}
      </h3>
      <p
        className="text-sm max-w-sm"
        style={{ color: "var(--text-muted)", lineHeight: 1.6 }}
      >
        {description}
      </p>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 text-sm font-medium px-4 py-2 rounded-md transition-colors"
          style={{
            background: "var(--accent)",
            color: "var(--bg-surface)",
            border: "none",
            cursor: "pointer",
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
