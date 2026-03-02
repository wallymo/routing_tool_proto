import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/providers/store-provider";

export const metadata: Metadata = {
  title: "Hedgehox — Routing Prototype",
  description: "PM-first proofing and routing tool for pharma workflows",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body
        className="antialiased"
        style={{
          fontFamily: "var(--font-sans)",
          background: "var(--bg-base)",
          color: "var(--text-secondary)",
        }}
      >
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
