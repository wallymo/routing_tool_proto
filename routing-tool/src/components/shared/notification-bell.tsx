"use client";

import { Bell } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAppStore } from "@/lib/store";
import { ScrollArea } from "@/components/ui/scroll-area";

export function NotificationBell() {
  const { notifications, markNotificationRead } = useAppStore();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="relative flex items-center justify-center w-9 h-9 rounded-md transition-colors"
          style={{
            color: "var(--text-muted)",
            background: "transparent",
            border: "none",
            cursor: "pointer",
          }}
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span
              className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 rounded-full flex items-center justify-center text-caption font-semibold px-1"
              style={{
                background: "var(--error)",
                color: "#fff",
              }}
            >
              {unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-80 p-0"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-lg)",
        }}
      >
        <div
          className="px-4 py-3 text-sm font-medium flex items-center justify-between"
          style={{
            borderBottom: "1px solid var(--border-subtle)",
            color: "var(--text-primary)",
          }}
        >
          Notifications
          {unreadCount > 0 && (
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{
                background: "var(--accent-subtle)",
                color: "var(--accent)",
              }}
            >
              {unreadCount} new
            </span>
          )}
        </div>
        <ScrollArea className="max-h-80">
          {notifications.length === 0 ? (
            <div
              className="px-4 py-8 text-center text-sm"
              style={{ color: "var(--text-muted)" }}
            >
              No notifications yet
            </div>
          ) : (
            <div className="flex flex-col">
              {notifications.slice(0, 10).map((n) => (
                <button
                  key={n.id}
                  className="text-left px-4 py-3 transition-colors"
                  style={{
                    background: n.read ? "transparent" : "var(--accent-subtle)",
                    borderBottom: "1px solid var(--border-subtle)",
                    border: "none",
                    borderBlockEnd: "1px solid var(--border-subtle)",
                    cursor: "pointer",
                    width: "100%",
                  }}
                  onClick={() => markNotificationRead(n.id)}
                >
                  <div
                    className="text-sm font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {n.title}
                  </div>
                  <div
                    className="text-xs mt-0.5"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {n.message}
                  </div>
                  <div
                    className="text-caption mt-1"
                    style={{ color: "var(--text-meta)" }}
                  >
                    {formatTimeAgo(n.createdAt)}
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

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
