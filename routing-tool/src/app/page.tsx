"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { useAppStore } from "@/lib/store";
import type { ActivityEvent, Project, Proof, ProofFileType, ReviewPipeline, UserRole } from "@/lib/types";
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  FolderClosed,
  FolderOpen,
  FolderPlus,
  GripVertical,
  Inbox,
  Layers,
  LayoutGrid,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

type Lane = "left" | "right" | "full";
type MetricId = "openDecisions" | "activeProjects" | "overdueReviews" | "proofsThisWeek";

type PmWidgetId =
  | "reviewQueue"
  | "pipelineTracker"
  | "proofFolders"
  | "feed";

type PmLayoutState = {
  lanes: Record<Lane, PmWidgetId[]>;
  disabled: PmWidgetId[];
};

const PM_WIDGET_ORDER: PmWidgetId[] = [
  "reviewQueue",
  "pipelineTracker",
  "proofFolders",
  "feed",
];

const DEFAULT_PM_LAYOUT: PmLayoutState = {
  lanes: {
    full: ["proofFolders"],
    left: ["reviewQueue"],
    right: ["pipelineTracker", "feed"],
  },
  disabled: [],
};

const PM_WIDGET_META: Record<PmWidgetId, { label: string; desc: string }> = {
  reviewQueue: { label: "Review Queue", desc: "Pending and in-review proofs" },
  pipelineTracker: { label: "Pipeline Tracker", desc: "Review pipeline progress across all proofs" },
  proofFolders: { label: "Proof Folders", desc: "Browse proof folders by brand and project" },
  feed: { label: "Activity Feed", desc: "Live activity across all your projects" },
};

const LANE_LABEL: Record<Lane, string> = {
  left: "Left (50%)",
  right: "Right (50%)",
  full: "Full (100%)",
};

type GanttOverviewItem = {
  projectId: string;
  name: string;
  startOffset: number;
  duration: number;
  colorVar: string;
  textVar: string;
  milestone?: number;
};

type GanttPhaseItem = {
  name: string;
  startOffset: number;
  duration: number;
  milestone?: number;
};

const GANTT_COLOR_PALETTE = [
  { colorVar: "--gantt-annexon", textVar: "--gantt-annexon-text" },
  { colorVar: "--gantt-vero", textVar: "--gantt-vero-text" },
  { colorVar: "--gantt-gbs", textVar: "--gantt-gbs-text" },
  { colorVar: "--gantt-luma", textVar: "--gantt-luma-text" },
  { colorVar: "--gantt-finch", textVar: "--gantt-finch-text" },
];

const GANTT_PHASE_LABELS = [
  "Kickoff & Scoping",
  "Content Drafting",
  "Legal & Medical Review",
  "Submission Package",
  "Feedback Integration",
];

const GANTT_BASE_DATE = new Date(2026, 1, 10);
const GANTT_TODAY_DATE = new Date(2026, 1, 17);

export default function DashboardPage() {
  const currentRole = useAppStore((s) => s.currentRole);
  const currentUserId = useAppStore((s) => s.currentUserId);

  return (
    <AppShell>
      <div style={{ background: "var(--bg-base)", minHeight: "100%" }}>
        <div className="px-6 py-6">
          {currentRole === "pm" ? (
            <PmDashboardHome key={`pm-home-${currentUserId}`} />
          ) : (
            <RoleDashboard role={currentRole} />
          )}
        </div>
      </div>
    </AppShell>
  );
}

