"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useAppStore } from "@/lib/store";
import {
  ShieldX,
  Clock,
  Upload,
  FileText,
  Film,
  Image,
  X,
  CheckCircle2,
} from "lucide-react";

// Mock file entries for prototype
const MOCK_FILES = [
  { name: "Q2_Campaign_v3_Final.pdf", size: "3.2 MB", type: "pdf" as const },
  { name: "Hero_Banner_1200x628.png", size: "1.8 MB", type: "png" as const },
  { name: "Product_Explainer_30s.mp4", size: "24.6 MB", type: "video" as const },
  { name: "Updated_Deck_March.pptx", size: "5.4 MB", type: "pptx" as const },
  { name: "Safety_Info_Revised.pdf", size: "0.9 MB", type: "pdf" as const },
];

interface MockFile {
  id: string;
  name: string;
  size: string;
  type: "pdf" | "png" | "jpg" | "pptx" | "video";
}

let mockIndex = 0;

export default function UploadPortalPage() {
  const { token } = useParams<{ token: string }>();

  const uploadLink = useAppStore((s) =>
    s.uploadLinks.find((ul) => ul.token === token)
  );
  const proof = useAppStore((s) =>
    uploadLink?.proofId
      ? s.proofs.find((p) => p.id === uploadLink.proofId)
      : undefined
  );
  const projects = useAppStore((s) => s.projects);
  const addVersion = useAppStore((s) => s.addVersion);
  const whiteLabel = useAppStore((s) => s.whiteLabel);

  const project = uploadLink
    ? projects.find((p) => p.id === uploadLink.projectId)
    : undefined;

  const whiteLabelActive = whiteLabel.mode === "custom" && whiteLabel.isApplied;
  const brandLabel = whiteLabelActive
    ? whiteLabel.brandName || "Your Brand"
    : "Hedgehox";
  const brandLogo = whiteLabelActive ? whiteLabel.logoDataUrl : null;

  // ── Gate: invalid token ──────────────────────────────────
  if (!uploadLink) {
    return <InvalidTokenState brandLabel={brandLabel} />;
  }

  // ── Gate: expired ────────────────────────────────────────
  const isExpired = new Date(uploadLink.expiresAt) < new Date();
  if (isExpired) {
    return <ExpiredState brandLabel={brandLabel} />;
  }

  return (
    <UploadContent
      projectName={project?.name ?? "Project"}
      proofName={proof?.name}
      proofId={uploadLink.proofId}
      addVersion={addVersion}
      brandLabel={brandLabel}
      brandLogo={brandLogo}
    />
  );
}

// ── Main upload content ─────────────────────────────────────

