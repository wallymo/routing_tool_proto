"use client";

import { useAppStore } from "@/lib/store";
import { ActivityEvent } from "@/lib/types";
import {
  MessageSquare,
  Eye,
  CheckCircle2,
  AtSign,
  Upload,
  FilePlus,
  Layers,
  Pencil,
  Trash2,
  Link,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const eventIcons: Record<string, typeof MessageSquare> = {
  "message-sent": MessageSquare,
  "proof-opened": Eye,
  "decision-made": CheckCircle2,
  mention: AtSign,
  "file-uploaded": Upload,
  "proof-created": FilePlus,
  "version-added": Layers,
  "comment-added": MessageSquare,
  "assignment-added": CheckCircle2,
  "guest-link-created": Link,
  "proof-renamed": Pencil,
  "proof-deleted": Trash2,
};

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function ActivityLog({
  events,
  maxHeight = "400px",
}: {
  events: ActivityEvent[];
  maxHeight?: string;
}) {
  const users = useAppStore((s) => s.users);

  const sorted = [...events].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <ScrollArea style={{ maxHeight }}>
      <div className="flex flex-col">
        {sorted.map((event) => {
          const Icon = eventIcons[event.type] || MessageSquare;
          const user = users.find((u) => u.id === event.userId);
          return (
            <div
              key={event.id}
              className="flex gap-3 px-4 py-3"
              style={{ borderBottom: "1px solid var(--border-subtle)" }}
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{
                  background: "var(--bg-overlay)",
                  color: "var(--text-muted)",
                }}
              >
                <Icon size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm" style={{ color: "var(--text-secondary)" }}>
                  <span className="font-medium" style={{ color: "var(--text-primary)" }}>
                    {user?.name || "Unknown"}
                  </span>{" "}
                  {event.message}
                </div>
                <div
                  className="text-meta mt-0.5"
                  style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}
                >
                  {formatTimeAgo(event.createdAt)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
