"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { UserRole } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { RotateCcw, User, LogOut } from "lucide-react";

const roleLabels: Record<UserRole, string> = {
  pm: "Project Manager",
  "content-art": "Content / Art",
  "review-only": "Review Only",
};

export function UserMenu() {
  const { currentRole, setRole, resetData, users, currentUserId } =
    useAppStore();
  const currentUser = users.find((u) => u.id === currentUserId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold cursor-pointer transition-all"
          style={{
            background: "var(--accent-muted)",
            color: "var(--accent)",
            border: "none",
          }}
        >
          {currentUser?.initials || "SC"}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-56"
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-lg)",
        }}
      >
        <DropdownMenuLabel
          className="font-normal"
          style={{ color: "var(--text-secondary)" }}
        >
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
              {currentUser?.name || "Keilly Fernandez"}
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {currentUser?.email || "keilly.fernandez@routingtool.io"}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator style={{ background: "var(--border-subtle)" }} />

        {/* Role Switcher */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger
            className="text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            <User size={14} className="mr-2" />
            Role: {roleLabels[currentRole]}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-default)",
              borderRadius: "var(--radius-lg)",
            }}
          >
            <DropdownMenuRadioGroup
              value={currentRole}
              onValueChange={(v) => setRole(v as UserRole)}
            >
              {(Object.keys(roleLabels) as UserRole[]).map((role) => (
                <DropdownMenuRadioItem
                  key={role}
                  value={role}
                  className="text-sm"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {roleLabels[role]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator style={{ background: "var(--border-subtle)" }} />

        {/* Reset Demo Data */}
        <DropdownMenuItem
          className="text-sm cursor-pointer"
          style={{ color: "var(--error-text)" }}
          onClick={() => {
            if (confirm("Reset all demo data to initial state?")) {
              resetData();
              window.location.reload();
            }
          }}
        >
          <RotateCcw size={14} className="mr-2" />
          Reset Demo Data
        </DropdownMenuItem>

        <DropdownMenuSeparator style={{ background: "var(--border-subtle)" }} />

        <DropdownMenuItem
          className="text-sm cursor-pointer"
          style={{ color: "var(--text-muted)" }}
        >
          <LogOut size={14} className="mr-2" />
          Sign Out (SSO)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
