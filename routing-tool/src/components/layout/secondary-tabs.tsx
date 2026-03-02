"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface TabItem {
  label: string;
  href: string;
}

export function SecondaryTabs({ tabs }: { tabs: TabItem[] }) {
  const pathname = usePathname();
  const activeHref = tabs.reduce<string | null>((bestMatch, tab) => {
    const matches =
      pathname === tab.href || pathname.startsWith(`${tab.href}/`);
    if (!matches) return bestMatch;
    if (!bestMatch) return tab.href;
    return tab.href.length > bestMatch.length ? tab.href : bestMatch;
  }, null);

  return (
    <div
      className="flex gap-0 overflow-x-auto"
      style={{ borderBottom: "1px solid var(--border-subtle)" }}
    >
      {tabs.map((tab) => {
        const isActive = activeHref === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className="text-sm font-medium px-5 py-2.5 whitespace-nowrap transition-colors relative no-underline"
            style={{
              color: isActive ? "var(--text-primary)" : "var(--text-muted)",
              borderBottom: isActive
                ? "2px solid var(--accent)"
                : "2px solid transparent",
            }}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