function PmDashboardHome() {
  const currentUserId = useAppStore((s) => s.currentUserId);
  const users = useAppStore((s) => s.users);
  const proofs = useAppStore((s) => s.proofs);
  const projects = useAppStore((s) => s.projects);
  const brands = useAppStore((s) => s.brands);
  const activityEvents = useAppStore((s) => s.activityEvents);
  const reviewPipelines = useAppStore((s) => s.reviewPipelines);
  const folders = useAppStore((s) => s.folders);
  const addFolder = useAppStore((s) => s.addFolder);

  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [layout, setLayout] = useState<PmLayoutState>(() => readPmLayout(currentUserId));
  const [draggingWidget, setDraggingWidget] = useState<PmWidgetId | null>(null);
  const [dragOrigin, setDragOrigin] = useState<{ lane: Lane; index: number } | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<MetricId>("openDecisions");
  const [metricViewAll, setMetricViewAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [referenceNowMs, setReferenceNowMs] = useState(0);

  const currentUser = users.find((u) => u.id === currentUserId);
  const activeProjects = projects.filter((p) => p.status === "active");
  const reviewProofs = proofs.filter(
    (p) => p.status === "in-review" || p.status === "changes-requested"
  );
  const recentEvents = [...activityEvents]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 10);

  const layoutStorageKey = `pm-dashboard-layout:${currentUserId}`;

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(layoutStorageKey, JSON.stringify(layout));
  }, [layout, layoutStorageKey]);

  useEffect(() => {
    const updateReferenceNow = () => setReferenceNowMs(Date.now());
    updateReferenceNow();
    const intervalId = window.setInterval(updateReferenceNow, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const overviewStats = useMemo(() => {
    const latestProofTimestamp = proofs.reduce((max, proof) => {
      const ts = +new Date(proof.createdAt);
      return ts > max ? ts : max;
    }, 0);

    const openDecisions = proofs.reduce(
      (sum, proof) => sum + proof.assignees.filter((a) => a.decision === "pending").length,
      0
    );
    const overdueReviews = proofs.filter((p) => p.status === "changes-requested").length;
    const proofsThisWeek = proofs.filter(
      (p) => latestProofTimestamp - new Date(p.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000
    ).length;

    return [
      {
        id: "openDecisions" as MetricId,
        label: "Open Decisions",
        value: openDecisions,
        sub: "Proof versions awaiting approval",
        color: "var(--warning)",
      },
      {
        id: "activeProjects" as MetricId,
        label: "Active Projects",
        value: activeProjects.length,
        sub: "Portfolio currently in flight",
        color: "var(--success)",
      },
      {
        id: "overdueReviews" as MetricId,
        label: "Overdue Reviews",
        value: overdueReviews,
        sub: "Needs PM follow-up now",
        color: "var(--error)",
      },
      {
        id: "proofsThisWeek" as MetricId,
        label: "Proofs This Week",
        value: proofsThisWeek,
        sub: "New uploads across all brands",
        color: "var(--cyan-vivid)",
      },
    ];
  }, [activeProjects.length, proofs]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return proofs
      .filter((p) => p.name.toLowerCase().includes(q))
      .slice(0, 10)
      .map((proof) => {
        const project = projects.find((pr) => pr.id === proof.projectId);
        const brand = project ? brands.find((b) => b.id === project.brandId) : undefined;
        return {
          proof,
          projectName: project?.name ?? "—",
          brandName: brand?.name ?? "—",
          brandId: project?.brandId ?? "",
          projectId: proof.projectId,
        };
      });
  }, [searchQuery, proofs, projects, brands]);

  const totalSearchMatches = useMemo(() => {
    if (!searchQuery.trim()) return 0;
    const q = searchQuery.toLowerCase();
    return proofs.filter((p) => p.name.toLowerCase().includes(q)).length;
  }, [searchQuery, proofs]);

  const metricDetailData = useMemo(() => {
    const DAY_MS = 86_400_000;
    const latestTs = proofs.reduce((mx, p) => Math.max(mx, +new Date(p.createdAt)), 0);
    const now = referenceNowMs > 0 ? referenceNowMs : latestTs || GANTT_TODAY_DATE.getTime();

    const findBrand = (bId: string) => brands.find((b) => b.id === bId);
    const findProject = (pId: string) => projects.find((p) => p.id === pId);
    const findUser = (uId: string) => users.find((u) => u.id === uId);

    const openDecisions = proofs.flatMap((proof) => {
      const proj = findProject(proof.projectId);
      const brand = proj ? findBrand(proj.brandId) : undefined;
      return proof.assignees
        .filter((a) => a.decision === "pending")
        .map((a) => ({
          proofId: proof.id,
          projectId: proof.projectId,
          brandId: proj?.brandId ?? "",
          proofName: proof.name,
          brandName: brand?.name ?? "—",
          projectName: proj?.name ?? "—",
          assigneeName: findUser(a.userId)?.name ?? "Unknown",
          assigneeInitials: findUser(a.userId)?.initials ?? "?",
          daysWaiting: Math.max(0, Math.round((now - +new Date(proof.createdAt)) / DAY_MS)),
          dueDate: a.dueDate,
        }));
    }).sort((a, b) => b.daysWaiting - a.daysWaiting);

    const activeProjectsList = activeProjects
      .map((project) => {
        const brand = findBrand(project.brandId);
        const proofCount = proofs.filter((p) => p.projectId === project.id).length;
        return {
          projectId: project.id,
          brandId: project.brandId,
          projectName: project.name,
          brandName: brand?.name ?? "—",
          brandColor: brand?.color ?? "var(--accent)",
          proofCount,
          lastUpdated: project.updatedAt,
          status: project.status,
        };
      })
      .sort((a, b) => +new Date(b.lastUpdated) - +new Date(a.lastUpdated));

    const overdueReviews = proofs
      .filter((p) => p.status === "changes-requested")
      .map((proof) => {
        const proj = findProject(proof.projectId);
        const brand = proj ? findBrand(proj.brandId) : undefined;
        const requester = proof.assignees.find((a) => a.decision === "changes-requested");
        return {
          proofId: proof.id,
          projectId: proof.projectId,
          brandId: proj?.brandId ?? "",
          proofName: proof.name,
          brandName: brand?.name ?? "—",
          projectName: proj?.name ?? "—",
          requestedBy: requester ? (findUser(requester.userId)?.name ?? "Unknown") : "—",
          daysOverdue: Math.max(0, Math.round((now - +new Date(proof.updatedAt)) / DAY_MS)),
        };
      })
      .sort((a, b) => b.daysOverdue - a.daysOverdue);

    const proofsThisWeek = proofs
      .filter((p) => latestTs - +new Date(p.createdAt) < 7 * DAY_MS)
      .map((proof) => {
        const proj = findProject(proof.projectId);
        const brand = proj ? findBrand(proj.brandId) : undefined;
        return {
          proofId: proof.id,
          projectId: proof.projectId,
          brandId: proj?.brandId ?? "",
          proofName: proof.name,
          brandName: brand?.name ?? "—",
          projectName: proj?.name ?? "—",
          uploadedBy: findUser(proof.createdBy)?.name ?? "Unknown",
          date: proof.createdAt,
        };
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));

    return { openDecisions, activeProjectsList, overdueReviews, proofsThisWeek };
  }, [proofs, projects, brands, users, activeProjects, referenceNowMs]);

  const enabledSet = useMemo(() => {
    const set = new Set<PmWidgetId>();
    (Object.keys(layout.lanes) as Lane[]).forEach((lane) => {
      layout.lanes[lane].forEach((id) => set.add(id));
    });
    return set;
  }, [layout.lanes]);

  const handleToggleWidget = (id: PmWidgetId, enabled: boolean) => {
    setLayout((prev) => {
      const next = cloneLayout(prev);

      removeWidgetFromAll(next, id);
      if (enabled) {
        next.lanes.right.push(id);
      } else {
        if (!next.disabled.includes(id)) next.disabled.push(id);
      }

      return normalizeLayout(next);
    });
  };

  const handleMoveLane = (id: PmWidgetId, lane: Lane) => {
    setLayout((prev) => {
      const next = cloneLayout(prev);
      removeWidgetFromAll(next, id);
      next.lanes[lane].push(id);
      return normalizeLayout(next);
    });
  };

  const handleDragStart = (
    e: React.DragEvent,
    id: PmWidgetId,
    lane: Lane,
    index: number
  ) => {
    if (!customizeOpen) return;
    setDraggingWidget(id);
    setDragOrigin({ lane, index });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/widget-id", id);
    e.dataTransfer.setData("text/widget-origin", JSON.stringify({ lane, index }));
  };

  const handleDragEnd = () => {
    setDraggingWidget(null);
    setDragOrigin(null);
  };

  const handleDropAt = (
    e: React.DragEvent,
    targetLane: Lane,
    targetIndex: number
  ) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData("text/widget-id");
    const rawOrigin = e.dataTransfer.getData("text/widget-origin");
    const id = (raw || draggingWidget) as PmWidgetId | null;
    if (!id || !PM_WIDGET_ORDER.includes(id)) return;

    let origin: { lane: Lane; index: number } | null = dragOrigin;
    if (rawOrigin) {
      try {
        const parsed = JSON.parse(rawOrigin) as { lane?: Lane; index?: number };
        if (
          parsed &&
          (parsed.lane === "left" || parsed.lane === "right" || parsed.lane === "full") &&
          typeof parsed.index === "number"
        ) {
          origin = { lane: parsed.lane, index: parsed.index };
        }
      } catch {
        // ignore malformed origin payload
      }
    }

    setLayout((prev) => {
      const next = cloneLayout(prev);
      removeWidgetFromAll(next, id);
      next.disabled = next.disabled.filter((w) => w !== id);

      const list = next.lanes[targetLane];
      const insertIndex =
        origin && origin.lane === targetLane && origin.index < targetIndex
          ? targetIndex - 1
          : targetIndex;
      const safeIndex = Math.max(0, Math.min(insertIndex, list.length));
      list.splice(safeIndex, 0, id);

      return normalizeLayout(next);
    });

    setDraggingWidget(null);
    setDragOrigin(null);
  };

  const renderLane = (lane: Lane) => {
    const items = layout.lanes[lane];

    return (
      <div
        className="flex flex-col gap-5"
        onDragOver={(e) => {
          if (!customizeOpen) return;
          e.preventDefault();
        }}
      >
        {customizeOpen && (
          <LaneDropZone
            label={`Drop in ${LANE_LABEL[lane]}`}
            onDrop={(e) => handleDropAt(e, lane, 0)}
          />
        )}

        {items.map((id, index) => (
          <div key={`${lane}-${id}-${index}`}>
              <div
                draggable={customizeOpen}
                onDragStart={(e) => handleDragStart(e, id, lane, index)}
                onDragEnd={handleDragEnd}
                style={{
                opacity: draggingWidget === id ? 0.6 : 1,
                cursor: customizeOpen ? "grab" : "default",
              }}
            >
              <PmWidget
                id={id}
                lane={lane}
                customizeOpen={customizeOpen}
                proofs={proofs}
                reviewProofs={reviewProofs}
                projects={projects}
                activeProjects={activeProjects}
                brands={brands}
                users={users}
                events={recentEvents}
                reviewPipelines={reviewPipelines}
              />
            </div>

            {customizeOpen && (
              <LaneDropZone
                label={`Insert in ${LANE_LABEL[lane]}`}
                onDrop={(e) => handleDropAt(e, lane, index + 1)}
              />
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1
            style={{
              fontSize: "clamp(22px, 2.5vw, 28px)",
              fontWeight: 300,
              fontFamily: "var(--font-display)",
              color: "var(--text-primary)",
              letterSpacing: "-0.5px",
              lineHeight: 1.2,
            }}
          >
            Good {getGreeting()}, {currentUser?.name?.split(" ")[0] || "there"}
          </h1>
          <p
            style={{
              fontSize: "13px",
              fontFamily: "var(--font-body)",
              color: "var(--text-muted)",
              marginTop: "var(--space-1)",
            }}
          >
            PM Overview: portfolio status, team throughput, and key alerts.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setCustomizeOpen((v) => !v)}
        >
          <LayoutGrid size={14} />
          {customizeOpen ? "Close Customize" : "Customize Homepage"}
        </button>
      </div>

      {/* Proof Search */}
      <div style={{ marginTop: "var(--space-4)", position: "relative" }}>
        <div style={{ position: "relative" }}>
          <Search
            size={14}
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
              pointerEvents: "none",
            }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search proofs by name..."
            className="w-full text-sm outline-none"
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-md)",
              padding: "8px 36px 8px 34px",
              color: "var(--text-primary)",
              fontFamily: "var(--font-sans)",
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              style={{
                position: "absolute",
                right: 10,
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--text-muted)",
                padding: 2,
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {searchQuery.trim() && (
          <div
            style={{
              marginTop: "var(--space-2)",
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-lg)",
              overflow: "hidden",
              boxShadow: "var(--shadow-md)",
            }}
          >
            <div
              style={{
                padding: "var(--space-2) var(--space-4)",
                borderBottom: "1px solid var(--border-subtle)",
                background: "var(--bg-surface)",
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontFamily: "var(--font-mono)",
                  color: "var(--text-muted)",
                }}
              >
                {totalSearchMatches} result{totalSearchMatches !== 1 ? "s" : ""}{totalSearchMatches > 10 ? " (showing 10)" : ""}
              </span>
            </div>
            {searchResults.length === 0 ? (
              <div className="py-6 text-center text-sm" style={{ color: "var(--text-muted)" }}>
                No proofs match &ldquo;{searchQuery}&rdquo;
              </div>
            ) : (
              searchResults.map((row) => (
                <Link
                  key={row.proof.id}
                  href={`/brands/${row.brandId}/projects/${row.projectId}/proofs/${row.proof.id}`}
                  className="flex items-center gap-3 px-4 py-2.5 no-underline transition-colors"
                  style={{ borderBottom: "1px solid var(--border-subtle)" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-overlay)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <FileText size={14} style={{ color: "var(--accent)", flexShrink: 0 }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                      {row.proof.name}
                    </div>
                    <div className="text-meta" style={{ color: "var(--text-meta)" }}>
                      {row.brandName} / {row.projectName}
                    </div>
                  </div>
                  <StatusBadge status={row.proof.status} />
                </Link>
              ))
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4" style={{ gap: "var(--space-4)", marginTop: "var(--space-6)" }}>
        {overviewStats.map((stat) => {
          const isActive = selectedMetric === stat.id;
          return (
            <button
              key={stat.id}
              type="button"
              className="stat-card-btn"
              onClick={() => {
                setSelectedMetric(stat.id);
                setMetricViewAll(false);
              }}
              style={{
                background: isActive ? "var(--bg-surface)" : "var(--bg-elevated)",
                border: isActive ? "1.5px solid var(--border-focus)" : "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
                padding: "var(--space-5)",
                textAlign: "left",
                cursor: "pointer",
                boxShadow: isActive ? "var(--shadow-glow)" : "var(--shadow-sm)",
                transition: `all var(--duration-normal) var(--ease-default)`,
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  fontFamily: "var(--font-sans)",
                  textTransform: "uppercase",
                  letterSpacing: "1.5px",
                  color: isActive ? stat.color : "var(--text-muted)",
                  marginBottom: "var(--space-2)",
                }}
              >
                {stat.label}
              </div>
              <div
                style={{
                  fontSize: "clamp(24px, 2.5vw, 32px)",
                  fontWeight: 300,
                  fontFamily: "var(--font-display)",
                  color: "var(--text-primary)",
                  letterSpacing: "-0.5px",
                  lineHeight: 1.1,
                  marginBottom: "var(--space-1)",
                }}
              >
                {stat.value}
              </div>
              <div
                style={{
                  fontSize: "12px",
                  fontFamily: "var(--font-mono)",
                  color: stat.color,
                }}
              >
                {stat.sub}
              </div>
            </button>
          );
        })}
      </div>

      <MetricsViewport
        selectedMetric={selectedMetric}
        viewAll={metricViewAll}
        onToggleViewAll={() => setMetricViewAll((v) => !v)}
        data={metricDetailData}
        brands={brands}
      />

      {customizeOpen && (
        <div
          className="mt-4 rounded-lg p-4"
          style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-subtle)" }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
              Dashboard Layout
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setLayout(DEFAULT_PM_LAYOUT)}
            >
              <RefreshCw size={13} />
              Reset
            </button>
          </div>

          <div className="text-meta mb-3" style={{ color: "var(--text-muted)" }}>
            Drag widgets between lanes below. `left/right` are 50% width, `full` is 100% width.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PM_WIDGET_ORDER.map((id) => {
              const enabled = enabledSet.has(id);
              const lane = getWidgetLane(layout, id) ?? "right";

              return (
                <div
                  key={id}
                  className="rounded-md px-3 py-2.5"
                  style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                        {PM_WIDGET_META[id].label}
                      </div>
                      <div className="text-meta mt-0.5" style={{ color: "var(--text-muted)" }}>
                        {PM_WIDGET_META[id].desc}
                      </div>
                    </div>
                    <label className="text-meta flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={(e) => handleToggleWidget(id, e.target.checked)}
                      />
                      Show
                    </label>
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-caption uppercase tracking-wide" style={{ color: "var(--text-meta)" }}>
                      Lane
                    </span>
                    <select
                      className="form-select"
                      value={lane}
                      disabled={!enabled}
                      onChange={(e) => handleMoveLane(id, e.target.value as Lane)}
                      style={{ maxWidth: 170 }}
                    >
                      <option value="left">Left (50%)</option>
                      <option value="right">Right (50%)</option>
                      <option value="full">Full (100%)</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {layout.lanes.full.length > 0 && (
        <div className="mt-6">
          {customizeOpen && (
            <div className="text-caption uppercase tracking-wider mb-2" style={{ color: "var(--text-meta)" }}>
              Full Width Lane
            </div>
          )}
          {renderLane("full")}
        </div>
      )}

      <PmGanttOverview />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mt-6">
        <div>
          {customizeOpen && (
            <div className="text-caption uppercase tracking-wider mb-2" style={{ color: "var(--text-meta)" }}>
              Left Lane
            </div>
          )}
          {renderLane("left")}
        </div>
        <div>
          {customizeOpen && (
            <div className="text-caption uppercase tracking-wider mb-2" style={{ color: "var(--text-meta)" }}>
              Right Lane
            </div>
          )}
          {renderLane("right")}
        </div>
      </div>
    </div>
  );
}

const METRIC_VIEW_LIMIT = 8;

const METRIC_LABELS: Record<MetricId, { title: string; icon: typeof Clock; emptyMsg: string }> = {
  openDecisions: { title: "Open Decisions", icon: Clock, emptyMsg: "No pending decisions right now." },
  activeProjects: { title: "Active Projects", icon: FolderOpen, emptyMsg: "No active projects." },
  overdueReviews: { title: "Overdue Reviews", icon: AlertTriangle, emptyMsg: "No overdue reviews — nice!" },
  proofsThisWeek: { title: "Proofs This Week", icon: Upload, emptyMsg: "No proofs uploaded this week." },
};

function MetricsViewport({
  selectedMetric,
  viewAll,
  onToggleViewAll,
  data,
  brands,
}: {
  selectedMetric: MetricId;
  viewAll: boolean;
  onToggleViewAll: () => void;
  data: {
    openDecisions: Array<{
      proofId: string; projectId: string; brandId: string;
      proofName: string; brandName: string; projectName: string;
      assigneeName: string; assigneeInitials: string; daysWaiting: number;
      dueDate?: string;
    }>;
    activeProjectsList: Array<{
      projectId: string; brandId: string;
      projectName: string; brandName: string; brandColor: string;
      proofCount: number; lastUpdated: string; status: string;
    }>;
    overdueReviews: Array<{
      proofId: string; projectId: string; brandId: string;
      proofName: string; brandName: string; projectName: string;
      requestedBy: string; daysOverdue: number;
    }>;
    proofsThisWeek: Array<{
      proofId: string; projectId: string; brandId: string;
      proofName: string; brandName: string; projectName: string;
      uploadedBy: string; date: string;
    }>;
  };
  brands: Array<{ id: string; name: string; color: string }>;
}) {
  const meta = METRIC_LABELS[selectedMetric];
  const Icon = meta.icon;

  const renderOpenDecisions = () => {
    const rows = viewAll ? data.openDecisions : data.openDecisions.slice(0, METRIC_VIEW_LIMIT);
    if (rows.length === 0) return <EmptyMetricState message={meta.emptyMsg} />;
    return (
      <div className="mv-table">
        <div className="mv-thead">
          <div className="mv-th" style={{ flex: 2 }}>Proof</div>
          <div className="mv-th" style={{ flex: 1.2 }}>Brand</div>
          <div className="mv-th" style={{ flex: 1.2 }}>Project</div>
          <div className="mv-th" style={{ flex: 1 }}>Assignee</div>
          <div className="mv-th mv-th-right" style={{ flex: 0.6 }}>Waiting</div>
        </div>
        {rows.map((row, i) => (
          <Link
            key={`${row.proofId}-${row.assigneeName}-${i}`}
            href={`/brands/${row.brandId}/projects/${row.projectId}`}
            className="mv-row"
          >
            <div className="mv-td" style={{ flex: 2 }}>
              <FileText size={13} style={{ color: "var(--warning)", flexShrink: 0 }} />
              <span className="mv-td-text">{row.proofName}</span>
            </div>
            <div className="mv-td" style={{ flex: 1.2 }}>
              <span className="mv-td-meta">{row.brandName}</span>
            </div>
            <div className="mv-td" style={{ flex: 1.2 }}>
              <span className="mv-td-meta">{row.projectName}</span>
            </div>
            <div className="mv-td" style={{ flex: 1 }}>
              <span
                className="mv-avatar"
                title={row.assigneeName}
              >
                {row.assigneeInitials}
              </span>
              <span className="mv-td-meta">{row.assigneeName}</span>
            </div>
            <div className="mv-td mv-td-right" style={{ flex: 0.6 }}>
              <span
                className="mv-badge"
                style={{
                  color: row.daysWaiting >= 3 ? "var(--error)" : "var(--warning)",
                  background: row.daysWaiting >= 3 ? "var(--error-subtle)" : "var(--warning-subtle)",
                }}
              >
                {row.daysWaiting}d
              </span>
            </div>
          </Link>
        ))}
      </div>
    );
  };

  const renderActiveProjects = () => {
    const rows = viewAll ? data.activeProjectsList : data.activeProjectsList.slice(0, METRIC_VIEW_LIMIT);
    if (rows.length === 0) return <EmptyMetricState message={meta.emptyMsg} />;
    return (
      <div className="mv-table">
        <div className="mv-thead">
          <div className="mv-th" style={{ flex: 2 }}>Project</div>
          <div className="mv-th" style={{ flex: 1.2 }}>Brand</div>
          <div className="mv-th mv-th-right" style={{ flex: 0.7 }}>Proofs</div>
          <div className="mv-th mv-th-right" style={{ flex: 1 }}>Last Updated</div>
        </div>
        {rows.map((row) => (
          <Link
            key={row.projectId}
            href={`/brands/${row.brandId}/projects/${row.projectId}`}
            className="mv-row"
          >
            <div className="mv-td" style={{ flex: 2 }}>
              <span
                className="mv-dot"
                style={{ background: row.brandColor }}
              />
              <span className="mv-td-text">{row.projectName}</span>
            </div>
            <div className="mv-td" style={{ flex: 1.2 }}>
              <span className="mv-td-meta">{row.brandName}</span>
            </div>
            <div className="mv-td mv-td-right" style={{ flex: 0.7 }}>
              <span className="mv-td-mono">{row.proofCount}</span>
            </div>
            <div className="mv-td mv-td-right" style={{ flex: 1 }}>
              <span className="mv-td-meta">{formatRelativeDate(row.lastUpdated)}</span>
            </div>
          </Link>
        ))}
      </div>
    );
  };

  const renderOverdueReviews = () => {
    const rows = viewAll ? data.overdueReviews : data.overdueReviews.slice(0, METRIC_VIEW_LIMIT);
    if (rows.length === 0) return <EmptyMetricState message={meta.emptyMsg} />;
    return (
      <div className="mv-table">
        <div className="mv-thead">
          <div className="mv-th" style={{ flex: 2 }}>Proof</div>
          <div className="mv-th" style={{ flex: 1.2 }}>Brand</div>
          <div className="mv-th" style={{ flex: 1.2 }}>Project</div>
          <div className="mv-th" style={{ flex: 1 }}>Requested By</div>
          <div className="mv-th mv-th-right" style={{ flex: 0.6 }}>Overdue</div>
        </div>
        {rows.map((row, i) => (
          <Link
            key={`${row.proofId}-${i}`}
            href={`/brands/${row.brandId}/projects/${row.projectId}`}
            className="mv-row"
          >
            <div className="mv-td" style={{ flex: 2 }}>
              <AlertTriangle size={13} style={{ color: "var(--error)", flexShrink: 0 }} />
              <span className="mv-td-text">{row.proofName}</span>
            </div>
            <div className="mv-td" style={{ flex: 1.2 }}>
              <span className="mv-td-meta">{row.brandName}</span>
            </div>
            <div className="mv-td" style={{ flex: 1.2 }}>
              <span className="mv-td-meta">{row.projectName}</span>
            </div>
            <div className="mv-td" style={{ flex: 1 }}>
              <span className="mv-td-meta">{row.requestedBy}</span>
            </div>
            <div className="mv-td mv-td-right" style={{ flex: 0.6 }}>
              <span
                className="mv-badge"
                style={{ color: "var(--error)", background: "var(--error-subtle)" }}
              >
                {row.daysOverdue}d
              </span>
            </div>
          </Link>
        ))}
      </div>
    );
  };

  const renderProofsThisWeek = () => {
    const rows = viewAll ? data.proofsThisWeek : data.proofsThisWeek.slice(0, METRIC_VIEW_LIMIT);
    if (rows.length === 0) return <EmptyMetricState message={meta.emptyMsg} />;
    return (
      <div className="mv-table">
        <div className="mv-thead">
          <div className="mv-th" style={{ flex: 2 }}>Proof</div>
          <div className="mv-th" style={{ flex: 1.2 }}>Brand</div>
          <div className="mv-th" style={{ flex: 1.2 }}>Project</div>
          <div className="mv-th" style={{ flex: 1 }}>Uploaded By</div>
          <div className="mv-th mv-th-right" style={{ flex: 0.8 }}>Date</div>
        </div>
        {rows.map((row, i) => (
          <Link
            key={`${row.proofId}-${i}`}
            href={`/brands/${row.brandId}/projects/${row.projectId}`}
            className="mv-row"
          >
            <div className="mv-td" style={{ flex: 2 }}>
              <Upload size={13} style={{ color: "var(--cyan-vivid)", flexShrink: 0 }} />
              <span className="mv-td-text">{row.proofName}</span>
            </div>
            <div className="mv-td" style={{ flex: 1.2 }}>
              <span className="mv-td-meta">{row.brandName}</span>
            </div>
            <div className="mv-td" style={{ flex: 1.2 }}>
              <span className="mv-td-meta">{row.projectName}</span>
            </div>
            <div className="mv-td" style={{ flex: 1 }}>
              <span className="mv-td-meta">{row.uploadedBy}</span>
            </div>
            <div className="mv-td mv-td-right" style={{ flex: 0.8 }}>
              <span className="mv-td-meta">{formatRelativeDate(row.date)}</span>
            </div>
          </Link>
        ))}
      </div>
    );
  };

  const renderMap: Record<MetricId, () => React.ReactNode> = {
    openDecisions: renderOpenDecisions,
    activeProjects: renderActiveProjects,
    overdueReviews: renderOverdueReviews,
    proofsThisWeek: renderProofsThisWeek,
  };

  const totalMap: Record<MetricId, number> = {
    openDecisions: data.openDecisions.length,
    activeProjects: data.activeProjectsList.length,
    overdueReviews: data.overdueReviews.length,
    proofsThisWeek: data.proofsThisWeek.length,
  };

  const total = totalMap[selectedMetric];
  const hasMore = total > METRIC_VIEW_LIMIT;

  return (
    <div
      style={{
        marginTop: "var(--space-4)",
        background: "var(--bg-elevated)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "var(--space-3) var(--space-5)",
          borderBottom: "1px solid var(--border-subtle)",
          background: "var(--bg-surface)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
          <Icon size={14} style={{ color: "var(--text-muted)" }} />
          <span
            style={{
              fontSize: "11px",
              fontWeight: 600,
              fontFamily: "var(--font-sans)",
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              color: "var(--text-muted)",
            }}
          >
            {meta.title}
          </span>
          <span
            style={{
              fontSize: "11px",
              fontFamily: "var(--font-mono)",
              fontWeight: 500,
              color: "var(--text-tertiary)",
            }}
          >
            {total}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
          {hasMore && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onToggleViewAll}
              style={{ gap: "var(--space-1)", fontFamily: "var(--font-sans)", fontSize: "12px" }}
            >
              {viewAll ? (
                <>
                  Show Less <ChevronUp size={12} />
                </>
              ) : (
                <>
                  View All <ChevronDown size={12} />
                </>
              )}
            </button>
          )}
          <Link
            href="#"
            className="text-xs flex items-center gap-1 no-underline"
            style={{ color: "var(--accent)", fontFamily: "var(--font-sans)", fontSize: "12px", whiteSpace: "nowrap" }}
          >
            View All <ChevronRight size={12} />
          </Link>
        </div>
      </div>
      <div style={{ padding: "var(--space-1)" }}>
        {renderMap[selectedMetric]()}
      </div>
    </div>
  );
}

function EmptyMetricState({ message }: { message: string }) {
  return (
    <div
      className="flex items-center justify-center py-8"
      style={{ color: "var(--text-muted)" }}
    >
      <CheckCircle2 size={16} style={{ marginRight: 8, color: "var(--success)" }} />
      <span className="text-sm">{message}</span>
    </div>
  );
}

function formatRelativeDate(dateStr: string) {
  const now = Date.now();
  const then = +new Date(dateStr);
  const diffDays = Math.round((now - then) / 86_400_000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function LaneDropZone({
  label,
  onDrop,
}: {
  label: string;
  onDrop: (e: React.DragEvent) => void;
}) {
  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      className="rounded-md mb-2"
      style={{
        border: "1px dashed var(--border-default)",
        color: "var(--text-meta)",
        fontSize: 11,
        padding: "6px 10px",
        background: "var(--bg-surface)",
      }}
    >
      {label}
    </div>
  );
}

function PmGanttOverview() {
  const brands = useAppStore((s) => s.brands);
  const projects = useAppStore((s) => s.projects);
  const proofs = useAppStore((s) => s.proofs);

  const DAYS = 14;
  const [ganttWindowStart, setGanttWindowStart] = useState(0);
  const [selectedBrandId, setSelectedBrandId] = useState("all");
  const [selectedProjectId, setSelectedProjectId] = useState("all");

  const projectPool = useMemo(
    () => projects.filter((project) => project.status !== "archived"),
    [projects]
  );

  const brandOptions = useMemo(
    () => brands.filter((brand) => projectPool.some((project) => project.brandId === brand.id)),
    [brands, projectPool]
  );

  const projectOptions = useMemo(
    () =>
      projectPool.filter((project) =>
        selectedBrandId === "all" ? true : project.brandId === selectedBrandId
      ),
    [projectPool, selectedBrandId]
  );

  const effectiveSelectedProjectId =
    selectedProjectId === "all" || projectOptions.some((project) => project.id === selectedProjectId)
      ? selectedProjectId
      : "all";

  const brandColorVars = useMemo(() => {
    const map: Record<string, { colorVar: string; textVar: string }> = {};
    brandOptions.forEach((brand, idx) => {
      map[brand.id] = GANTT_COLOR_PALETTE[idx % GANTT_COLOR_PALETTE.length];
    });
    return map;
  }, [brandOptions]);

  const overviewItems = useMemo(() => {
    return projectOptions.map((project, idx) => {
      const projectProofs = proofs.filter((proof) => proof.projectId === project.id);
      const createdOffset = dayDiffFromBase(project.createdAt, GANTT_BASE_DATE);
      const updatedOffset = dayDiffFromBase(project.updatedAt, GANTT_BASE_DATE);
      const baseDuration = Math.max(3, updatedOffset - createdOffset + 5);
      const proofInfluence = Math.min(8, projectProofs.length * 2);
      const duration = Math.max(3, Math.min(21, baseDuration + proofInfluence));
      const approvedCount = projectProofs.filter((proof) => proof.status === "approved").length;
      const completionRatio =
        projectProofs.length > 0 ? approvedCount / projectProofs.length : 0;
      const milestone =
        projectProofs.length > 0
          ? Math.max(1, Math.min(duration - 1, Math.round(duration * completionRatio)))
          : undefined;
      const colorVars =
        brandColorVars[project.brandId] ?? GANTT_COLOR_PALETTE[idx % GANTT_COLOR_PALETTE.length];

      return {
        projectId: project.id,
        name: project.name,
        startOffset: createdOffset,
        duration,
        colorVar: colorVars.colorVar,
        textVar: colorVars.textVar,
        milestone,
      };
    });
  }, [brandColorVars, projectOptions, proofs]);

  const selectedBrand = brandOptions.find((brand) => brand.id === selectedBrandId);
  const selectedProject = projectOptions.find((project) => project.id === effectiveSelectedProjectId);
  const selectedOverviewItem = overviewItems.find(
    (item) => item.projectId === effectiveSelectedProjectId
  );

  const selectedMeta = useMemo(() => {
    if (!selectedProject || !selectedOverviewItem) return null;
    return {
      colorVar: selectedOverviewItem.colorVar,
      textVar: selectedOverviewItem.textVar,
      phases: buildProjectPhases(selectedProject, selectedOverviewItem.startOffset, selectedOverviewItem.duration),
    };
  }, [selectedOverviewItem, selectedProject]);

  const isSpotlight = Boolean(selectedMeta);
  const items: Array<GanttOverviewItem | GanttPhaseItem> = selectedMeta
    ? selectedMeta.phases
    : overviewItems;
  const hasItems = items.length > 0;

  const todayOffset = Math.round(
    (GANTT_TODAY_DATE.getTime() - GANTT_BASE_DATE.getTime()) / (1000 * 60 * 60 * 24)
  );

  const rangeStart = addDays(GANTT_BASE_DATE, ganttWindowStart);
  const rangeEnd = addDays(GANTT_BASE_DATE, ganttWindowStart + DAYS - 1);
  const rangeLabel = `${formatShortDate(rangeStart)} – ${formatShortDate(rangeEnd)}`;

  return (
    <div className="mt-5">
      <div className="pd-gantt-wrap">
        <div className="pd-gantt-header">
          <div className="pd-gantt-header-left">
            <span className="pd-gantt-title">
              {isSpotlight
                ? selectedProject?.name
                : selectedBrand
                  ? `${selectedBrand.name} Projects`
                  : "Project Timeline"}
            </span>
            <button
              type="button"
              className={`pd-gantt-spotlight-back ${isSpotlight ? "visible" : ""}`}
              onClick={() => {
                setSelectedProjectId("all");
                setGanttWindowStart(0);
              }}
            >
              &#8592; All Projects
            </button>
          </div>

          <div className="pd-gantt-header-right">
            <select
              className="pd-project-select"
              value={selectedBrandId}
              onChange={(e) => {
                setSelectedBrandId(e.target.value);
                setSelectedProjectId("all");
                setGanttWindowStart(0);
              }}
            >
              <option value="all">All Brands ({brandOptions.length})</option>
              {brandOptions.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>

            <select
              className="pd-project-select"
              value={effectiveSelectedProjectId}
              onChange={(e) => {
                setSelectedProjectId(e.target.value);
                setGanttWindowStart(0);
              }}
            >
              <option value="all">All Projects ({projectOptions.length})</option>
              {projectOptions.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            <div className="pd-date-nav">
              <button
                type="button"
                className="pd-date-nav-btn"
                onClick={() => setGanttWindowStart((v) => v - 7)}
                aria-label="Previous week"
              >
                &#8592;
              </button>
              <span className="pd-date-nav-label">{rangeLabel}</span>
              <button
                type="button"
                className="pd-date-nav-btn"
                onClick={() => setGanttWindowStart((v) => v + 7)}
                aria-label="Next week"
              >
                &#8594;
              </button>
            </div>
          </div>
        </div>

        {hasItems ? (
          <div className="pd-gantt-body">
            <div className="pd-gantt-labels">
              <div className="pd-gantt-label-header">{isSpotlight ? "Phase" : "Project"}</div>
              {items.map((item, idx) => {
                const rowColor = getRowTintColor(item, idx, isSpotlight, selectedMeta);
                const dotColor = !isSpotlight && "textVar" in item
                  ? `var(${(item as GanttOverviewItem).textVar})`
                  : undefined;
                return (
                  <div
                    key={`label-${item.name}`}
                    className="pd-gantt-label-row"
                    style={rowColor ? { background: rowColor } : undefined}
                  >
                    {dotColor && (
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: dotColor,
                          flexShrink: 0,
                          marginRight: 8,
                        }}
                      />
                    )}
                    {item.name}
                  </div>
                );
              })}
            </div>

            <div className="pd-gantt-chart">
              <div className="pd-gantt-date-row">
                {Array.from({ length: DAYS }).map((_, i) => {
                  const d = addDays(GANTT_BASE_DATE, ganttWindowStart + i);
                  const isToday = ganttWindowStart + i === todayOffset;
                  const isWeekend = d.getDay() === 0 || d.getDay() === 6;

                  return (
                    <div
                      key={`day-${i}`}
                      className={`pd-gantt-day-col ${isToday ? "is-today" : ""} ${
                        isWeekend ? "is-weekend" : ""
                      }`}
                    >
                      {isToday ? "Today" : getDayLabel(d)}
                    </div>
                  );
                })}
              </div>

              <div className="pd-gantt-rows">
                {items.map((item, idx) => {
                  const barStart = item.startOffset - ganttWindowStart;
                  const barEnd = barStart + item.duration;
                  const clampedStart = Math.max(0, barStart);
                  const clampedEnd = Math.min(DAYS, barEnd);
                  const hasBar = clampedEnd > clampedStart;

                  let barStyle: React.CSSProperties = {};
                  if (hasBar) {
                    if (isSpotlight && selectedMeta) {
                      const alpha = 0.35 + (idx / Math.max(items.length - 1, 1)) * 0.55;
                      barStyle = {
                        background: hexToRgba(resolveCssVar(selectedMeta.colorVar), alpha),
                        color: resolveCssVar(selectedMeta.textVar),
                        border: `1px solid ${hexToRgba(resolveCssVar(selectedMeta.textVar), 0.4)}`,
                      };
                    } else {
                      const overview = item as GanttOverviewItem;
                      const itemColor = resolveCssVar(overview.colorVar);
                      const itemText = resolveCssVar(overview.textVar);
                      barStyle = {
                        background: itemColor,
                        color: itemText,
                        border: `1px solid ${itemText}33`,
                      };
                    }
                  }

                  const rowColor = getRowTintColor(item, idx, isSpotlight, selectedMeta);

                  return (
                    <div
                      key={`row-${item.name}`}
                      className="pd-gantt-row"
                      style={rowColor ? { background: rowColor } : undefined}
                    >
                      {hasBar && (
                        <div
                          className="pd-gantt-bar"
                          title={item.name}
                          style={{
                            left: `${(clampedStart / DAYS) * 100}%`,
                            width: `${((clampedEnd - clampedStart) / DAYS) * 100}%`,
                            ...barStyle,
                          }}
                        >
                          {barStart >= 0 ? item.name : ""}
                        </div>
                      )}
                    </div>
                  );
                })}

              </div>

              {todayOffset - ganttWindowStart >= 0 && todayOffset - ganttWindowStart < DAYS && (
                <div
                  className="pd-today-line"
                  style={{
                    top: 0,
                    left: `${((todayOffset - ganttWindowStart + 0.5) / DAYS) * 100}%`,
                  }}
                />
              )}
            </div>
          </div>
        ) : (
          <div className="pd-gantt-empty">
            No projects match the current filters.
          </div>
        )}
      </div>
    </div>
  );
}

function PmWidget({
  id,
  lane,
  customizeOpen,
  proofs,
  reviewProofs,
  projects,
  activeProjects,
  brands,
  users,
  events,
  reviewPipelines,
}: {
  id: PmWidgetId;
  lane: Lane;
  customizeOpen: boolean;
  proofs: Proof[];
  reviewProofs: Proof[];
  projects: ReturnType<typeof useAppStore.getState>["projects"];
  activeProjects: ReturnType<typeof useAppStore.getState>["projects"];
  brands: ReturnType<typeof useAppStore.getState>["brands"];
  users: ReturnType<typeof useAppStore.getState>["users"];
  events: ActivityEvent[];
  reviewPipelines: ReviewPipeline[];
}) {
  switch (id) {
    case "reviewQueue":
      return (
        <ReviewQueueWidget
          lane={lane}
          customizeOpen={customizeOpen}
          reviewProofs={reviewProofs}
          projects={projects}
          brands={brands}
        />
      );
    case "proofFolders":
      return (
        <ProofFoldersWidget
          lane={lane}
          customizeOpen={customizeOpen}
          proofs={proofs}
          projects={projects}
          brands={brands}
          users={users}
        />
      );
    case "pipelineTracker":
      return <PipelineTrackerWidget lane={lane} customizeOpen={customizeOpen} />;
    case "feed":
      return <MyFeedWidget lane={lane} customizeOpen={customizeOpen} events={events} users={users} projects={projects} brands={brands} />;
    default:
      return null;
  }
}

function ReviewQueueWidget({
  lane,
  customizeOpen,
  reviewProofs,
  projects,
  brands,
}: {
  lane: Lane;
  customizeOpen: boolean;
  reviewProofs: Proof[];
  projects: ReturnType<typeof useAppStore.getState>["projects"];
  brands: ReturnType<typeof useAppStore.getState>["brands"];
}) {
  return (
    <DashboardCard
      lane={lane}
      customizeOpen={customizeOpen}
      icon={<FileText size={16} style={{ color: "var(--accent)" }} />}
      title="My Review Queue"
      right={
        <Link href="/queue" className="text-xs flex items-center gap-1 no-underline" style={{ color: "var(--accent)" }}>
          View all <ChevronRight size={12} />
        </Link>
      }
    >
      {reviewProofs.length === 0 ? (
        <div className="px-5 py-10 text-center text-sm" style={{ color: "var(--text-muted)" }}>
          No proofs awaiting review. Nice work.
        </div>
      ) : (
        <div className="flex flex-col">
          {reviewProofs.slice(0, 8).map((proof) => {
            const project = projects.find((p) => p.id === proof.projectId);
            const brand = brands.find((b) => b.id === project?.brandId);
            const href = project
              ? `/brands/${project.brandId}/projects/${project.id}/proofs/${proof.id}`
              : "/queue";
            const pendingCount = proof.assignees.filter((a) => a.decision === "pending").length;

            return (
              <Link
                key={proof.id}
                href={href}
                className="flex items-center gap-3 px-5 py-3 no-underline transition-colors"
                style={{ borderBottom: "1px solid var(--border-subtle)" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-overlay)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <div
                  className="w-8 h-8 rounded flex items-center justify-center text-caption font-bold"
                  style={{
                    background:
                      proof.status === "changes-requested"
                        ? "var(--error-subtle)"
                        : "var(--warning-subtle)",
                    color: proof.status === "changes-requested" ? "var(--error)" : "var(--warning)",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  {proof.versions[proof.versions.length - 1]?.fileType === "video" ? "VID" : "PDF"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate" style={{ color: "var(--text-secondary)" }}>
                    {proof.name}
                  </div>
                  <div className="text-meta" style={{ color: "var(--text-meta)" }}>
                    {brand?.name || "Unknown"} / {project?.name || "Unassigned"}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={proof.status} />
                  <span className="text-meta" style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}>
                    {pendingCount} pending
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </DashboardCard>
  );
}

// -- Proof Folders Widget Helpers -----------------------------------------------

const pfwFileTypeConfig: Record<ProofFileType, { label: string; color: string; bg: string }> = {
  pdf: { label: "PDF", color: "var(--error)", bg: "var(--error-subtle)" },
  pptx: { label: "PPTX", color: "var(--warning)", bg: "var(--warning-subtle)" },
  video: { label: "VID", color: "var(--cyan-vivid, #22d3ee)", bg: "color-mix(in srgb, var(--cyan-vivid, #22d3ee) 12%, transparent)" },
  jpg: { label: "JPG", color: "var(--success)", bg: "var(--success-subtle)" },
  png: { label: "PNG", color: "var(--success)", bg: "var(--success-subtle)" },
};

function PfwFileTypeIcon({ type }: { type: ProofFileType }) {
  const cfg = pfwFileTypeConfig[type] || pfwFileTypeConfig.pdf;
  return (
    <div
      className="w-7 h-7 rounded flex items-center justify-center text-caption font-bold flex-shrink-0"
      style={{ background: cfg.bg, color: cfg.color, fontFamily: "var(--font-mono)", fontSize: "9px" }}
    >
      {cfg.label}
    </div>
  );
}

const pfwStatusConfig: Record<string, { bg: string; color: string; label: string }> = {
  "in-review": { bg: "var(--warning-subtle)", color: "var(--warning-text)", label: "In Review" },
  "changes-requested": { bg: "var(--error-subtle)", color: "var(--error-text)", label: "Changes Req." },
  approved: { bg: "var(--success-subtle)", color: "var(--success-text)", label: "Approved" },
  draft: { bg: "var(--bg-overlay)", color: "var(--text-muted)", label: "Draft" },
};

function PfwStatusBadge({ status }: { status: string }) {
  const c = pfwStatusConfig[status] || pfwStatusConfig.draft;
  return (
    <span
      className="text-caption font-medium px-1.5 py-0.5 rounded-sm flex items-center gap-1 whitespace-nowrap"
      style={{ background: c.bg, color: c.color, fontSize: "9px" }}
    >
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: c.color }} />
      {c.label}
    </span>
  );
}

// -- Folder Tree Node (Dashboard) -----------------------------------------------

function PfwFolderTreeNode({
  folder,
  allFolders,
  depth,
  selectedFolderId,
  expandedIds,
  onSelect,
  onToggleExpand,
}: {
  folder: ReturnType<typeof useAppStore.getState>["folders"][number];
  allFolders: ReturnType<typeof useAppStore.getState>["folders"];
  depth: number;
  selectedFolderId: string | null;
  expandedIds: Set<string>;
  onSelect: (id: string | null) => void;
  onToggleExpand: (id: string) => void;
}) {
  const children = allFolders
    .filter((f) => f.parentId === folder.id)
    .sort((a, b) => a.order - b.order);
  const hasChildren = children.length > 0;
  const isExpanded = expandedIds.has(folder.id);
  const isSelected = selectedFolderId === folder.id;

  return (
    <div className="relative">
      {/* Connector lines */}
      {depth > 0 && (
        <>
          {/* Vertical line from parent */}
          <div
            style={{
              position: "absolute",
              left: `${4 + (depth - 1) * 16}px`,
              top: 0,
              bottom: hasChildren && isExpanded ? 0 : "50%",
              width: "1px",
              background: "var(--border-subtle)",
            }}
          />
          {/* Horizontal connector to this node */}
          <div
            style={{
              position: "absolute",
              left: `${4 + (depth - 1) * 16}px`,
              top: "50%",
              width: "10px",
              height: "1px",
              background: "var(--border-subtle)",
            }}
          />
        </>
      )}
      <button
        onClick={() => {
          onSelect(folder.id);
          if (hasChildren && !isExpanded) onToggleExpand(folder.id);
        }}
        className="w-full flex items-center gap-1.5 py-1 px-1.5 rounded-md text-left text-xs transition-colors relative"
        style={{
          paddingLeft: `${6 + depth * 16}px`,
          background: isSelected ? "var(--accent-subtle)" : "transparent",
          color: isSelected ? "var(--text-primary)" : "var(--text-secondary)",
          border: "none",
          cursor: "pointer",
        }}
        onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "var(--bg-overlay)"; }}
        onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}
      >
        {hasChildren ? (
          <span
            className="flex items-center justify-center w-3 h-3 flex-shrink-0"
            onClick={(e) => { e.stopPropagation(); onToggleExpand(folder.id); }}
            style={{ color: "var(--text-disabled)", cursor: "pointer" }}
          >
            {isExpanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
          </span>
        ) : (
          <span className="w-3 flex-shrink-0" />
        )}
        {isExpanded && hasChildren ? (
          <FolderOpen size={12} style={{ color: isSelected ? "var(--accent)" : "var(--text-muted)", flexShrink: 0 }} />
        ) : (
          <FolderClosed size={12} style={{ color: isSelected ? "var(--accent)" : "var(--text-muted)", flexShrink: 0 }} />
        )}
        <span className="truncate">{folder.name}</span>
      </button>

      {isExpanded && children.map((child) => (
        <PfwFolderTreeNode
          key={child.id}
          folder={child}
          allFolders={allFolders}
          depth={depth + 1}
          selectedFolderId={selectedFolderId}
          expandedIds={expandedIds}
          onSelect={onSelect}
          onToggleExpand={onToggleExpand}
        />
      ))}
    </div>
  );
}

// -- Quick Info Panel (Dashboard) -----------------------------------------------

function PfwQuickInfoPanel({
  proof,
  users,
  brands,
  projects,
  onClose,
}: {
  proof: Proof;
  users: ReturnType<typeof useAppStore.getState>["users"];
  brands: ReturnType<typeof useAppStore.getState>["brands"];
  projects: ReturnType<typeof useAppStore.getState>["projects"];
  onClose: () => void;
}) {
  const renameProof = useAppStore((s) => s.renameProof);
  const deleteProof = useAppStore((s) => s.deleteProof);
  const duplicateProof = useAppStore((s) => s.duplicateProof);
  const currentRole = useAppStore((s) => s.currentRole);

  const currentVersion = proof.versions.find((v) => v.id === proof.currentVersionId) ||
    proof.versions[proof.versions.length - 1];
  const project = projects.find((p) => p.id === proof.projectId);
  const brand = project ? brands.find((b) => b.id === project.brandId) : undefined;

  const handleRename = () => {
    const newName = prompt("Enter new name:", proof.name);
    if (newName && newName.trim() && newName !== proof.name) renameProof(proof.id, newName.trim());
  };
  const handleDelete = () => {
    if (confirm(`Delete "${proof.name}"? This cannot be undone.`)) { deleteProof(proof.id); onClose(); }
  };
  const handleDuplicate = () => duplicateProof(proof.id, false);

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2.5 flex items-center justify-between" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        <span className="text-caption uppercase tracking-wider" style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: "9px" }}>
          Quick Info
        </span>
        <button
          onClick={onClose}
          className="text-caption px-1.5 py-0.5 rounded"
          style={{ color: "var(--text-meta)", background: "transparent", border: "none", cursor: "pointer", fontSize: "9px" }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-meta)")}
        >
          Close
        </button>
      </div>

      <ScrollArea className="flex-1">
        <div className="px-3 py-3 flex flex-col gap-3">
          {/* File type + name */}
          <div className="flex items-start gap-2">
            <PfwFileTypeIcon type={currentVersion?.fileType || "pdf"} />
            <div className="min-w-0">
              <div className="text-xs font-medium leading-tight" style={{ color: "var(--text-primary)" }}>
                {proof.name}
              </div>
              <div className="mt-0.5" style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)", fontSize: "9px" }}>
                {currentVersion?.fileName}
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center justify-between">
            <span style={{ color: "var(--text-muted)", fontSize: "10px" }}>Status</span>
            <PfwStatusBadge status={proof.status} />
          </div>

          {/* Version */}
          <div className="flex items-center justify-between">
            <span style={{ color: "var(--text-muted)", fontSize: "10px" }}>Version</span>
            <span style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)", fontSize: "10px" }}>
              v{currentVersion?.versionNumber || 1} of {proof.versions.length}
            </span>
          </div>

          {/* Size */}
          <div className="flex items-center justify-between">
            <span style={{ color: "var(--text-muted)", fontSize: "10px" }}>Size</span>
            <span style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)", fontSize: "10px" }}>
              {currentVersion?.fileSize || "--"}
            </span>
          </div>

          {/* Updated */}
          <div className="flex items-center justify-between">
            <span style={{ color: "var(--text-muted)", fontSize: "10px" }}>Updated</span>
            <span style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)", fontSize: "10px" }}>
              {formatTimeAgo(proof.updatedAt)}
            </span>
          </div>

          {/* Assignees */}
          <div>
            <span className="block mb-1.5" style={{ color: "var(--text-muted)", fontSize: "10px" }}>
              Assignees ({proof.assignees.length})
            </span>
            <div className="flex flex-col gap-1">
              {proof.assignees.map((a) => {
                const user = users.find((u) => u.id === a.userId);
                const decisionColor =
                  a.decision === "approved" ? "var(--success)"
                  : a.decision === "changes-requested" ? "var(--error)"
                  : "var(--text-meta)";
                return (
                  <div key={a.userId} className="flex items-center gap-1.5 px-1.5 py-1 rounded" style={{ background: "var(--bg-surface)" }}>
                    <div
                      className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: "var(--accent-subtle)", color: "var(--accent)", fontSize: "7px", fontWeight: 600 }}
                    >
                      {user?.initials || "?"}
                    </div>
                    <span className="flex-1 min-w-0 truncate" style={{ color: "var(--text-secondary)", fontSize: "10px" }}>
                      {user?.name || "Unknown"}
                    </span>
                    <div className="flex items-center gap-0.5">
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: decisionColor }} />
                      <span className="capitalize" style={{ color: decisionColor, fontFamily: "var(--font-mono)", fontSize: "8px" }}>
                        {a.role}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-col gap-1" style={{ borderTop: "1px solid var(--border-subtle)" }}>
            <Link
              href={`/brands/${brand?.id || ""}/projects/${project?.id || ""}/proofs/${proof.id}`}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors no-underline"
              style={{ background: "var(--accent)", color: "var(--bg-surface)" }}
            >
              <ExternalLink size={10} />
              Open Proof
            </Link>
            {currentRole === "pm" && (
              <>
                <button
                  onClick={handleRename}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs transition-colors w-full text-left"
                  style={{ background: "transparent", color: "var(--text-secondary)", border: "none", cursor: "pointer" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-overlay)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <Pencil size={10} /> Rename
                </button>
                <button
                  onClick={handleDuplicate}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs transition-colors w-full text-left"
                  style={{ background: "transparent", color: "var(--text-secondary)", border: "none", cursor: "pointer" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-overlay)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <Copy size={10} /> Duplicate
                </button>
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs transition-colors w-full text-left"
                  style={{ background: "transparent", color: "var(--error)", border: "none", cursor: "pointer" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--error-subtle)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <Trash2 size={10} /> Delete
                </button>
              </>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

// -- Proof Folders Widget (Three-Panel File Library) ----------------------------

function ProofFoldersWidget({
  lane,
  customizeOpen,
  proofs,
  projects,
  brands,
  users,
}: {
  lane: Lane;
  customizeOpen: boolean;
  proofs: Proof[];
  projects: ReturnType<typeof useAppStore.getState>["projects"];
  brands: ReturnType<typeof useAppStore.getState>["brands"];
  users: ReturnType<typeof useAppStore.getState>["users"];
}) {
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedProofId, setSelectedProofId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"name" | "updated">("updated");

  const activeProjects = projects.filter((p) => p.status !== "archived");

  // Projects filtered by selected brand
  const filteredProjects = useMemo(() => {
    if (selectedBrandId === null) return activeProjects;
    return activeProjects.filter((p) => p.brandId === selectedBrandId);
  }, [activeProjects, selectedBrandId]);

  // Proofs filtered by selected brand + project
  const filteredProofs = useMemo(() => {
    let filtered = proofs;
    if (selectedBrandId !== null) {
      const projectIdsForBrand = activeProjects.filter((p) => p.brandId === selectedBrandId).map((p) => p.id);
      filtered = filtered.filter((p) => projectIdsForBrand.includes(p.projectId));
    }
    if (selectedProjectId !== null) {
      filtered = filtered.filter((p) => p.projectId === selectedProjectId);
    }
    return [...filtered].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [proofs, activeProjects, selectedBrandId, selectedProjectId, sortBy]);

  const detailProof = proofs.find((p) => p.id === selectedProofId);

  // Count helpers
  const proofCountForBrand = (brandId: string) => {
    const pIds = activeProjects.filter((p) => p.brandId === brandId).map((p) => p.id);
    return proofs.filter((p) => pIds.includes(p.projectId)).length;
  };
  const proofCountForProject = (projectId: string) => proofs.filter((p) => p.projectId === projectId).length;

  const panelItemStyle = (isActive: boolean) => ({
    background: isActive ? "var(--accent-subtle)" : "transparent",
    color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
    border: "none",
    cursor: "pointer" as const,
  });

  return (
    <DashboardCard
      lane={lane}
      customizeOpen={customizeOpen}
      icon={<FolderOpen size={16} style={{ color: "var(--success)" }} />}
      title="Proof Folders"
    >
      {/* Four-panel layout */}
      <div className="flex min-h-0" style={{ flex: 1, overflow: "hidden" }}>

        {/* Panel 1: Brands */}
        <div
          className="flex-shrink-0 flex flex-col"
          style={{ width: 140, background: "var(--bg-base)", borderRight: "1px solid var(--border-subtle)" }}
        >
          <div
            className="px-2 py-1.5 flex-shrink-0"
            style={{ borderBottom: "1px solid var(--border-subtle)" }}
          >
            <span
              style={{
                fontSize: "9px",
                fontWeight: 600,
                fontFamily: "var(--font-mono)",
                textTransform: "uppercase",
                letterSpacing: "1px",
                color: "var(--text-meta)",
              }}
            >
              Brands
            </span>
          </div>
          <ScrollArea className="flex-1">
            <div className="py-1 px-1">
              <button
                onClick={() => { setSelectedBrandId(null); setSelectedProjectId(null); setSelectedProofId(null); }}
                className="w-full flex items-center gap-1.5 py-1.5 px-2 rounded-md text-left text-xs transition-colors"
                style={panelItemStyle(selectedBrandId === null)}
                onMouseEnter={(e) => { if (selectedBrandId !== null) e.currentTarget.style.background = "var(--bg-overlay)"; }}
                onMouseLeave={(e) => { if (selectedBrandId !== null) e.currentTarget.style.background = "transparent"; }}
              >
                <Layers size={11} style={{ color: selectedBrandId === null ? "var(--accent)" : "var(--text-muted)", flexShrink: 0 }} />
                <span className="truncate">All Brands</span>
                <span className="ml-auto flex-shrink-0" style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)", fontSize: "9px" }}>
                  {proofs.length}
                </span>
              </button>
              {brands.map((brand) => (
                <button
                  key={brand.id}
                  onClick={() => { setSelectedBrandId(brand.id); setSelectedProjectId(null); setSelectedProofId(null); }}
                  className="w-full flex items-center gap-1.5 py-1.5 px-2 rounded-md text-left text-xs transition-colors"
                  style={panelItemStyle(selectedBrandId === brand.id)}
                  onMouseEnter={(e) => { if (selectedBrandId !== brand.id) e.currentTarget.style.background = "var(--bg-overlay)"; }}
                  onMouseLeave={(e) => { if (selectedBrandId !== brand.id) e.currentTarget.style.background = "transparent"; }}
                >
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: brand.color || "var(--text-muted)" }}
                  />
                  <span className="truncate">{brand.name}</span>
                  <span className="ml-auto flex-shrink-0" style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)", fontSize: "9px" }}>
                    {proofCountForBrand(brand.id)}
                  </span>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Panel 2: Projects */}
        <div
          className="flex-shrink-0 flex flex-col"
          style={{ width: 180, background: "var(--bg-base)", borderRight: "1px solid var(--border-subtle)" }}
        >
          <div
            className="px-2 py-1.5 flex-shrink-0"
            style={{ borderBottom: "1px solid var(--border-subtle)" }}
          >
            <span
              style={{
                fontSize: "9px",
                fontWeight: 600,
                fontFamily: "var(--font-mono)",
                textTransform: "uppercase",
                letterSpacing: "1px",
                color: "var(--text-meta)",
              }}
            >
              Projects
            </span>
          </div>
          <ScrollArea className="flex-1">
            <div className="py-1 px-1">
              <button
                onClick={() => { setSelectedProjectId(null); setSelectedProofId(null); }}
                className="w-full flex items-center gap-1.5 py-1.5 px-2 rounded-md text-left text-xs transition-colors"
                style={panelItemStyle(selectedProjectId === null)}
                onMouseEnter={(e) => { if (selectedProjectId !== null) e.currentTarget.style.background = "var(--bg-overlay)"; }}
                onMouseLeave={(e) => { if (selectedProjectId !== null) e.currentTarget.style.background = "transparent"; }}
              >
                <FolderOpen size={11} style={{ color: selectedProjectId === null ? "var(--accent)" : "var(--text-muted)", flexShrink: 0 }} />
                <span className="truncate">All Projects</span>
                <span className="ml-auto flex-shrink-0" style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)", fontSize: "9px" }}>
                  {filteredProjects.length}
                </span>
              </button>
              {filteredProjects.map((project) => {
                const brand = brands.find((b) => b.id === project.brandId);
                return (
                  <button
                    key={project.id}
                    onClick={() => { setSelectedProjectId(project.id); setSelectedProofId(null); }}
                    className="w-full flex items-center gap-1.5 py-1.5 px-2 rounded-md text-left text-xs transition-colors"
                    style={panelItemStyle(selectedProjectId === project.id)}
                    onMouseEnter={(e) => { if (selectedProjectId !== project.id) e.currentTarget.style.background = "var(--bg-overlay)"; }}
                    onMouseLeave={(e) => { if (selectedProjectId !== project.id) e.currentTarget.style.background = "transparent"; }}
                  >
                    <FolderOpen size={11} style={{ color: selectedProjectId === project.id ? "var(--accent)" : "var(--text-muted)", flexShrink: 0 }} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate">{project.name}</div>
                      {selectedBrandId === null && brand && (
                        <div className="truncate" style={{ color: "var(--text-meta)", fontSize: "9px" }}>
                          {brand.name}
                        </div>
                      )}
                    </div>
                    <span className="ml-auto flex-shrink-0" style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)", fontSize: "9px" }}>
                      {proofCountForProject(project.id)}
                    </span>
                  </button>
                );
              })}
              {filteredProjects.length === 0 && (
                <div className="px-2 py-4 text-center" style={{ color: "var(--text-muted)", fontSize: "11px" }}>
                  No projects
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Panel 3: Files */}
        <div className="flex-1 flex flex-col min-w-0" style={{ background: "var(--bg-base)" }}>
          {/* Toolbar */}
          <div
            className="px-3 py-1.5 flex items-center justify-between flex-shrink-0"
            style={{ borderBottom: "1px solid var(--border-subtle)" }}
          >
            <div className="flex items-center gap-1.5">
              <span
                style={{
                  fontSize: "9px",
                  fontWeight: 600,
                  fontFamily: "var(--font-mono)",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  color: "var(--text-meta)",
                }}
              >
                Files
              </span>
              <span
                className="text-caption px-1 py-0.5 rounded-full"
                style={{ background: "var(--bg-overlay)", color: "var(--text-meta)", fontFamily: "var(--font-mono)", fontSize: "9px" }}
              >
                {filteredProofs.length}
              </span>
            </div>
            <button
              onClick={() => setSortBy((prev) => (prev === "name" ? "updated" : "name"))}
              className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-caption transition-colors"
              style={{ background: "transparent", color: "var(--text-muted)", border: "1px solid var(--border-subtle)", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: "9px" }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--border-default)")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border-subtle)")}
            >
              <ArrowUpDown size={8} />
              {sortBy === "name" ? "Name" : "Updated"}
            </button>
          </div>

          {/* Column Headers */}
          <div
            className="grid px-3 py-1 text-caption uppercase tracking-wider flex-shrink-0"
            style={{
              gridTemplateColumns: "1fr 80px 40px 60px 60px",
              color: "var(--text-meta)",
              fontFamily: "var(--font-mono)",
              borderBottom: "1px solid var(--border-subtle)",
              background: "var(--bg-surface)",
              fontSize: "8px",
            }}
          >
            <span>Name</span>
            <span>Status</span>
            <span className="text-center">Ver</span>
            <span>Asgn</span>
            <span className="text-right">Upd</span>
          </div>

          {/* Proof Rows */}
          <ScrollArea className="flex-1">
            {filteredProofs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 px-4">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
                  style={{ background: "var(--accent-subtle)", border: "1px solid var(--border-subtle)" }}
                >
                  <Inbox size={18} style={{ color: "var(--accent)" }} />
                </div>
                <div className="text-xs font-medium mb-0.5" style={{ color: "var(--text-primary)" }}>
                  No proofs yet
                </div>
                <div className="text-caption text-center" style={{ color: "var(--text-muted)", maxWidth: 180, lineHeight: 1.5 }}>
                  {selectedProjectId ? "No proofs in this project." : selectedBrandId ? "No proofs for this brand." : "Select a brand or project to browse files."}
                </div>
              </div>
            ) : (
              <div>
                {filteredProofs.map((proof) => {
                  const currentVersion =
                    proof.versions.find((v) => v.id === proof.currentVersionId) ||
                    proof.versions[proof.versions.length - 1];
                  const isSelected = selectedProofId === proof.id;

                  const assigneeInitials = proof.assignees.slice(0, 2).map((a) => {
                    const user = users.find((u) => u.id === a.userId);
                    return user?.initials || "?";
                  });
                  const overflow = proof.assignees.length - 2;

                  return (
                    <button
                      key={proof.id}
                      onClick={() => setSelectedProofId(proof.id)}
                      className="grid items-center px-3 py-1.5 text-left w-full transition-colors"
                      style={{
                        gridTemplateColumns: "1fr 80px 40px 60px 60px",
                        borderBottom: "1px solid var(--border-subtle)",
                        background: isSelected ? "var(--accent-subtle)" : "transparent",
                        cursor: "pointer",
                        border: "none",
                        borderBlockEnd: "1px solid var(--border-subtle)",
                      }}
                      onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "var(--bg-overlay)"; }}
                      onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = isSelected ? "var(--accent-subtle)" : "transparent"; }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <PfwFileTypeIcon type={currentVersion?.fileType || "pdf"} />
                        <div className="min-w-0">
                          <div className="text-xs font-medium truncate" style={{ color: "var(--text-secondary)" }}>
                            {proof.name}
                          </div>
                          <div className="truncate" style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)", fontSize: "9px" }}>
                            {currentVersion?.fileName}
                          </div>
                        </div>
                      </div>

                      <div>
                        <PfwStatusBadge status={proof.status} />
                      </div>

                      <div className="text-center">
                        <span style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: "10px" }}>
                          v{currentVersion?.versionNumber || 1}
                        </span>
                      </div>

                      <div className="flex items-center -space-x-1">
                        {assigneeInitials.map((initials, i) => (
                          <div
                            key={i}
                            className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                            style={{
                              background: "var(--bg-overlay)",
                              color: "var(--text-muted)",
                              border: "1.5px solid var(--bg-elevated)",
                              fontSize: "8px",
                              fontWeight: 600,
                            }}
                          >
                            {initials}
                          </div>
                        ))}
                        {overflow > 0 && (
                          <div
                            className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                            style={{
                              background: "var(--bg-overlay)",
                              color: "var(--text-meta)",
                              border: "1.5px solid var(--bg-elevated)",
                              fontFamily: "var(--font-mono)",
                              fontSize: "8px",
                            }}
                          >
                            +{overflow}
                          </div>
                        )}
                      </div>

                      <div className="text-right">
                        <span style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)", fontSize: "9px" }}>
                          {formatTimeAgo(proof.updatedAt)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Panel 4: Quick Info (always rendered for stable layout) */}
        <div
          className="flex-shrink-0"
          style={{
            width: 220,
            borderLeft: "1px solid var(--border-subtle)",
            background: "var(--bg-elevated)",
          }}
        >
          {detailProof ? (
            <PfwQuickInfoPanel
              proof={detailProof}
              users={users}
              brands={brands}
              projects={projects}
              onClose={() => setSelectedProofId(null)}
            />
          ) : (
            <div className="flex flex-col h-full">
              <div className="px-3 py-2.5" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                <span className="text-caption uppercase tracking-wider" style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: "9px" }}>
                  Quick Info
                </span>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
                <Eye size={16} style={{ color: "var(--text-meta)", marginBottom: 8 }} />
                <span className="text-caption text-center" style={{ color: "var(--text-muted)", lineHeight: 1.5, fontSize: "11px" }}>
                  Select a file to view details
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardCard>
  );
}







function MyFeedWidget({
  lane,
  customizeOpen,
  events,
  users,
  projects,
  brands,
}: {
  lane: Lane;
  customizeOpen: boolean;
  events: ActivityEvent[];
  users: ReturnType<typeof useAppStore.getState>["users"];
  projects: ReturnType<typeof useAppStore.getState>["projects"];
  brands: ReturnType<typeof useAppStore.getState>["brands"];
}) {
  const iconByType: Partial<Record<ActivityEvent["type"], typeof MessageSquare>> = {
    "message-sent": MessageSquare,
    "proof-opened": Eye,
    "decision-made": CheckCircle2,
    "file-uploaded": Upload,
    "comment-added": MessageSquare,
    "proof-created": FileText,
    "version-added": Upload,
    "assignment-added": Eye,
    "sent-for-review": CheckCircle2,
  };

  const toneByType: Partial<Record<ActivityEvent["type"], string>> = {
    "decision-made": "var(--success)",
    "file-uploaded": "var(--accent)",
    "proof-opened": "var(--info)",
    "comment-added": "var(--warning)",
    "proof-created": "var(--cyan-vivid)",
    "sent-for-review": "var(--success)",
  };

  const sorted = [...events].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <DashboardCard
      lane={lane}
      customizeOpen={customizeOpen}
      icon={<TrendingUp size={16} style={{ color: "var(--accent)" }} />}
      title="Activity Feed"
    >
      <div className="flex flex-col" style={{ maxHeight: 480, overflowY: "auto" }}>
        {sorted.length === 0 && (
          <div className="p-4 text-sm" style={{ color: "var(--text-muted)" }}>
            No recent activity across your projects.
          </div>
        )}
        {sorted.slice(0, 20).map((event) => {
          const Icon = iconByType[event.type] || MessageSquare;
          const tone = toneByType[event.type] || "var(--text-muted)";
          const user = users.find((u) => u.id === event.userId);
          const project = event.projectId ? projects.find((p) => p.id === event.projectId) : null;
          const brand = event.brandId
            ? brands.find((b) => b.id === event.brandId)
            : project
              ? brands.find((b) => b.id === project.brandId)
              : null;

          return (
            <div
              key={event.id}
              className="flex gap-3 px-4 py-2.5"
              style={{ borderBottom: "1px solid var(--border-subtle)" }}
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: `color-mix(in srgb, ${tone} 14%, transparent)` }}
              >
                <Icon size={12} style={{ color: tone }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  <span className="font-medium">{user?.name?.split(" ")[0] || "User"}</span>{" "}
                  {event.message}
                </div>
                {(project || brand) && (
                  <div
                    className="text-caption mt-0.5"
                    style={{ color: "var(--text-meta)" }}
                  >
                    {brand?.name}{project ? ` / ${project.name}` : ""}
                  </div>
                )}
                <div
                  className="text-caption mt-0.5"
                  style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}
                >
                  {formatTimeAgo(event.createdAt)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </DashboardCard>
  );
}

function PipelineTrackerWidget({ lane, customizeOpen }: { lane: Lane; customizeOpen: boolean }) {
  const proofs = useAppStore((s) => s.proofs);
  const users = useAppStore((s) => s.users);
  const projects = useAppStore((s) => s.projects);
  const brands = useAppStore((s) => s.brands);
  const reviewPipelines = useAppStore((s) => s.reviewPipelines);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const pipelinesWithProofs = useMemo(() => {
    return reviewPipelines.map((pipeline) => {
      const proof = proofs.find((p) => p.id === pipeline.proofId);
      const project = proof ? projects.find((pr) => pr.id === proof.projectId) : null;
      const brand = project ? brands.find((b) => b.id === project.brandId) : null;
      return { pipeline, proof, project, brand };
    }).filter((item) => {
      if (statusFilter === "all") return true;
      return item.pipeline.status === statusFilter;
    });
  }, [reviewPipelines, proofs, projects, brands, statusFilter]);

  const statusFilters = [
    { id: "all", label: "All" },
    { id: "in-progress", label: "Active" },
    { id: "blocked", label: "Blocked" },
    { id: "completed", label: "Done" },
  ];

  return (
    <DashboardCard
      lane={lane}
      customizeOpen={customizeOpen}
      icon={<ArrowUpDown size={16} style={{ color: "var(--accent)" }} />}
      title="Pipeline Tracker"
      right={
        <span className="text-caption" style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}>
          {reviewPipelines.length} active
        </span>
      }
    >
      {/* Filters */}
      <div className="flex items-center gap-1.5 px-4 pb-3" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        {statusFilters.map((f) => (
          <button
            key={f.id}
            onClick={() => setStatusFilter(f.id)}
            className="text-caption px-2 py-0.5 rounded-full"
            style={{
              border: statusFilter === f.id
                ? "1px solid color-mix(in srgb, var(--accent) 34%, transparent)"
                : "1px solid var(--border-subtle)",
              background: statusFilter === f.id
                ? "color-mix(in srgb, var(--accent) 14%, transparent)"
                : "transparent",
              color: statusFilter === f.id ? "var(--text-primary)" : "var(--text-muted)",
              cursor: "pointer",
              fontFamily: "var(--font-mono)",
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {pipelinesWithProofs.length === 0 ? (
        <div className="px-4 py-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
          No pipelines match this filter.
        </div>
      ) : (
        <div>
          {pipelinesWithProofs.map(({ pipeline, proof, project, brand }) => (
            <div
              key={pipeline.id}
              className="px-4 py-3"
              style={{ borderBottom: "1px solid var(--border-subtle)" }}
            >
              {/* Proof name + brand */}
              <div className="flex items-center gap-2 mb-2">
                {brand && (
                  <span
                    className="text-caption font-medium px-1.5 py-0.5 rounded"
                    style={{
                      background: "var(--bg-overlay)",
                      color: "var(--text-meta)",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    {brand.logoInitials}
                  </span>
                )}
                <span className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {proof?.name ?? "Unknown Proof"}
                </span>
                <span
                  className="ml-auto text-caption px-2 py-0.5 rounded-sm whitespace-nowrap"
                  style={{
                    background:
                      pipeline.status === "completed" ? "var(--success-subtle)"
                      : pipeline.status === "blocked" ? "var(--error-subtle)"
                      : "var(--warning-subtle)",
                    color:
                      pipeline.status === "completed" ? "var(--success-text)"
                      : pipeline.status === "blocked" ? "var(--error-text)"
                      : "var(--warning-text)",
                  }}
                >
                  {pipeline.status === "in-progress" ? "Active" : pipeline.status === "not-started" ? "Not Started" : pipeline.status.charAt(0).toUpperCase() + pipeline.status.slice(1)}
                </span>
              </div>

              {/* Step indicators */}
              <div className="flex items-center gap-1">
                {pipeline.steps.map((step, idx) => {
                  const user = users.find((u) => u.id === step.assigneeId);
                  const isActive = step.status === "active";
                  const isCompleted = step.status === "completed";
                  const isSkipped = step.status === "skipped";

                  return (
                    <div key={idx} className="flex items-center gap-1">
                      {idx > 0 && (
                        <div
                          className="w-4 h-px"
                          style={{
                            background: isCompleted || isSkipped ? "var(--accent)" : "var(--border-subtle)",
                          }}
                        />
                      )}
                      <div
                        className="relative flex items-center justify-center w-7 h-7 rounded-full text-caption font-bold flex-shrink-0"
                        title={user?.name + " (" + step.role + ") - " + step.status + (step.decision ? " (" + step.decision + ")" : "")}
                        style={{
                          background:
                            isCompleted && step.decision === "approved" ? "var(--success-subtle)"
                            : isCompleted && step.decision === "approved-with-changes" ? "var(--warning-subtle)"
                            : isCompleted && step.decision === "changes-required" ? "var(--error-subtle)"
                            : isActive ? "var(--accent-subtle)"
                            : isSkipped ? "var(--bg-overlay)"
                            : "var(--bg-overlay)",
                          color:
                            isCompleted && step.decision === "approved" ? "var(--success-text)"
                            : isCompleted && step.decision === "approved-with-changes" ? "var(--warning-text)"
                            : isCompleted && step.decision === "changes-required" ? "var(--error-text)"
                            : isActive ? "var(--accent)"
                            : "var(--text-meta)",
                          border: isActive ? "2px solid var(--accent)" : "1px solid var(--border-subtle)",
                        }}
                      >
                        {user?.initials ?? "?"}
                        {isActive && (
                          <span
                            className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full"
                            style={{
                              background: "var(--accent)",
                              animation: "pulse 2s infinite",
                            }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pulse animation */}
      <style
        dangerouslySetInnerHTML={{
          __html:
            "@keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(1.3); } }",
        }}
      />
    </DashboardCard>
  );
}




function RoleDashboard({ role }: { role: UserRole }) {
  const user = useAppStore((s) => s.users.find((u) => u.id === s.currentUserId));
  const proofs = useAppStore((s) => s.proofs);
  const events = useAppStore((s) => s.activityEvents);
  const users = useAppStore((s) => s.users);

  const intro =
    role === "content-art"
      ? "Content / Art overview focused on active proof work and comments."
      : "Review-only overview focused on assigned decisions and activity.";

  const queue = proofs.filter((p) =>
    role === "review-only"
      ? p.assignees.some((a) => a.role === "approver" && a.decision === "pending")
      : p.status === "in-review" || p.status === "changes-requested"
  );

  return (
    <div>
      <h1
        className="text-2xl font-light"
        style={{
          color: "var(--text-primary)",
          letterSpacing: "-0.5px",
          fontFamily: "var(--font-display)",
        }}
      >
        Welcome back, {user?.name?.split(" ")[0] || "there"}
      </h1>
      <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
        {intro}
      </p>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mt-6">
        <DashboardCard
          lane="left"
          customizeOpen={false}
          icon={<FileText size={16} style={{ color: "var(--accent)" }} />}
          title={role === "review-only" ? "Pending Approvals" : "Active Queue"}
          right={
            <Link href="/queue" className="text-xs no-underline" style={{ color: "var(--accent)" }}>
              Open queue →
            </Link>
          }
        >
          <div className="p-4">
            <div className="text-2xl font-light" style={{ color: "var(--text-primary)" }}>
              {queue.length}
            </div>
            <div className="text-meta mt-1" style={{ color: "var(--text-muted)" }}>
              {role === "review-only" ? "Items waiting for your decision" : "Proofs currently in progress"}
            </div>
          </div>
        </DashboardCard>

        <DashboardCard
          lane="right"
          customizeOpen={false}
          icon={<MessageSquare size={16} style={{ color: "var(--warning)" }} />}
          title="Recent Activity"
        >
          <div className="flex flex-col">
            {[...events]
              .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
              .slice(0, 8)
              .map((event) => {
                const actor = users.find((u) => u.id === event.userId);
                return (
                  <div
                    key={event.id}
                    className="px-4 py-2.5"
                    style={{ borderBottom: "1px solid var(--border-subtle)" }}
                  >
                    <div className="text-xs" style={{ color: "var(--text-secondary)" }}>
                      <span className="font-medium">{actor?.name?.split(" ")[0] || "User"}</span> {event.message}
                    </div>
                    <div
                      className="text-caption mt-0.5"
                      style={{ color: "var(--text-meta)", fontFamily: "var(--font-mono)" }}
                    >
                      {formatTimeAgo(event.createdAt)}
                    </div>
                  </div>
                );
              })}
          </div>
        </DashboardCard>
      </div>
    </div>
  );
}

function DashboardCard({
  lane,
  customizeOpen,
  icon,
  title,
  right,
  children,
}: {
  lane: Lane;
  customizeOpen: boolean;
  icon?: React.ReactNode;
  title: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border-subtle)",
        height: 430,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        className="flex items-center justify-between px-5 py-3"
        style={{ borderBottom: "1px solid var(--border-subtle)" }}
      >
        <div className="flex items-center gap-2 min-w-0">
          {icon}
          <span className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
            {title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {customizeOpen && (
            <>
              <span
                className="text-caption px-2 py-0.5 rounded-sm"
                style={{
                  background: "var(--bg-overlay)",
                  color: "var(--text-meta)",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {lane === "full" ? "100%" : "50%"}
              </span>
              <GripVertical size={14} style={{ color: "var(--text-disabled)" }} />
            </>
          )}
          {right}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>{children}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; color: string; label: string }> = {
    "in-review": { bg: "var(--warning-subtle)", color: "var(--warning-text)", label: "In Review" },
    "changes-requested": { bg: "var(--error-subtle)", color: "var(--error-text)", label: "Changes Req." },
    approved: { bg: "var(--success-subtle)", color: "var(--success-text)", label: "Approved" },
    draft: { bg: "var(--bg-overlay)", color: "var(--text-muted)", label: "Draft" },
    pending: { bg: "var(--warning-subtle)", color: "var(--warning-text)", label: "Pending" },
  };
  const c = config[status] || config.draft;

  return (
    <span
      className="text-caption font-medium px-2 py-0.5 rounded-sm flex items-center gap-1 whitespace-nowrap"
      style={{ background: c.bg, color: c.color }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.color }} />
      {c.label}
    </span>
  );
}

function pseudoConfidence(seed: string) {
  const code = seed.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return 62 + (code % 37);
}

function dayDiffFromBase(dateInput: string, baseDate: Date) {
  const target = new Date(dateInput);
  const baseMidnight = new Date(baseDate);
  baseMidnight.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - baseMidnight.getTime()) / (1000 * 60 * 60 * 24));
}

function buildProjectPhases(project: Project, startOffset: number, totalDuration: number): GanttPhaseItem[] {
  const minimumDuration = Math.max(totalDuration, 5);
  const rawDurations = [0.16, 0.24, 0.22, 0.2, 0.18].map((weight) =>
    Math.max(1, Math.round(minimumDuration * weight))
  );
  const used = rawDurations.reduce((sum, value) => sum + value, 0);
  let adjustment = minimumDuration - used;
  let cursor = 0;
  while (adjustment !== 0) {
    const index = cursor % rawDurations.length;
    if (adjustment > 0) {
      rawDurations[index] += 1;
      adjustment -= 1;
    } else if (rawDurations[index] > 1) {
      rawDurations[index] -= 1;
      adjustment += 1;
    }
    cursor += 1;
    if (cursor > 40) break;
  }

  let runningStart = startOffset;
  return GANTT_PHASE_LABELS.map((label, index) => {
    const duration = rawDurations[index];
    const milestone =
      label === "Legal & Medical Review" || label === "Submission Package"
        ? Math.max(1, Math.min(duration - 1, Math.round(duration * 0.8)))
        : undefined;
    const phase: GanttPhaseItem = {
      name: `${label}`,
      startOffset: runningStart,
      duration,
      milestone,
    };
    runningStart += duration;
    return phase;
  }).map((phase, idx) => ({
    ...phase,
    name: `${phase.name}${idx === 0 ? ` · ${project.name}` : ""}`,
  }));
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatShortDate(date: Date) {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getDayLabel(date: Date) {
  const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  return `${days[date.getDay()]} ${date.getDate()}`;
}

function resolveCssVar(name: string) {
  if (typeof window === "undefined") return `var(${name})`;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || `var(${name})`;
}

function getRowTintColor(
  item: GanttOverviewItem | GanttPhaseItem,
  idx: number,
  isSpotlight: boolean,
  selectedMeta: { colorVar: string; textVar: string } | null
): string | undefined {
  if (isSpotlight && selectedMeta) {
    const baseAlpha = idx % 2 === 0 ? 0.07 : 0.12;
    const resolved = resolveCssVar(selectedMeta.textVar);
    return hexToRgba(resolved, baseAlpha);
  }
  if ("textVar" in item) {
    const resolved = resolveCssVar((item as GanttOverviewItem).textVar);
    return hexToRgba(resolved, 0.15);
  }
  return undefined;
}

function hexToRgba(hex: string, alpha: number) {
  const normalized = hex.trim();
  const match = normalized.match(/^#([0-9a-fA-F]{6})$/);
  if (!match) return `rgba(0,0,0,${alpha})`;
  const value = match[1];
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function cloneLayout(layout: PmLayoutState): PmLayoutState {
  return {
    lanes: {
      left: [...layout.lanes.left],
      right: [...layout.lanes.right],
      full: [...layout.lanes.full],
    },
    disabled: [...layout.disabled],
  };
}

function removeWidgetFromAll(layout: PmLayoutState, widgetId: PmWidgetId) {
  layout.lanes.left = layout.lanes.left.filter((id) => id !== widgetId);
  layout.lanes.right = layout.lanes.right.filter((id) => id !== widgetId);
  layout.lanes.full = layout.lanes.full.filter((id) => id !== widgetId);
  layout.disabled = layout.disabled.filter((id) => id !== widgetId);
}

function getWidgetLane(layout: PmLayoutState, widgetId: PmWidgetId): Lane | null {
  if (layout.lanes.left.includes(widgetId)) return "left";
  if (layout.lanes.right.includes(widgetId)) return "right";
  if (layout.lanes.full.includes(widgetId)) return "full";
  return null;
}

function normalizeLayout(input: PmLayoutState): PmLayoutState {
  const seen = new Set<PmWidgetId>();
  const next: PmLayoutState = {
    lanes: { left: [], right: [], full: [] },
    disabled: [],
  };

  (Object.keys(input.lanes) as Lane[]).forEach((lane) => {
    input.lanes[lane].forEach((id) => {
      if (!PM_WIDGET_ORDER.includes(id) || seen.has(id)) return;
      seen.add(id);
      next.lanes[lane].push(id);
    });
  });

  input.disabled.forEach((id) => {
    if (!PM_WIDGET_ORDER.includes(id) || seen.has(id)) return;
    seen.add(id);
    next.disabled.push(id);
  });

  PM_WIDGET_ORDER.forEach((id) => {
    if (!seen.has(id)) {
      next.lanes.right.push(id);
    }
  });

  return next;
}

function readPmLayout(currentUserId: string): PmLayoutState {
  if (typeof window === "undefined") return DEFAULT_PM_LAYOUT;

  const key = `pm-dashboard-layout:${currentUserId}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return DEFAULT_PM_LAYOUT;

    const parsed = JSON.parse(raw) as unknown;

    // Current format
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "lanes" in parsed &&
      "disabled" in parsed
    ) {
      const normalized = normalizeLayout(parsed as PmLayoutState);

      // Migration: ensure proofFolders is in the full lane
      if (!normalized.lanes.full.includes("proofFolders")) {
        normalized.lanes.left = normalized.lanes.left.filter((id) => id !== "proofFolders");
        normalized.lanes.right = normalized.lanes.right.filter((id) => id !== "proofFolders");
        normalized.lanes.full.push("proofFolders");
      }

      // Migration: reviewQueue in left lane, feed in right lane (side by side)
      if (!normalized.lanes.left.includes("reviewQueue")) {
        normalized.lanes.full = normalized.lanes.full.filter((id) => id !== "reviewQueue");
        normalized.lanes.right = normalized.lanes.right.filter((id) => id !== "reviewQueue");
        normalized.lanes.left.unshift("reviewQueue");
      }
      if (!normalized.lanes.right.includes("feed")) {
        normalized.lanes.full = normalized.lanes.full.filter((id) => id !== "feed");
        normalized.lanes.left = normalized.lanes.left.filter((id) => id !== "feed");
        normalized.lanes.right.unshift("feed");
      }

      return normalized;
    }

    // Backward compatibility with older shape: Record<widget, {enabled,column}>
    if (typeof parsed === "object" && parsed !== null) {
      const candidate = parsed as Record<string, { enabled?: boolean; column?: "left" | "right" }>;
      const migrated: PmLayoutState = {
        lanes: { left: [], right: [], full: [] },
        disabled: [],
      };

      PM_WIDGET_ORDER.forEach((id) => {
        const item = candidate[id];
        if (!item) {
          migrated.lanes.right.push(id);
          return;
        }

        if (item.enabled === false) {
          migrated.disabled.push(id);
          return;
        }

        migrated.lanes[item.column === "left" ? "left" : "right"].push(id);
      });

      return normalizeLayout(migrated);
    }

    return DEFAULT_PM_LAYOUT;
  } catch {
    return DEFAULT_PM_LAYOUT;
  }
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

function formatTimeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