function UploadContent({
  projectName,
  proofName,
  proofId,
  addVersion,
  brandLabel,
  brandLogo,
}: {
  projectName: string;
  proofName?: string;
  proofId?: string;
  addVersion: (
    proofId: string,
    version: {
      proofId: string;
      versionNumber: number;
      fileType: "pdf" | "pptx" | "video" | "jpg" | "png";
      fileName: string;
      fileSize: string;
      uploadedBy: string;
      uploadedAt: string;
    }
  ) => void;
  brandLabel: string;
  brandLogo: string | null;
}) {
  const [files, setFiles] = useState<MockFile[]>([]);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleDropZoneClick = () => {
    // For prototype: add a mock file from the list
    const mock = MOCK_FILES[mockIndex % MOCK_FILES.length];
    mockIndex++;
    setFiles((prev) => [
      ...prev,
      { id: `file-${Date.now()}-${mockIndex}`, ...mock },
    ]);
    setUploadSuccess(false);
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleUpload = () => {
    if (files.length === 0) return;
    setIsUploading(true);

    // Simulate upload delay
    setTimeout(() => {
      // If linked to a proof, add a version
      if (proofId) {
        const firstFile = files[0];
        const fileTypeMap: Record<string, "pdf" | "pptx" | "video" | "jpg" | "png"> = {
          pdf: "pdf",
          pptx: "pptx",
          video: "video",
          png: "png",
          jpg: "jpg",
        };
        addVersion(proofId, {
          proofId,
          versionNumber: 99, // placeholder; store will assign proper ID
          fileType: fileTypeMap[firstFile.type] || "pdf",
          fileName: firstFile.name,
          fileSize: firstFile.size,
          uploadedBy: "u1", // external upload attributed to system
          uploadedAt: new Date().toISOString(),
        });
      }
      setIsUploading(false);
      setUploadSuccess(true);
      setFiles([]);
    }, 1200);
  };

  const fileTypeIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Film size={14} style={{ color: "var(--cyan-vivid)" }} />;
      case "png":
      case "jpg":
        return <Image size={14} style={{ color: "var(--success)" }} />;
      default:
        return <FileText size={14} style={{ color: "var(--warning)" }} />;
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "var(--bg-base)" }}
    >
      {/* Top Bar */}
      <header
        className="flex items-center h-12 px-5 gap-3 flex-shrink-0"
        style={{
          background: "var(--bg-surface)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div
          className="w-6 h-6 rounded flex items-center justify-center text-caption font-bold"
          style={{ background: "var(--accent)", color: "var(--bg-surface)" }}
        >
          {brandLogo ? (
            <img
              src={brandLogo}
              alt={`${brandLabel} logo`}
              className="w-4 h-4 object-contain"
            />
          ) : (
            brandLabel.slice(0, 1).toUpperCase()
          )}
        </div>
        <span
          className="text-xs font-medium"
          style={{ color: "var(--text-muted)" }}
        >
          Upload Portal
        </span>
        <div
          className="w-px h-4"
          style={{ background: "var(--border-subtle)" }}
        />
        <span
          className="text-sm font-medium truncate"
          style={{
            color: "var(--text-primary)",
            fontFamily: "var(--font-display)",
            letterSpacing: "-0.2px",
          }}
        >
          {projectName}
        </span>
        {proofName && (
          <>
            <span className="text-xs" style={{ color: "var(--text-meta)" }}>
              /
            </span>
            <span
              className="text-sm truncate"
              style={{ color: "var(--text-secondary)" }}
            >
              {proofName}
            </span>
          </>
        )}
      </header>

      {/* Content */}
      <div className="flex-1 flex items-start justify-center px-4 py-10">
        <div className="w-full max-w-lg flex flex-col gap-5">
          {/* Upload Area */}
          <div
            className="rounded-xl p-8 flex flex-col items-center gap-4 text-center cursor-pointer transition-colors"
            style={{
              background: "var(--bg-elevated)",
              border: "2px dashed var(--border-default)",
            }}
            onClick={handleDropZoneClick}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor = "var(--accent)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor = "var(--border-default)")
            }
          >
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center"
              style={{ background: "var(--accent-subtle)" }}
            >
              <Upload size={24} style={{ color: "var(--accent)" }} />
            </div>
            <div>
              <p
                className="text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                Drag files here or click to browse
              </p>
              <p
                className="text-xs mt-1.5"
                style={{ color: "var(--text-muted)" }}
              >
                PDF, PPTX, MP4, JPG, PNG
              </p>
              <p
                className="text-meta mt-1"
                style={{
                  color: "var(--text-meta)",
                  fontFamily: "var(--font-mono)",
                }}
              >
                Max 500MB per file
              </p>
            </div>
          </div>

          {/* Selected Files */}
          {files.length > 0 && (
            <div
              className="rounded-lg overflow-hidden"
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <div
                className="px-4 py-2.5 flex items-center gap-2"
                style={{ borderBottom: "1px solid var(--border-subtle)" }}
              >
                <span
                  className="text-xs font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  Selected Files
                </span>
                <span
                  className="text-caption px-1.5 py-0.5 rounded-full"
                  style={{
                    background: "var(--accent-subtle)",
                    color: "var(--accent)",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  {files.length}
                </span>
              </div>
              <div className="flex flex-col">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-3 px-4 py-2.5"
                    style={{ borderBottom: "1px solid var(--border-subtle)" }}
                  >
                    {fileTypeIcon(file.type)}
                    <div className="flex-1 min-w-0">
                      <span
                        className="text-xs font-medium truncate block"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {file.name}
                      </span>
                    </div>
                    <span
                      className="text-caption flex-shrink-0"
                      style={{
                        color: "var(--text-meta)",
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      {file.size}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveFile(file.id);
                      }}
                      className="flex items-center justify-center w-6 h-6 rounded transition-colors flex-shrink-0"
                      style={{
                        color: "var(--text-muted)",
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "var(--error-subtle)";
                        e.currentTarget.style.color = "var(--error)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                        e.currentTarget.style.color = "var(--text-muted)";
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Success State */}
          {uploadSuccess && (
            <div
              className="flex items-center gap-3 p-4 rounded-lg"
              style={{
                background: "var(--success-subtle)",
                border: "1px solid var(--success)",
              }}
            >
              <CheckCircle2 size={18} style={{ color: "var(--success)" }} />
              <span
                className="text-sm font-medium"
                style={{ color: "var(--success-text)" }}
              >
                Files uploaded successfully!
              </span>
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={files.length === 0 || isUploading}
            className="w-full py-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
            style={{
              background:
                files.length > 0 && !isUploading
                  ? "var(--accent)"
                  : "var(--bg-overlay)",
              color:
                files.length > 0 && !isUploading
                  ? "var(--bg-deep)"
                  : "var(--text-disabled)",
              border: "none",
              cursor:
                files.length > 0 && !isUploading ? "pointer" : "not-allowed",
            }}
            onMouseEnter={(e) => {
              if (files.length > 0 && !isUploading)
                e.currentTarget.style.background = "var(--accent-hover)";
            }}
            onMouseLeave={(e) => {
              if (files.length > 0 && !isUploading)
                e.currentTarget.style.background = "var(--accent)";
            }}
          >
            {isUploading ? (
              <>
                <div
                  style={{
                    width: 16,
                    height: 16,
                    border: "2px solid var(--bg-deep)",
                    borderTopColor: "transparent",
                    borderRadius: "50%",
                    animation: "spin 0.6s linear infinite",
                  }}
                />
                Uploading...
              </>
            ) : (
              <>
                <Upload size={16} />
                Upload {files.length > 0 ? `${files.length} File${files.length > 1 ? "s" : ""}` : "Files"}
              </>
            )}
          </button>

          {/* Instructions */}
          <p
            className="text-xs text-center leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            Files will be reviewed by the project team. You&apos;ll receive a
            confirmation once they have been processed.
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer
        className="flex items-center justify-center py-3 flex-shrink-0"
        style={{
          borderTop: "1px solid var(--border-subtle)",
          background: "var(--bg-surface)",
        }}
      >
        <span className="text-meta" style={{ color: "var(--text-meta)" }}>
          Powered by {brandLabel}
        </span>
      </footer>
    </div>
  );
}

// ── Error states ────────────────────────────────────────────

function InvalidTokenState({ brandLabel }: { brandLabel: string }) {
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
            Link Not Found
          </h1>
          <p
            className="text-sm mt-2 leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            This upload link is not valid. It may have been revoked or the URL
            may be incorrect.
          </p>
        </div>
      </div>
      <p className="text-xs mt-8" style={{ color: "var(--text-meta)" }}>
        Powered by {brandLabel}
      </p>
    </div>
  );
}

function ExpiredState({ brandLabel }: { brandLabel: string }) {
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
          style={{ background: "var(--warning-subtle)" }}
        >
          <Clock size={24} style={{ color: "var(--warning)" }} />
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
            Link Expired
          </h1>
          <p
            className="text-sm mt-2 leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            This upload link has expired. Please contact the person who shared it
            to request a new link.
          </p>
        </div>
      </div>
      <p className="text-xs mt-8" style={{ color: "var(--text-meta)" }}>
        Powered by {brandLabel}
      </p>
    </div>
  );
}
