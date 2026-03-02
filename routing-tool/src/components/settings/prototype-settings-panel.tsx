"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAppStore } from "@/lib/store";
import {
  buildWhiteLabelCssVars,
  generateWhiteLabelPalette,
  normalizeHexColor,
  WHITE_LABEL_OVERRIDE_KEYS,
} from "@/lib/white-label";

type SettingsTab =
  | "general"
  | "notifications"
  | "api"
  | "security"
  | "ai"
  | "whitelabel";

const SETTINGS_TABS: { key: SettingsTab; label: string }[] = [
  { key: "general", label: "General" },
  { key: "notifications", label: "Notifications" },
  { key: "api", label: "API Credentials" },
  { key: "security", label: "Security" },
  { key: "ai", label: "AI" },
  { key: "whitelabel", label: "White Label" },
];

const DEFAULT_LOGO_MARKUP = (
  <svg width="32" height="32" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="2" y="2" width="12" height="12" rx="2" />
    <circle cx="8" cy="8" r="3" />
    <path d="M2 6h12M6 2v12" />
  </svg>
);

const DEFAULT_PREVIEW_LOGO_MARKUP = (
  <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="2" y="2" width="12" height="12" rx="2" />
    <circle cx="8" cy="8" r="3" />
  </svg>
);

export function PrototypeSettingsPanel() {
  const whiteLabel = useAppStore((s) => s.whiteLabel);
  const setWhiteLabel = useAppStore((s) => s.setWhiteLabel);
  const applyWhiteLabel = useAppStore((s) => s.applyWhiteLabel);
  const revertWhiteLabel = useAppStore((s) => s.revertWhiteLabel);

  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [notice, setNotice] = useState("");

  const [organizationName, setOrganizationName] = useState(
    whiteLabel.brandName && whiteLabel.brandName !== "Hedgehox"
      ? whiteLabel.brandName
      : "Hedgehox Inc."
  );
  const [subdomain, setSubdomain] = useState("hedgehox");
  const [defaultWhiteLabel, setDefaultWhiteLabel] = useState<"default" | "custom">(
    whiteLabel.mode === "custom" ? "custom" : "default"
  );

  const [defaultModel, setDefaultModel] = useState("Gemini 3 Pro");
  const [confidenceThreshold, setConfidenceThreshold] = useState("85%");
  const [enableAiSuggestions, setEnableAiSuggestions] = useState(true);
  const [enableAutoMatch, setEnableAutoMatch] = useState(true);
  const [sendTelemetry, setSendTelemetry] = useState(false);

  const [wlPrimaryColor, setWlPrimaryColor] = useState(whiteLabel.primaryColor);
  const [wlColorHex, setWlColorHex] = useState(whiteLabel.primaryColor);
  const [wlLogo, setWlLogo] = useState<string | null>(whiteLabel.logoDataUrl);
  const [previewTheme, setPreviewTheme] = useState<"light" | "dark">("light");
  const logoInputRef = useRef<HTMLInputElement>(null);
  const previewTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previewSnapshotRef = useRef<Record<string, string> | null>(null);

  const palette = useMemo(() => generateWhiteLabelPalette(wlPrimaryColor), [wlPrimaryColor]);

  useEffect(() => {
    return () => {
      endThemePreview(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markDirty = () => {
    setSettingsDirty(true);
    if (notice) setNotice("");
  };

  const clearPreviewTimer = () => {
    if (!previewTimeoutRef.current) return;
    clearTimeout(previewTimeoutRef.current);
    previewTimeoutRef.current = null;
  };

  const endThemePreview = (silent = false) => {
    if (typeof document === "undefined") return;
    if (!previewSnapshotRef.current) return;

    const rootStyle = document.documentElement.style;
    WHITE_LABEL_OVERRIDE_KEYS.forEach((key) => {
      const value = previewSnapshotRef.current?.[key] ?? "";
      if (value.trim()) {
        rootStyle.setProperty(key, value);
      } else {
        rootStyle.removeProperty(key);
      }
    });

    previewSnapshotRef.current = null;
    clearPreviewTimer();

    if (!silent) {
      setNotice('Preview ended. Theme reverted.');
    }
  };

  const getNormalizedPrimary = () =>
    normalizeHexColor(wlColorHex) ??
    normalizeHexColor(wlPrimaryColor) ??
    whiteLabel.primaryColor;

  const applyThemeToStore = (silent = false) => {
    endThemePreview(true);
    const normalizedColor = getNormalizedPrimary();
    const normalizedName = organizationName.trim() || "Hedgehox";

    setWlPrimaryColor(normalizedColor);
    setWlColorHex(normalizedColor);
    setWhiteLabel({
      brandName: normalizedName,
      primaryColor: normalizedColor,
      logoDataUrl: wlLogo,
      mode: "custom",
      isApplied: true,
    });
    applyWhiteLabel();
    setDefaultWhiteLabel("custom");
    setSettingsDirty(false);
    if (!silent) {
      setNotice("Brand theme applied across the app.");
    }
  };

  const revertThemeToDefault = (silent = false) => {
    endThemePreview(true);
    revertWhiteLabel();
    setDefaultWhiteLabel("default");
    setSettingsDirty(false);
    if (!silent) {
      setNotice("Reverted to Hedgehox default branding.");
    }
  };

  const onColorPickerChange = (value: string) => {
    const normalized = normalizeHexColor(value);
    if (!normalized) return;
    setWlPrimaryColor(normalized);
    setWlColorHex(normalized);
    markDirty();
  };

  const onColorHexChange = (value: string) => {
    setWlColorHex(value);
    const normalized = normalizeHexColor(value);
    if (normalized) {
      setWlPrimaryColor(normalized);
    }
    markDirty();
  };

  const onColorHexBlur = () => {
    const normalized = normalizeHexColor(wlColorHex);
    if (normalized) {
      setWlPrimaryColor(normalized);
      setWlColorHex(normalized);
      return;
    }
    setWlColorHex(wlPrimaryColor);
  };

  const onLogoUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : null;
      setWlLogo(dataUrl);
      markDirty();
    };
    reader.readAsDataURL(file);
  };

  const previewFullTheme = () => {
    if (typeof document === "undefined") return;
    endThemePreview(true);

    const normalizedColor = getNormalizedPrimary();
    setWlPrimaryColor(normalizedColor);
    setWlColorHex(normalizedColor);

    const rootStyle = document.documentElement.style;
    const snapshot: Record<string, string> = {};
    WHITE_LABEL_OVERRIDE_KEYS.forEach((key) => {
      snapshot[key] = rootStyle.getPropertyValue(key);
    });
    previewSnapshotRef.current = snapshot;

    const currentTheme =
      document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const vars = buildWhiteLabelCssVars(normalizedColor, currentTheme);
    Object.entries(vars).forEach(([key, value]) => {
      rootStyle.setProperty(key, value);
    });

    setNotice('Preview mode active. Click "Apply Brand Theme" to save changes.');
    previewTimeoutRef.current = setTimeout(() => {
      endThemePreview(false);
    }, 5000);
  };

  const handleSave = () => {
    const normalizedColor = getNormalizedPrimary();
    const normalizedName = organizationName.trim() || "Hedgehox";

    setWlPrimaryColor(normalizedColor);
    setWlColorHex(normalizedColor);
    setWhiteLabel({
      brandName: normalizedName,
      primaryColor: normalizedColor,
      logoDataUrl: wlLogo,
      mode: defaultWhiteLabel,
      isApplied: defaultWhiteLabel === "custom",
    });

    if (defaultWhiteLabel === "custom") {
      applyThemeToStore(true);
    } else {
      revertThemeToDefault(true);
    }

    setSettingsDirty(false);
    setNotice("Settings saved.");
  };

  return (
    <div>
      <div className="admin-header">
        <div>
          <div className="admin-title">Settings</div>
          <div className="admin-subtitle">Configure your Hedgehox ecosystem preferences</div>
        </div>
      </div>

      <div className="tabs" id="settingsTabs" style={{ marginBottom: "var(--space-6)" }}>
        {SETTINGS_TABS.map((tab) => (
          <button
            key={tab.key}
            className={`tab ${activeTab === tab.key ? "active" : ""}`}
            data-settings-tab={tab.key}
            onClick={() => setActiveTab(tab.key)}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div id="settingsForm" style={{ maxWidth: 680 }}>
        <div
          className={`settings-tab-content ${activeTab === "general" ? "active" : ""}`}
          data-settings-panel="general"
        >
          <div className="settings-section">
            <div className="settings-section-title">Organization</div>
            <div className="form-group">
              <label className="form-label">Organization Name</label>
              <input
                className="form-input"
                type="text"
                value={organizationName}
                required
                maxLength={100}
                onChange={(e) => {
                  setOrganizationName(e.target.value);
                  markDirty();
                }}
              />
              <div className="field-error">Organization name is required</div>
            </div>
            <div className="form-group">
              <label className="form-label">Subdomain</label>
              <input
                className="form-input"
                type="text"
                value={subdomain}
                required
                maxLength={63}
                pattern="[a-z0-9\\-]+"
                onChange={(e) => {
                  setSubdomain(e.target.value.toLowerCase());
                  markDirty();
                }}
              />
              <div className="form-hint">hedgehox.app.hedgehox.com</div>
              <div className="field-error">
                Subdomain must be lowercase letters, numbers, or hyphens
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Default White Label</label>
              <select
                className="form-select"
                id="wlDefaultSelect"
                value={defaultWhiteLabel}
                onChange={(e) => {
                  const mode = e.target.value as "default" | "custom";
                  setDefaultWhiteLabel(mode);
                  if (mode === "custom") {
                    applyThemeToStore(true);
                  } else {
                    revertThemeToDefault(true);
                  }
                  setSettingsDirty(true);
                }}
              >
                <option value="default">Hedgehox (Default)</option>
                <option value="custom">Custom Brand</option>
              </select>
              <div className="form-hint">
                Choose the branding theme applied to your client-facing apps
              </div>
            </div>
          </div>

          <div className="settings-section">
            <div className="settings-section-title">Regional</div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Language</label>
                <select className="form-select" onChange={markDirty}>
                  <option>English (US)</option>
                  <option>English (UK)</option>
                  <option>Spanish</option>
                  <option>French</option>
                  <option>German</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Timezone</label>
                <select className="form-select" onChange={markDirty}>
                  <option>UTC-4:00 (US/New York)</option>
                  <option>UTC-5:00 (US/Chicago)</option>
                  <option>UTC-7:00 (US/Los Angeles)</option>
                  <option>UTC+0:00 (London)</option>
                  <option>UTC+1:00 (Berlin)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Date Format</label>
                <select className="form-select" onChange={markDirty}>
                  <option>MM/DD/YYYY</option>
                  <option>DD/MM/YYYY</option>
                  <option>YYYY-MM-DD</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Number Grouping</label>
                <select className="form-select" onChange={markDirty}>
                  <option>1,234.56</option>
                  <option>1.234,56</option>
                  <option>1 234.56</option>
                </select>
              </div>
            </div>
          </div>

          <div className="settings-section">
            <div className="settings-section-title" style={{ color: "var(--error-text)" }}>
              Danger Zone
            </div>
            <div className="danger-zone">
              <div className="danger-zone-header">
                <div>
                  <div className="danger-zone-title">Delete Organization</div>
                  <div className="danger-zone-desc">
                    Permanently delete this organization and all associated data. This action
                    cannot be undone.
                  </div>
                </div>
                <button
                  className="btn btn-danger btn-sm"
                  style={{ flexShrink: 0, marginLeft: "var(--space-5)" }}
                  type="button"
                >
                  Delete Organization
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          className={`settings-tab-content ${activeTab === "notifications" ? "active" : ""}`}
          data-settings-panel="notifications"
        >
          <div className="settings-section">
            <div className="settings-section-title">Notifications</div>
            <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
              Notification preferences will appear here.
            </p>
          </div>
        </div>

        <div
          className={`settings-tab-content ${activeTab === "api" ? "active" : ""}`}
          data-settings-panel="api"
        >
          <div className="settings-section">
            <div className="settings-section-title">API Credentials</div>
            <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
              API credential management will appear here.
            </p>
          </div>
        </div>

        <div
          className={`settings-tab-content ${activeTab === "security" ? "active" : ""}`}
          data-settings-panel="security"
        >
          <div className="settings-section">
            <div className="settings-section-title">Security</div>
            <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
              Security settings will appear here.
            </p>
          </div>
        </div>

        <div
          className={`settings-tab-content ${activeTab === "ai" ? "active" : ""}`}
          data-settings-panel="ai"
        >
          <div className="settings-section">
            <div className="settings-section-title">AI Configuration</div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Default AI Model</label>
                <select
                  className="form-select"
                  value={defaultModel}
                  onChange={(e) => {
                    setDefaultModel(e.target.value);
                    markDirty();
                  }}
                >
                  <option>Gemini 3 Pro</option>
                  <option>Gemini 3 Ultra</option>
                  <option>Claude Opus 4</option>
                  <option>GPT-5</option>
                </select>
                <div className="form-hint">Used across all applications</div>
              </div>
              <div className="form-group">
                <label className="form-label">Confidence Threshold</label>
                <input
                  className="form-input"
                  type="text"
                  value={confidenceThreshold}
                  required
                  pattern="\\d{1,3}%?"
                  maxLength={4}
                  onChange={(e) => {
                    setConfidenceThreshold(e.target.value);
                    markDirty();
                  }}
                />
                <div className="form-hint">Minimum match confidence for auto-approval</div>
                <div className="field-error">Enter a valid percentage (e.g. 85%)</div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-4)",
                marginTop: "var(--space-3)",
              }}
            >
              <div className="toggle-row">
                <button
                  type="button"
                  className={`toggle ${enableAiSuggestions ? "on" : ""}`}
                  onClick={() => {
                    setEnableAiSuggestions((v) => !v);
                    markDirty();
                  }}
                  aria-label="Enable AI-powered suggestions"
                >
                  <div className="toggle-knob" />
                </button>
                <span className="toggle-label">Enable AI-powered suggestions</span>
              </div>
              <div className="toggle-row">
                <button
                  type="button"
                  className={`toggle ${enableAutoMatch ? "on" : ""}`}
                  onClick={() => {
                    setEnableAutoMatch((v) => !v);
                    markDirty();
                  }}
                  aria-label="Auto-match references"
                >
                  <div className="toggle-knob" />
                </button>
                <span className="toggle-label">Auto-match references</span>
              </div>
              <div className="toggle-row">
                <button
                  type="button"
                  className={`toggle ${sendTelemetry ? "on" : ""}`}
                  onClick={() => {
                    setSendTelemetry((v) => !v);
                    markDirty();
                  }}
                  aria-label="Send telemetry data"
                >
                  <div className="toggle-knob" />
                </button>
                <span className="toggle-label">Send telemetry data</span>
              </div>
            </div>
          </div>

          <div className="alert alert-info" style={{ marginBottom: "var(--space-7)" }}>
            <span className="alert-icon">&#8505;</span>
            Changes to AI configuration will apply to all applications in your ecosystem.
            Individual apps can override these defaults.
          </div>
        </div>

        <div
          className={`settings-tab-content ${activeTab === "whitelabel" ? "active" : ""}`}
          data-settings-panel="whitelabel"
        >
          <div className="settings-section">
            <div className="settings-section-title">Brand Identity</div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Primary Brand Color</label>
                <div className="wl-color-input-wrap">
                  <input
                    type="color"
                    id="wlPrimaryColor"
                    className="wl-color-picker"
                    value={wlPrimaryColor}
                    onChange={(e) => onColorPickerChange(e.target.value)}
                    aria-label="Primary Brand Color"
                  />
                  <input
                    type="text"
                    id="wlColorHex"
                    className="form-input"
                    value={wlColorHex}
                    onChange={(e) => onColorHexChange(e.target.value)}
                    onBlur={onColorHexBlur}
                    style={{ flex: 1 }}
                  />
                </div>
                <div className="form-hint">This color will generate your entire color palette</div>
              </div>
              <div className="form-group">
                <label className="form-label">Company Logo</label>
                <div
                  className="wl-logo-upload"
                  id="wlLogoUpload"
                  onClick={() => logoInputRef.current?.click()}
                >
                  <input
                    ref={logoInputRef}
                    type="file"
                    id="wlLogoInput"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      onLogoUpload(file);
                    }}
                  />
                  <div className="wl-logo-preview" id="wlLogoPreview">
                    {wlLogo ? (
                      <img src={wlLogo} alt="Logo" />
                    ) : (
                      <>
                        {DEFAULT_LOGO_MARKUP}
                        <span>Click to upload logo</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="form-hint">
                  Recommended: SVG or PNG with transparent background
                </div>
              </div>
            </div>
          </div>

          <div className="settings-section">
            <div className="settings-section-title">Generated Color Palette</div>
            <div className="wl-palette-grid" id="wlPaletteGrid">
              {palette.map((swatch) => (
                <div key={swatch.label} className="wl-palette-item">
                  <div className="wl-palette-color" style={{ background: swatch.hex }} />
                  <div className="wl-palette-info">
                    <div className="wl-palette-name">{swatch.label}</div>
                    <div className="wl-palette-hex">{swatch.hex}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="settings-section">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "var(--space-4)",
              }}
            >
              <div className="settings-section-title" style={{ margin: 0 }}>
                Design System Preview
              </div>
              <div className="wl-preview-toggle">
                <button
                  className={`wl-preview-btn ${previewTheme === "light" ? "active" : ""}`}
                  data-preview="light"
                  type="button"
                  onClick={() => setPreviewTheme("light")}
                >
                  Light
                </button>
                <button
                  className={`wl-preview-btn ${previewTheme === "dark" ? "active" : ""}`}
                  data-preview="dark"
                  type="button"
                  onClick={() => setPreviewTheme("dark")}
                >
                  Dark
                </button>
              </div>
            </div>

            <div className="wl-preview-frame" id="wlPreviewFrame" data-theme={previewTheme}>
              <div className="wl-preview-header">
                <div
                  className="wl-preview-logo"
                  id="wlPreviewLogo"
                  style={{ background: wlPrimaryColor }}
                >
                  {wlLogo ? <img src={wlLogo} alt="Logo" /> : DEFAULT_PREVIEW_LOGO_MARKUP}
                </div>
                <span className="wl-preview-brand">{organizationName || "Your Brand"}</span>
              </div>

              <div className="wl-preview-content">
                <div className="wl-preview-card">
                  <div className="wl-preview-card-title">Welcome back</div>
                  <p className="wl-preview-text">This is how your branded interface will look</p>
                  <div className="wl-preview-buttons">
                    <button
                      className="wl-preview-btn-primary"
                      style={{ background: wlPrimaryColor }}
                      type="button"
                    >
                      Primary Action
                    </button>
                    <button className="wl-preview-btn-secondary" type="button">
                      Secondary
                    </button>
                  </div>
                </div>

                <div className="wl-preview-stats">
                  <div className="wl-preview-stat">
                    <div className="wl-preview-stat-value" style={{ color: wlPrimaryColor }}>
                      128
                    </div>
                    <div className="wl-preview-stat-label">Active</div>
                  </div>
                  <div className="wl-preview-stat">
                    <div className="wl-preview-stat-value" style={{ color: wlPrimaryColor }}>
                      42
                    </div>
                    <div className="wl-preview-stat-label">Pending</div>
                  </div>
                  <div className="wl-preview-stat">
                    <div className="wl-preview-stat-value" style={{ color: wlPrimaryColor }}>
                      96%
                    </div>
                    <div className="wl-preview-stat-label">Success</div>
                  </div>
                </div>

                <div
                  className="wl-preview-alert"
                  style={{
                    background: `color-mix(in srgb, ${wlPrimaryColor} 10%, transparent)`,
                    borderColor: `color-mix(in srgb, ${wlPrimaryColor} 22%, transparent)`,
                  }}
                >
                  <span className="wl-preview-alert-icon" style={{ background: wlPrimaryColor }}>
                    ✓
                  </span>
                  <span>This is an informational alert styled with your brand colors</span>
                </div>
              </div>
            </div>
          </div>

          <div className="settings-section">
            <div className="wl-actions">
              <button className="btn btn-secondary" type="button" onClick={previewFullTheme}>
                ▶ Preview Full Theme
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => revertThemeToDefault()}>
                Revert to Hedgehox
              </button>
              <button className="btn btn-primary" type="button" onClick={() => applyThemeToStore()}>
                Apply Brand Theme
              </button>
            </div>
            <div className="form-hint" style={{ textAlign: "center", marginTop: "var(--space-3)" }}>
              Preview shows how buttons, cards, alerts, and stats will appear. Apply to update
              the entire app.
            </div>
          </div>
        </div>

        <button
          className="btn btn-primary btn-sm"
          id="settingsSaveBtn"
          disabled={!settingsDirty}
          style={{ marginTop: "var(--space-6)" }}
          type="button"
          onClick={handleSave}
        >
          Save Changes
        </button>

        {notice && (
          <div className="alert alert-info" style={{ marginTop: "var(--space-4)" }}>
            <span className="alert-icon">&#8505;</span>
            {notice}
          </div>
        )}
      </div>
    </div>
  );
}

export default PrototypeSettingsPanel;
