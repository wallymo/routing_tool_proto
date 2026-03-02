import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      /* --------------------------------------------------------
         HEDGEHOX COLORS
         All values reference CSS custom properties so they
         automatically respond to [data-theme] changes.
         -------------------------------------------------------- */
      colors: {
        /* Backgrounds */
        "bg-deep": "var(--bg-deep)",
        "bg-base": "var(--bg-base)",
        "bg-surface": "var(--bg-surface)",
        "bg-card-hx": "var(--bg-card)",
        "bg-elevated": "var(--bg-elevated)",
        "bg-overlay": "var(--bg-overlay)",
        "bg-inset": "var(--bg-inset)",

        /* Borders */
        "border-subtle": "var(--border-subtle)",
        "border-default-hx": "var(--border-default)",
        "border-strong": "var(--border-strong)",
        "border-focus": "var(--border-focus)",

        /* Text */
        "text-primary-hx": "var(--text-primary)",
        "text-secondary-hx": "var(--text-secondary)",
        "text-body": "var(--text-body)",
        "text-tertiary": "var(--text-tertiary)",
        "text-muted-hx": "var(--text-muted)",
        "text-kicker": "var(--text-kicker)",
        "text-disabled": "var(--text-disabled)",

        /* Accent (teal) */
        "accent-hx": {
          DEFAULT: "var(--accent)",
          hover: "var(--accent-hover)",
          pressed: "var(--accent-pressed)",
          subtle: "var(--accent-subtle)",
          muted: "var(--accent-muted)",
        },

        /* Cyan */
        cyan: {
          vivid: "var(--cyan-vivid)",
          mid: "var(--cyan-mid)",
          muted: "var(--cyan-muted)",
          glow: "var(--cyan-glow)",
          subtle: "var(--cyan-subtle)",
        },

        /* Amber */
        amber: {
          DEFAULT: "var(--amber)",
          light: "var(--amber-light)",
          glow: "var(--amber-glow)",
          subtle: "var(--amber-subtle)",
        },

        /* Semantic: Success */
        success: {
          DEFAULT: "var(--success)",
          subtle: "var(--success-subtle)",
          text: "var(--success-text)",
        },

        /* Semantic: Warning */
        warning: {
          DEFAULT: "var(--warning)",
          subtle: "var(--warning-subtle)",
          text: "var(--warning-text)",
        },

        /* Semantic: Error */
        error: {
          DEFAULT: "var(--error)",
          subtle: "var(--error-subtle)",
          text: "var(--error-text)",
        },

        /* Semantic: Info */
        info: {
          DEFAULT: "var(--info)",
          subtle: "var(--info-subtle)",
          text: "var(--info-text)",
        },

        /* Chrome */
        "sidebar-bg": "var(--sidebar-bg)",
        "topbar-bg": "var(--topbar-bg)",
      },

      /* --------------------------------------------------------
         FONTS
         -------------------------------------------------------- */
      fontFamily: {
        display: "var(--font-display)",
        sans: "var(--font-sans)",
        body: "var(--font-body)",
        mono: "var(--font-mono)",
      },

      /* --------------------------------------------------------
         BORDER RADIUS
         -------------------------------------------------------- */
      borderRadius: {
        "hx-sm": "var(--radius-sm)",
        "hx-md": "var(--radius-md)",
        "hx-lg": "var(--radius-lg)",
        "hx-xl": "var(--radius-xl)",
        "hx-2xl": "var(--radius-2xl)",
        "hx-pill": "var(--radius-pill)",
      },

      /* --------------------------------------------------------
         BOX SHADOW
         -------------------------------------------------------- */
      boxShadow: {
        "hx-sm": "var(--shadow-sm)",
        "hx-md": "var(--shadow-md)",
        "hx-lg": "var(--shadow-lg)",
        "hx-glow": "var(--shadow-glow)",
      },

      /* --------------------------------------------------------
         SPACING (4px base scale)
         -------------------------------------------------------- */
      spacing: {
        "hx-1": "var(--space-1)",   /*  4px */
        "hx-2": "var(--space-2)",   /*  8px */
        "hx-3": "var(--space-3)",   /* 12px */
        "hx-4": "var(--space-4)",   /* 16px */
        "hx-5": "var(--space-5)",   /* 20px */
        "hx-6": "var(--space-6)",   /* 24px */
        "hx-7": "var(--space-7)",   /* 32px */
        "hx-8": "var(--space-8)",   /* 40px */
        "hx-9": "var(--space-9)",   /* 48px */
        "hx-10": "var(--space-10)", /* 64px */
        "hx-11": "var(--space-11)", /* 80px */
        "hx-12": "var(--space-12)", /* 96px */
      },
    },
  },
  plugins: [],
};

export default config;
