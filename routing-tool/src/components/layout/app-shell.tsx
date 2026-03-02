"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Building2,
  Search,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  MoreHorizontal,
  Users,
  Settings,
  Zap,
  CheckCircle2,
  Upload,
  FileText,
  TrendingUp,
  Target,
  GitBranch,
  ListChecks,
  Clock3,
  FolderUp,
  BotMessageSquare,
  Sparkles,
  SendHorizontal,
  X,
} from "lucide-react";
import { UserMenu } from "./user-menu";
import { NotificationBell } from "../shared/notification-bell";
import { useAppStore } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import type { UserRole } from "@/lib/types";

/* ── Nav structure matching prototype ─────────────── */

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
  badge?: string;
  badgeType?: "count" | "soon";
  disabled?: boolean;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

interface RoleNavPreset {
  primarySections: NavSection[];
  secondaryItems: NavItem[];
}

const roleLabels: Record<UserRole, string> = {
  pm: "Project Manager",
  "content-art": "Content / Art",
  "review-only": "Review Only",
};

const roleNavPresets: Record<UserRole, RoleNavPreset> = {
  pm: {
    primarySections: [
      {
        label: "Home",
        items: [
          { label: "Dashboard", href: "/", icon: LayoutDashboard },
          { label: "Review Queue", href: "/queue", icon: ListChecks },
        ],
      },
      {
        label: "Brands",
        items: [{ label: "All Brands", href: "/brands", icon: Building2 }],
      },
      {
        label: "Tools",
        items: [
          { label: "Echo", href: "/tools/echo", icon: Zap, badge: "3", badgeType: "count" },
          { label: "Claims Detector", href: "/tools/claims", icon: Target },
          { label: "Routing Prototype", href: "/tools/route", icon: GitBranch },
        ],
      },
    ],
    secondaryItems: [
      { label: "Recent Activity", href: "/recent", icon: Clock3 },
      { label: "Upload Portal", href: "/upload", icon: FolderUp },
      { label: "User Management", href: "/admin", icon: Users },
      { label: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
  "content-art": {
    primarySections: [
      {
        label: "Work",
        items: [
          { label: "Active Projects", href: "/active", icon: Zap },
          { label: "Review Queue", href: "/queue", icon: ListChecks },
        ],
      },
      {
        label: "Brands",
        items: [{ label: "All Brands", href: "/brands", icon: Building2 }],
      },
      {
        label: "Tools",
        items: [
          { label: "Echo", href: "/tools/echo", icon: Zap, badge: "3", badgeType: "count" },
          { label: "Claims Detector", href: "/tools/claims", icon: Target },
          { label: "Routing Prototype", href: "/tools/route", icon: GitBranch },
        ],
      },
    ],
    secondaryItems: [
      { label: "Recent Activity", href: "/recent", icon: Clock3 },
      { label: "Upload Portal", href: "/upload", icon: FolderUp },
    ],
  },
  "review-only": {
    primarySections: [
      {
        label: "Review",
        items: [
          { label: "Review Queue", href: "/queue", icon: ListChecks },
          { label: "Recent Activity", href: "/recent", icon: Clock3 },
        ],
      },
      {
        label: "Brands",
        items: [{ label: "All Brands", href: "/brands", icon: Building2 }],
      },
      {
        label: "Tools",
        items: [
          { label: "Routing Prototype", href: "/tools/route", icon: GitBranch },
          { label: "Claims Detector", href: "/tools/claims", icon: Target },
        ],
      },
    ],
    secondaryItems: [
      { label: "Active Projects", href: "/active", icon: Zap },
      { label: "Echo", href: "/tools/echo", icon: Zap, badge: "3", badgeType: "count" },
      { label: "Upload Portal", href: "/upload", icon: FolderUp },
    ],
  },
};

const projectStatusAccent: Record<string, string> = {
  active: "var(--success)",
  draft: "var(--warning)",
  archived: "var(--text-disabled)",
};

const spikeQuickPrompts = [
  "Brainstorm a campaign",
  "Run Claims Detector on a doc",
  "What's trending in oncology?",
  "Status on my active jobs",
];

const spikePreviousConvos = [
  {
    title: "Alderon MLR timeline review",
    meta: "Today · 4 messages",
    prompt: "Continue our Alderon MLR discussion",
  },
  {
    title: "Meridian Health Q1 wireframe feedback",
    meta: "Yesterday · 8 messages",
    prompt: "Pick up where we left off on Meridian Health",
  },
  {
    title: "Northfield competitive landscape brainstorm",
    meta: "Feb 14 · 12 messages",
    prompt: "What did we decide on the Northfield competitive analysis?",
  },
];

type SpikeMessage = {
  id: string;
  role: "user" | "spike";
  text: string;
};

function spikeReply(message: string) {
  const lower = message.toLowerCase();
  if (lower.includes("claim") || lower.includes("brief") || lower.includes("doc")) {
    return "I can run Claims Detector on that. Upload your document and I'll flag compliance and regulatory risk.";
  }
  if (lower.includes("campaign") || lower.includes("brainstorm") || lower.includes("pitch")) {
    return "Let's build it. Share brand, audience, and core message and I'll draft 3-5 campaign angles with rationale.";
  }
  if (lower.includes("competitor") || lower.includes("research") || lower.includes("trend")) {
    return "I can pull competitive intel on messaging, claim patterns, and recent launches. Which brand should I focus on?";
  }
  if (lower.includes("status") || lower.includes("job") || lower.includes("run")) {
    return "You have 2 active jobs: Claims Detector is processing Brief_Q2_Oncology.pdf and Echo flagged 3 sessions for review.";
  }
  if (lower.includes("echo") || lower.includes("session")) {
    return "Echo flagged 3 sessions in your latest batch. Two show high-confidence risk signals. Want toplines?";
  }
  if (lower.includes("route") || lower.includes("routing")) {
    return "Routing Prototype is ready. Share the route scope and I'll help validate sequencing and review logic.";
  }
  return "Got it. Give me a little more context on brand, product, or therapeutic area and I'll get specific.";
}

/* ── Sidebar resize constants ─────────────────────── */
const SIDEBAR_MIN = 60;
const SIDEBAR_MAX = 400;
const SNAP_THRESHOLD = 120;

/* ── Shell ─────────────────────────────────────────── */

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(240);
  const [isDragging, setIsDragging] = useState(false);
  const [lastExpandedWidth, setLastExpandedWidth] = useState(240);
  const dragStartRef = useRef<{ startX: number; startWidth: number } | null>(null);
  const [brandsExpanded, setBrandsExpanded] = useState(true);
  const [expandedBrandIds, setExpandedBrandIds] = useState<Set<string>>(
    () => new Set()
  );
  const [spikeDrawerOpen, setSpikeDrawerOpen] = useState(false);
  const [spikeInput, setSpikeInput] = useState("");
  const [spikeMessages, setSpikeMessages] = useState<SpikeMessage[]>([]);
  const [spikePrevCollapsed, setSpikePrevCollapsed] = useState(true);
  const [moreExpanded, setMoreExpanded] = useState(true);
  const spikeInputRef = useRef<HTMLInputElement>(null);
  const spikeMessagesRef = useRef<HTMLDivElement>(null);
  const currentRole = useAppStore((s) => s.currentRole);
  const brands = useAppStore((s) => s.brands);
  const projects = useAppStore((s) => s.projects);
  const whiteLabel = useAppStore((s) => s.whiteLabel);
  const roleNavPreset = roleNavPresets[currentRole];
  const moreGroupId = "sidebar-more-group";
  const isCustomBrand = whiteLabel.mode === "custom" && whiteLabel.isApplied;
  const appBrandName = isCustomBrand ? whiteLabel.brandName.trim() || "Hedgehox" : "Hedgehox";
  const appBrandLogo = isCustomBrand ? whiteLabel.logoDataUrl : null;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  const navSections = useMemo<NavSection[]>(
    () => [
      ...roleNavPreset.primarySections,
      ...(roleNavPreset.secondaryItems.length > 0
        ? [{ label: "More", items: roleNavPreset.secondaryItems }]
        : []),
    ],
    [roleNavPreset]
  );

  const brandsWithProjects = useMemo(
    () =>
      [...brands]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((brand) => ({
          brand,
          projects: projects
            .filter((project) => project.brandId === brand.id)
            .sort((a, b) => a.name.localeCompare(b.name)),
        })),
    [brands, projects]
  );

  const activeBrandId = useMemo(() => {
    if (!pathname.startsWith("/brands/")) return null;
    return pathname.split("/")[2] || null;
  }, [pathname]);

  useEffect(() => {
    if (!pathname.startsWith("/brands")) return;
    setBrandsExpanded(true);
    if (!activeBrandId) return;
    setExpandedBrandIds((prev) => {
      if (prev.has(activeBrandId)) return prev;
      const next = new Set(prev);
      next.add(activeBrandId);
      return next;
    });
  }, [pathname, activeBrandId]);

  useEffect(() => {
    setMoreExpanded(true);
  }, [currentRole]);

  const toggleBrandExpansion = (brandId: string) => {
    setExpandedBrandIds((prev) => {
      const next = new Set(prev);
      if (next.has(brandId)) {
        next.delete(brandId);
      } else {
        next.add(brandId);
      }
      return next;
    });
  };

  const closeSpikeDrawer = () => setSpikeDrawerOpen(false);

  /* ── Sidebar drag-to-resize handlers ───────────── */
  const handleResizeMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      dragStartRef.current = { startX: e.clientX, startWidth: sidebarWidth };
      setIsDragging(true);
    },
    [sidebarWidth]
  );

  useEffect(() => {
    if (!isDragging) return;

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    const onMouseMove = (e: MouseEvent) => {
      if (!dragStartRef.current) return;
      const delta = e.clientX - dragStartRef.current.startX;
      let newWidth = dragStartRef.current.startWidth + delta;
      newWidth = Math.max(SIDEBAR_MIN, Math.min(SIDEBAR_MAX, newWidth));

      if (newWidth < SNAP_THRESHOLD) {
        setSidebarWidth(SIDEBAR_MIN);
        setCollapsed(true);
      } else {
        setSidebarWidth(newWidth);
        setCollapsed(false);
      }
    };

    const onMouseUp = () => {
      setIsDragging(false);
      dragStartRef.current = null;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      // Save the last expanded width
      setSidebarWidth((w) => {
        if (w > SIDEBAR_MIN) setLastExpandedWidth(w);
        return w;
      });
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isDragging]);

  const sendSpikeMessage = (rawMessage?: string) => {
    const message = (rawMessage ?? spikeInput).trim();
    if (!message) return;

    setSpikeMessages((prev) => [
      ...prev,
      {
        id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        role: "user",
        text: message,
      },
    ]);
    setSpikeInput("");

    window.setTimeout(() => {
      setSpikeMessages((prev) => [
        ...prev,
        {
          id: `spike_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          role: "spike",
          text: spikeReply(message),
        },
      ]);
    }, 850);
  };

  const setPrompt = (prompt: string) => {
    setSpikeInput(prompt);
    if (!spikeDrawerOpen) setSpikeDrawerOpen(true);
    window.setTimeout(() => spikeInputRef.current?.focus(), 120);
  };

  useEffect(() => {
    if (!spikeDrawerOpen) return;
    const timer = window.setTimeout(() => spikeInputRef.current?.focus(), 220);
    return () => window.clearTimeout(timer);
  }, [spikeDrawerOpen]);

  useEffect(() => {
    if (!spikeDrawerOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeSpikeDrawer();
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [spikeDrawerOpen]);

  useEffect(() => {
    const messagesElement = spikeMessagesRef.current;
    if (!messagesElement || !spikeDrawerOpen) return;
    messagesElement.scrollTop = messagesElement.scrollHeight;
  }, [spikeMessages, spikeDrawerOpen]);

  return (
    <div
      className="h-screen overflow-hidden"
      style={{
        display: "grid",
        gridTemplateColumns: `${collapsed && !isDragging ? SIDEBAR_MIN : sidebarWidth}px 1fr`,
        transition: isDragging ? "none" : "grid-template-columns 0.3s cubic-bezier(0.4,0,0.2,1)",
      }}
    >
      {/* ── Sidebar ────────────────────────────────── */}
      <nav
        className="flex flex-col h-screen overflow-y-auto overflow-x-hidden"
        style={{
          position: "relative",
          background: "var(--sidebar-bg)",
          borderRight: "1px solid var(--border-subtle)",
          padding: sidebarWidth < 140 ? "12px" : "20px",
          transition: isDragging ? "none" : "padding 0.3s cubic-bezier(0.4,0,0.2,1)",
          minWidth: 0,
        }}
      >
        {/* Brand */}
        <div
          className="relative flex items-center gap-3 pb-5 mb-4"
          style={{
            borderBottom: "1px solid var(--border-subtle)",
            minHeight: 28,
            justifyContent: collapsed ? "center" : "flex-start",
          }}
        >
          {/* Logo mark (always visible) */}
          <div
            className="w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0"
            style={{ background: "var(--accent)", color: "var(--bg-surface)" }}
          >
            {appBrandLogo ? (
              <img
                src={appBrandLogo}
                alt={`${appBrandName} logo`}
                className="w-5 h-5 object-contain"
              />
            ) : (
              appBrandName.charAt(0).toUpperCase()
            )}
          </div>

          {/* Name (fades based on sidebar width) */}
          <span
            className="text-sm font-semibold whitespace-nowrap overflow-hidden"
            style={{
              fontSize: 16,
              color: "var(--text-primary)",
              letterSpacing: "-0.2px",
              opacity: collapsed ? 0 : Math.min(1, (sidebarWidth - 100) / 60),
              transition: isDragging ? "none" : "opacity 0.2s ease, width 0.3s cubic-bezier(0.4,0,0.2,1)",
              width: collapsed ? 0 : "auto",
            }}
          >
            {appBrandName}
          </span>

          {/* Collapse toggle */}
          <button
            onClick={() => {
              if (collapsed) {
                setSidebarWidth(lastExpandedWidth);
                setCollapsed(false);
              } else {
                setLastExpandedWidth(sidebarWidth);
                setCollapsed(true);
                setSidebarWidth(SIDEBAR_MIN);
              }
            }}
            className="flex items-center justify-center w-6 h-6 rounded-full"
            style={{
              position: collapsed ? "static" : "absolute",
              top: 0,
              right: 0,
              background: "transparent",
              border: "none",
              color: "var(--text-muted)",
              cursor: "pointer",
              transition: "color 0.15s, background 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "var(--accent)";
              e.currentTarget.style.background = "var(--bg-overlay)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "var(--text-muted)";
              e.currentTarget.style.background = "transparent";
            }}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar navigation" : "Collapse sidebar navigation"}
            aria-expanded={!collapsed}
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Nav Sections */}
        <div className="flex-1 flex flex-col gap-0.5">
          {navSections.map((section) => {
            const isMoreSection = section.label === "More";
            return (
              <div key={section.label}>
                {/* Section label */}
                {!isMoreSection && !collapsed && (
                  <div
                    className="px-3 mb-2 text-meta font-semibold uppercase"
                    style={{
                      color: "var(--text-muted)",
                      fontSize: 12,
                      letterSpacing: "1.5px",
                      marginTop: section.label === "Home" ? 0 : 20,
                    }}
                  >
                    {section.label}
                  </div>
                )}
                {!isMoreSection && collapsed && section.label !== "Home" && (
                  <div className="my-2" style={{ borderTop: "1px solid var(--border-subtle)" }} />
                )}
                {isMoreSection && (
                  <>
                    <div className="my-2" style={{ borderTop: "1px solid var(--border-subtle)" }} />
                    <button
                      type="button"
                      onClick={() => setMoreExpanded((prev) => !prev)}
                      aria-label={moreExpanded ? "Collapse more navigation" : "Expand more navigation"}
                      aria-expanded={moreExpanded}
                      aria-controls={moreGroupId}
                      className="w-full flex items-center gap-3 rounded-md mb-px"
                      style={{
                        padding: collapsed ? "8px" : "8px 12px",
                        justifyContent: collapsed ? "center" : "flex-start",
                        background: "transparent",
                        border: "none",
                        color: "var(--text-muted)",
                        cursor: "pointer",
                      }}
                    >
                      <span className="w-[18px] h-[18px] flex items-center justify-center flex-shrink-0">
                        <MoreHorizontal size={14} />
                      </span>
                      {!collapsed && (
                        <span className="text-meta font-semibold uppercase" style={{ fontSize: 12 }}>
                          More
                        </span>
                      )}
                      {!collapsed && (
                        <ChevronDown
                          size={12}
                          style={{
                            marginLeft: "auto",
                            transform: moreExpanded ? "rotate(0deg)" : "rotate(-90deg)",
                            transition: "transform 0.15s cubic-bezier(0.4,0,0.2,1)",
                          }}
                        />
                      )}
                    </button>
                  </>
                )}

                {/* Items */}
                {(!isMoreSection || moreExpanded) && (
                  <div id={isMoreSection ? moreGroupId : undefined}>
                    {section.items.map((item) => {
                const active = isActive(item.href);
                const ItemIcon = item.icon;
                const isBrandsRoot = section.label === "Brands" && item.href === "/brands";

                if (isBrandsRoot && !collapsed) {
                  return (
                    <div key={item.href} className="mb-1">
                      <div
                        className="flex items-center gap-1 rounded-md mb-px pr-1"
                        style={{
                          background: active ? "var(--accent-subtle)" : "transparent",
                          transition: "background 0.15s cubic-bezier(0.4,0,0.2,1)",
                        }}
                        onMouseEnter={(e) => {
                          if (!active) e.currentTarget.style.background = "var(--bg-overlay)";
                        }}
                        onMouseLeave={(e) => {
                          if (!active) e.currentTarget.style.background = "transparent";
                        }}
                      >
                        <button
                          onClick={() => setBrandsExpanded((prev) => !prev)}
                          className="w-6 h-6 flex items-center justify-center rounded"
                          style={{
                            border: "none",
                            background: "transparent",
                            color: "var(--text-disabled)",
                            cursor: "pointer",
                            flexShrink: 0,
                          }}
                          title={brandsExpanded ? "Collapse brands" : "Expand brands"}
                          aria-label={brandsExpanded ? "Collapse brands" : "Expand brands"}
                          aria-expanded={brandsExpanded}
                          aria-controls="sidebar-brands-tree"
                        >
                          {brandsExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                        </button>

                        <Link
                          href={item.href}
                          className="flex items-center gap-3 flex-1 rounded-md py-2 pr-2 no-underline min-w-0"
                          style={{
                            fontSize: 14,
                            color: active ? "var(--text-primary)" : "var(--text-muted)",
                            transition: "color 0.15s cubic-bezier(0.4,0,0.2,1)",
                          }}
                        >
                          <span
                            className="w-[18px] h-[18px] flex items-center justify-center flex-shrink-0"
                            style={{ color: active ? "var(--accent)" : undefined }}
                          >
                            <ItemIcon size={14} />
                          </span>
                          <span className="truncate">{item.label}</span>
                        </Link>
                      </div>

                      {brandsExpanded && (
                        <div id="sidebar-brands-tree" className="mt-1 ml-1 flex flex-col">
                          {brandsWithProjects.length === 0 && (
                            <div
                              className="px-2 py-1.5 text-xs"
                              style={{ color: "var(--text-meta)", fontSize: 12 }}
                            >
                              No brands yet
                            </div>
                          )}
                          {brandsWithProjects.map(
                            ({ brand, projects: brandProjects }, brandIndex) => {
                              const brandHref = `/brands/${brand.id}`;
                              const isBrandRouteActive = isActive(brandHref);
                              const hasActiveProject = brandProjects.some((project) =>
                                isActive(`/brands/${brand.id}/projects/${project.id}`)
                              );
                              const isBrandDirectActive =
                                isBrandRouteActive && !hasActiveProject;
                              const hasProjects = brandProjects.length > 0;
                              const isBrandExpanded = expandedBrandIds.has(brand.id);
                              const isLastBrand =
                                brandIndex === brandsWithProjects.length - 1;

                              return (
                                <div key={brand.id} className="relative pl-3">
                                  <span
                                    aria-hidden
                                    className="absolute left-0 w-px"
                                    style={{
                                      top: 0,
                                      bottom: isLastBrand ? "50%" : 0,
                                      background: "var(--border-default)",
                                      opacity: 0.7,
                                      pointerEvents: "none",
                                    }}
                                  />
                                  <span
                                    aria-hidden
                                    className="absolute left-0 top-1/2 h-px w-2 -translate-y-1/2"
                                    style={{
                                      background: "var(--border-default)",
                                      opacity: 0.7,
                                      pointerEvents: "none",
                                    }}
                                  />

                                  <div
                                    className="flex items-center gap-1 rounded-md pr-1 h-7"
                                    style={{
                                      background: isBrandDirectActive
                                        ? `color-mix(in srgb, ${brand.color || "var(--accent)"} 14%, transparent)`
                                        : "transparent",
                                      transition:
                                        "background 0.15s cubic-bezier(0.4,0,0.2,1)",
                                    }}
                                    onMouseEnter={(e) => {
                                      if (!isBrandDirectActive) {
                                        e.currentTarget.style.background = "var(--bg-overlay)";
                                      }
                                    }}
                                    onMouseLeave={(e) => {
                                      if (!isBrandDirectActive) {
                                        e.currentTarget.style.background = "transparent";
                                      }
                                    }}
                                  >
                                    {hasProjects ? (
                                      <button
                                        onClick={() => toggleBrandExpansion(brand.id)}
                                        className="w-5 h-5 flex items-center justify-center rounded"
                                        style={{
                                          border: "none",
                                          background: "transparent",
                                          color: "var(--text-disabled)",
                                          cursor: "pointer",
                                          flexShrink: 0,
                                        }}
                                        title={
                                          isBrandExpanded
                                            ? `Collapse ${brand.name}`
                                            : `Expand ${brand.name}`
                                        }
                                        aria-label={
                                          isBrandExpanded
                                            ? `Collapse ${brand.name}`
                                            : `Expand ${brand.name}`
                                        }
                                        aria-expanded={isBrandExpanded}
                                        aria-controls={`brand-projects-${brand.id}`}
                                      >
                                        {isBrandExpanded ? (
                                          <ChevronDown size={11} />
                                        ) : (
                                          <ChevronRight size={11} />
                                        )}
                                      </button>
                                    ) : (
                                      <span className="w-5 h-5 flex-shrink-0" />
                                    )}

                                    <Link
                                      href={brandHref}
                                      className="flex items-center flex-1 rounded-md py-1.5 pr-2 no-underline min-w-0"
                                      style={{
                                        fontSize: 14,
                                        color: isBrandDirectActive
                                          ? (brand.color || "var(--text-primary)")
                                          : hasActiveProject
                                          ? (brand.color || "var(--accent)")
                                          : "var(--text-secondary)",
                                      }}
                                    >
                                      <span className="truncate">{brand.name}</span>
                                    </Link>
                                  </div>

                                  {isBrandExpanded && hasProjects && (
                                    <div
                                      id={`brand-projects-${brand.id}`}
                                      className="ml-1 mt-0.5 mb-1 flex flex-col"
                                    >
                                      {brandProjects.map((project, projectIndex) => {
                                        const projectHref = `/brands/${brand.id}/projects/${project.id}`;
                                        const isProjectActive = isActive(projectHref);
                                        const statusColor =
                                          projectStatusAccent[project.status] ||
                                          "var(--text-disabled)";
                                        const isLastProject =
                                          projectIndex === brandProjects.length - 1;

                                        return (
                                          <div
                                            key={project.id}
                                            className="relative pl-3"
                                          >
                                            <span
                                              aria-hidden
                                              className="absolute left-0 w-px"
                                              style={{
                                                top: 0,
                                                bottom: isLastProject ? "50%" : 0,
                                                background: "var(--border-subtle)",
                                                pointerEvents: "none",
                                              }}
                                            />
                                            <span
                                              aria-hidden
                                              className="absolute left-0 top-1/2 h-px w-2 -translate-y-1/2"
                                              style={{
                                                background: "var(--border-subtle)",
                                                pointerEvents: "none",
                                              }}
                                            />
                                            <Link
                                              href={projectHref}
                                              className="flex items-center gap-2 rounded-md h-6 pl-2 pr-2 no-underline min-w-0"
                                              style={{
                                                fontSize: 13,
                                                color: isProjectActive
                                                  ? "var(--cyan-vivid)"
                                                  : "var(--text-muted)",
                                                background: isProjectActive
                                                  ? "var(--cyan-subtle)"
                                                  : "transparent",
                                                transition:
                                                  "all 0.15s cubic-bezier(0.4,0,0.2,1)",
                                              }}
                                              onMouseEnter={(e) => {
                                                if (!isProjectActive) {
                                                  e.currentTarget.style.color =
                                                    "var(--text-secondary)";
                                                  e.currentTarget.style.background =
                                                    "var(--accent-subtle)";
                                                }
                                              }}
                                              onMouseLeave={(e) => {
                                                if (!isProjectActive) {
                                                  e.currentTarget.style.color =
                                                    "var(--text-muted)";
                                                  e.currentTarget.style.background =
                                                    "transparent";
                                                }
                                              }}
                                            >
                                              <span
                                                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                                                style={{ background: statusColor }}
                                              />
                                              <span className="truncate">{project.name}</span>
                                              <GitBranch
                                                size={11}
                                                style={{
                                                  marginLeft: "auto",
                                                  flexShrink: 0,
                                                  color: isProjectActive
                                                    ? "var(--cyan-vivid)"
                                                    : "var(--text-disabled)",
                                                }}
                                              />
                                            </Link>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            }
                          )}
                        </div>
                      )}
                    </div>
                  );
                }

                if (item.disabled) {
                  return (
                    <div
                      key={item.href}
                      className="flex items-center gap-3 rounded-md mb-px"
                      style={{
                        padding: collapsed ? "8px" : "8px 12px",
                        justifyContent: collapsed ? "center" : "flex-start",
                        opacity: 0.4,
                        cursor: "not-allowed",
                        fontSize: 14,
                        color: "var(--text-muted)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                      }}
                      title={item.label}
                    >
                      <span className="w-[18px] h-[18px] flex items-center justify-center flex-shrink-0">
                        <ItemIcon size={14} />
                      </span>
                      {!collapsed && <span>{item.label}</span>}
                      {!collapsed && item.badge && item.badgeType === "soon" && (
                        <span
                          className="ml-auto flex-shrink-0 text-caption"
                          style={{
                            fontWeight: 600,
                            letterSpacing: "0.3px",
                            textTransform: "uppercase",
                            color: "var(--cyan-vivid)",
                            background:
                              "color-mix(in srgb, var(--cyan-vivid) 16%, transparent)",
                            border:
                              "1px solid color-mix(in srgb, var(--cyan-vivid) 28%, transparent)",
                            padding: "1px 6px",
                            borderRadius: "var(--radius-sm)",
                            fontFamily: "var(--font-sans)",
                          }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-md mb-px no-underline"
                    style={{
                      padding: collapsed ? "8px" : "8px 12px",
                      justifyContent: collapsed ? "center" : "flex-start",
                      fontSize: 14,
                      color: active ? "var(--text-primary)" : "var(--text-muted)",
                      background: active ? "var(--accent-subtle)" : "transparent",
                      transition: "all 0.15s cubic-bezier(0.4,0,0.2,1)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                    }}
                    onMouseEnter={(e) => {
                      if (!active) {
                        e.currentTarget.style.color = "var(--text-secondary)";
                        e.currentTarget.style.background = "var(--accent-subtle)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!active) {
                        e.currentTarget.style.color = "var(--text-muted)";
                        e.currentTarget.style.background = "transparent";
                      }
                    }}
                    title={collapsed ? item.label : undefined}
                    aria-label={collapsed ? item.label : undefined}
                  >
                    <span
                      className="w-[18px] h-[18px] flex items-center justify-center flex-shrink-0"
                      style={{ color: active ? "var(--accent)" : undefined }}
                    >
                      <ItemIcon size={14} />
                    </span>
                    {!collapsed && <span>{item.label}</span>}
                    {!collapsed && item.badge && item.badgeType === "count" && (
                      <span
                        className="ml-auto flex-shrink-0 text-caption"
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontWeight: 600,
                          color: active ? "var(--accent)" : "var(--cyan-vivid)",
                          background: active
                            ? "color-mix(in srgb, var(--accent) 16%, transparent)"
                            : "color-mix(in srgb, var(--cyan-vivid) 14%, transparent)",
                          border: active
                            ? "1px solid color-mix(in srgb, var(--accent) 28%, transparent)"
                            : "1px solid color-mix(in srgb, var(--cyan-vivid) 24%, transparent)",
                          padding: "1px 6px",
                          borderRadius: "var(--radius-sm)",
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div
          className="pt-4 flex flex-col gap-3"
          style={{ borderTop: "1px solid var(--border-subtle)", marginTop: "auto" }}
        >
          {/* Role indicator */}
          {!collapsed && (
            <div
              className="px-3 py-2 rounded-md text-xs"
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-muted)",
              }}
            >
              Role:{" "}
              <span style={{ color: "var(--accent)" }}>{roleLabels[currentRole]}</span>
            </div>
          )}

          {/* User */}
          <div
            className="flex items-center gap-3 px-3 py-2 rounded-md overflow-hidden"
            style={{
              fontSize: 13,
              color: "var(--text-muted)",
              justifyContent: collapsed ? "center" : "flex-start",
            }}
          >
            <UserMenu />
            {!collapsed && (
              <span className="whitespace-nowrap overflow-hidden text-ellipsis">
                {useAppStore.getState().users.find((u) => u.id === useAppStore.getState().currentUserId)?.name || "User"}
              </span>
            )}
          </div>
        </div>

        {/* Drag handle */}
        <div
          onMouseDown={handleResizeMouseDown}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sidebar"
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: 6,
            cursor: "col-resize",
            zIndex: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onMouseEnter={(e) => {
            const indicator = e.currentTarget.firstElementChild as HTMLElement;
            if (indicator) indicator.style.opacity = "1";
          }}
          onMouseLeave={(e) => {
            if (isDragging) return;
            const indicator = e.currentTarget.firstElementChild as HTMLElement;
            if (indicator) indicator.style.opacity = "0";
          }}
        >
          <div
            style={{
              width: 2,
              height: 32,
              borderRadius: 2,
              background: isDragging ? "var(--accent)" : "var(--border-default)",
              opacity: isDragging ? 1 : 0,
              transition: "opacity 0.15s ease, background 0.15s ease",
            }}
          />
        </div>
      </nav>

      {/* ── Main wrapper ───────────────────────────── */}
      <div className="flex flex-col h-screen overflow-hidden min-w-0">
        {/* Topbar */}
        <header
          className="flex items-center justify-between flex-shrink-0 px-6 py-4"
          style={{
            background: "var(--topbar-bg)",
            borderBottom: "1px solid var(--topbar-border)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            zIndex: 10,
          }}
        >
          <Breadcrumb pathname={pathname} />
          <div className="flex items-center gap-4">
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-md"
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-default)",
              }}
            >
              <Search size={14} style={{ color: "var(--text-disabled)" }} />
              <Input
                type="search"
                aria-label="Global search"
                placeholder="Search across Hedgehox..."
                className="h-auto w-48 border-none bg-transparent px-0 py-0 text-sm shadow-none focus-visible:ring-0 focus-visible:border-transparent"
                style={{ color: "var(--text-primary)" }}
              />
              <span
                className="text-caption px-1.5 py-0.5 rounded"
                style={{
                  background: "var(--bg-overlay)",
                  color: "var(--text-meta)",
                  fontFamily: "var(--font-mono)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                ⌘K
              </span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="w-9 h-9 rounded-full flex items-center justify-center"
                  style={{
                    border: "1px solid var(--border-default)",
                    background: "var(--bg-elevated)",
                    color: "var(--accent)",
                    cursor: "pointer",
                    transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "var(--accent)";
                    e.currentTarget.style.boxShadow = "0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--border-default)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                  title="Quick Actions"
                  aria-label="Quick Actions"
                >
                  <Zap size={15} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border-default)",
                  borderRadius: 8,
                  minWidth: 220,
                  padding: "4px 0",
                }}
              >
                {[
                  { href: "/queue", label: "Open Review Queue", icon: CheckCircle2 },
                  { href: "/upload", label: "Generate Upload Link", icon: Upload },
                  { href: "/tools/claims", label: "Run Claims Detector", icon: FileText },
                  { href: "/tools/route", label: "Validate Route Setup", icon: TrendingUp },
                  { href: "/admin", label: "Manage Team Access", icon: Zap },
                ].map((action) => (
                  <DropdownMenuItem key={action.href} asChild>
                    <Link
                      href={action.href}
                      className="flex items-center gap-2.5 px-3 py-2 no-underline cursor-pointer"
                      style={{ color: "var(--text-secondary)" }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "var(--bg-surface)";
                        e.currentTarget.style.color = "var(--text-primary)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                        e.currentTarget.style.color = "var(--text-secondary)";
                      }}
                    >
                      <action.icon size={14} style={{ color: "var(--accent)" }} />
                      <span className="text-sm">{action.label}</span>
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <button
              onClick={() => setSpikeDrawerOpen(true)}
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{
                border: "1px solid color-mix(in srgb, var(--warning) 30%, transparent)",
                background:
                  "radial-gradient(circle at 30% 30%, color-mix(in srgb, var(--warning) 30%, transparent), color-mix(in srgb, var(--accent) 30%, transparent))",
                color: "var(--warning)",
                cursor: "pointer",
                transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.borderColor = "var(--warning)";
                e.currentTarget.style.boxShadow =
                  "0 0 0 3px color-mix(in srgb, var(--warning) 14%, transparent)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.borderColor =
                  "color-mix(in srgb, var(--warning) 30%, transparent)";
                e.currentTarget.style.boxShadow = "none";
              }}
              title="Open Spike Assistant"
              aria-label="Open Spike Assistant"
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(140deg, color-mix(in srgb, var(--warning) 35%, transparent), color-mix(in srgb, var(--accent) 45%, transparent))",
                  border: "1px solid color-mix(in srgb, var(--warning) 20%, transparent)",
                }}
              >
                <Sparkles size={13} />
              </div>
            </button>
            <NotificationBell />
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto" style={{ paddingLeft: 24, paddingRight: 24 }}>{children}</main>
      </div>

      {/* Spike Global Drawer */}
      <div
        onClick={closeSpikeDrawer}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.45)",
          zIndex: 999,
          opacity: spikeDrawerOpen ? 1 : 0,
          pointerEvents: spikeDrawerOpen ? "auto" : "none",
          transition: "opacity 0.25s ease",
        }}
      />
      <aside
        style={{
          position: "fixed",
          right: 0,
          top: 0,
          width: "min(420px, 100vw)",
          height: "100vh",
          background: "var(--bg-surface)",
          borderLeft: "1px solid var(--border-default)",
          display: "flex",
          flexDirection: "column",
          transform: spikeDrawerOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.28s cubic-bezier(0.4,0,0.2,1)",
          zIndex: 1000,
          boxShadow: "var(--shadow-lg)",
        }}
      >
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{
                background:
                  "linear-gradient(145deg, color-mix(in srgb, var(--warning) 20%, var(--bg-elevated)), color-mix(in srgb, var(--accent) 24%, var(--bg-elevated)))",
                border: "1px solid color-mix(in srgb, var(--warning) 24%, transparent)",
              }}
            >
              <BotMessageSquare size={16} style={{ color: "var(--warning)" }} />
            </div>
            <div>
              <div className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                Spike
              </div>
              <div className="text-xs" style={{ color: "var(--success)" }}>
                ● Ready
              </div>
            </div>
          </div>
          <button
            onClick={closeSpikeDrawer}
            className="w-7 h-7 rounded-md flex items-center justify-center"
            style={{
              border: "none",
              background: "transparent",
              color: "var(--text-muted)",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--bg-elevated)";
              e.currentTarget.style.color = "var(--text-primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--text-muted)";
            }}
            title="Close Spike Drawer"
            aria-label="Close Spike Drawer"
          >
            <X size={15} />
          </button>
        </div>

        <div
          ref={spikeMessagesRef}
          className="flex-1 overflow-y-auto px-5 py-4"
          style={{ display: "flex", flexDirection: "column", gap: 12 }}
        >
          {spikeMessages.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center py-10">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(145deg, color-mix(in srgb, var(--warning) 20%, var(--bg-elevated)), color-mix(in srgb, var(--accent) 24%, var(--bg-elevated)))",
                  border: "1px solid color-mix(in srgb, var(--warning) 24%, transparent)",
                }}
              >
                <BotMessageSquare size={26} style={{ color: "var(--warning)" }} />
              </div>
              <p
                className="text-sm italic max-w-60"
                style={{ color: "var(--text-secondary)" }}
              >
                &quot;What are we working on today?&quot;
              </p>
            </div>
          )}

          {spikeMessages.map((message) => {
            const isSpike = message.role === "spike";
            return (
              <div
                key={message.id}
                className="flex items-start gap-2"
                style={{ flexDirection: isSpike ? "row" : "row-reverse" }}
              >
                {isSpike && (
                  <div
                    className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
                    style={{
                      background:
                        "linear-gradient(145deg, color-mix(in srgb, var(--warning) 18%, var(--bg-elevated)), color-mix(in srgb, var(--accent) 22%, var(--bg-elevated)))",
                      border: "1px solid color-mix(in srgb, var(--warning) 24%, transparent)",
                    }}
                  >
                    <BotMessageSquare size={14} style={{ color: "var(--warning)" }} />
                  </div>
                )}
                <div
                  className="text-[13px] leading-[1.5] px-3.5 py-2.5 max-w-[300px]"
                  style={{
                    background: isSpike ? "var(--bg-elevated)" : "var(--accent)",
                    color: isSpike ? "var(--text-primary)" : "#fff",
                    border: isSpike ? "1px solid var(--border-subtle)" : "1px solid transparent",
                    borderRadius: isSpike ? "2px 10px 10px 10px" : "10px 2px 10px 10px",
                  }}
                >
                  {message.text}
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-5 pt-2 pb-1.5 flex flex-wrap gap-1.5">
          {spikeQuickPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => setPrompt(prompt)}
              className="text-xs px-2.5 py-1 rounded-full"
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-default)",
                color: "var(--text-secondary)",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--accent)";
                e.currentTarget.style.color = "var(--text-primary)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border-default)";
                e.currentTarget.style.color = "var(--text-secondary)";
              }}
            >
              {prompt}
            </button>
          ))}
        </div>

        <div className="px-5 pb-5 pt-3" style={{ borderTop: "1px solid var(--border-subtle)" }}>
          <div className="flex items-center gap-2">
            <input
              ref={spikeInputRef}
              type="text"
              value={spikeInput}
              onChange={(event) => setSpikeInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") sendSpikeMessage();
              }}
              placeholder="Ask Spike anything..."
              className="flex-1 px-3.5 py-2.5 rounded-lg text-sm border outline-none"
              style={{
                background: "var(--bg-elevated)",
                borderColor: "var(--border-default)",
                color: "var(--text-primary)",
                fontFamily: "var(--font-sans)",
              }}
            />
            <button
              onClick={() => sendSpikeMessage()}
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{
                border: "none",
                background: "var(--warning)",
                color: "#111",
                cursor: "pointer",
                opacity: spikeInput.trim() ? 1 : 0.65,
              }}
              title="Send to Spike"
              aria-label="Send to Spike"
            >
              <SendHorizontal size={14} />
            </button>
          </div>
        </div>

        <div
          className="border-t"
          style={{
            borderColor: "var(--border-subtle)",
            maxHeight: spikePrevCollapsed ? 40 : 220,
            transition: "max-height 0.2s cubic-bezier(0.4,0,0.2,1)",
          }}
        >
          <button
            onClick={() => setSpikePrevCollapsed((prev) => !prev)}
            className="w-full flex items-center justify-between px-5 py-2.5"
            style={{
              background: "transparent",
              border: "none",
              color: "var(--text-muted)",
              cursor: "pointer",
            }}
            aria-label={
              spikePrevCollapsed
                ? "Expand previous conversations"
                : "Collapse previous conversations"
            }
            aria-expanded={!spikePrevCollapsed}
            aria-controls="spike-previous-conversations"
          >
            <span
              className="text-meta font-semibold uppercase tracking-[0.5px]"
              style={{ color: "var(--text-muted)" }}
            >
              Previous Conversations
            </span>
            <ChevronDown
              size={12}
              style={{
                transform: spikePrevCollapsed ? "rotate(-90deg)" : "rotate(0deg)",
                transition: "transform 0.15s cubic-bezier(0.4,0,0.2,1)",
              }}
            />
          </button>
          {!spikePrevCollapsed && (
            <div id="spike-previous-conversations" className="px-2 pb-2 flex flex-col gap-1 overflow-y-auto max-h-40">
              {spikePreviousConvos.map((conversation) => (
                <button
                  key={conversation.title}
                  onClick={() => setPrompt(conversation.prompt)}
                  className="w-full text-left px-3 py-2 rounded-md flex items-start gap-2"
                  style={{
                    border: "1px solid transparent",
                    background: "transparent",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "var(--bg-elevated)";
                    e.currentTarget.style.borderColor = "var(--border-subtle)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.borderColor = "transparent";
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                    style={{ background: "var(--warning)" }}
                  />
                  <span className="min-w-0">
                    <span
                      className="block text-xs truncate"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {conversation.title}
                    </span>
                    <span
                      className="block text-meta mt-0.5"
                      style={{ color: "var(--text-meta)" }}
                    >
                      {conversation.meta}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

/* ── Breadcrumb ────────────────────────────────────── */

function Breadcrumb({ pathname }: { pathname: string }) {
  const segments = pathname.split("/").filter(Boolean);
  const brands = useAppStore((s) => s.brands);
  const projects = useAppStore((s) => s.projects);
  const proofs = useAppStore((s) => s.proofs);

  const labelMap: Record<string, string> = {
    brands: "Brands",
    projects: "Projects",
    proofs: "Proofs",
    review: "Review",
    activity: "Activity",
    settings: "Settings",
    people: "People",
    tools: "Tools",
    admin: "Admin",
    echo: "Echo",
    claims: "Claims Detector",
    route: "Routing Prototype",
    files: "Files",
  };

  const crumbs: { label: string; href: string }[] = [
    { label: "Hedgehox", href: "/" },
  ];

  let href = "";
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const prevSeg = segments[i - 1];
    href += `/${seg}`;

    let label = labelMap[seg];
    if (!label) {
      // Resolve dynamic IDs based on the preceding segment
      if (prevSeg === "brands") {
        label = brands.find((b) => b.id === seg)?.name || seg;
      } else if (prevSeg === "projects") {
        label = projects.find((p) => p.id === seg)?.name || seg;
      } else if (prevSeg === "proofs") {
        label = proofs.find((p) => p.id === seg)?.name || seg;
      } else {
        label = seg;
      }
    }

    // Skip structural segments that just act as URL groupings
    // e.g. /brands/b1/projects/p2 → "Brands / Acme / Projects / Campaign X" not "Brands / Acme / Projects / Campaign X"
    crumbs.push({ label, href });
  }

  // If only root, show just "Dashboard"
  if (segments.length === 0) {
    crumbs.push({ label: "Dashboard", href: "/" });
  }

  return (
    <nav className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
      {crumbs.map((crumb, i) => (
        <span key={crumb.href + i} className="flex items-center gap-1.5">
          {i > 0 && (
            <span style={{ color: "var(--text-disabled)" }}>/</span>
          )}
          {i === crumbs.length - 1 ? (
            <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>
              {crumb.label}
            </span>
          ) : (
            <Link
              href={crumb.href}
              className="no-underline"
              style={{ color: "var(--text-muted)" }}
            >
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
