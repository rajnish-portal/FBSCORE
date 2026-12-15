import {NavigationView} from "@/components/views/NavigationView";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/jetbrains-mono/700.css";
import "./globals.css";
import "./dashboard.css";
import "./pages.css";
import { SportScoreAttribution } from "@/components/ui/SportScoreAttribution";
import { getOverview } from "@/lib/football";

export const metadata: Metadata = {
  title: "FBScore · Live football scores and fixtures",
  description:
    "Follow football scores, fixtures, results, league tables, player statistics and news on FBScore.",
};

async function Navigation() {
  await connection();
  return <NavigationView data={await getOverview()} />;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="antialiased">
      <body>
        <a className="skip-link" href="#content">Skip to content</a>
        <div className="app-frame">
          <Suspense fallback={<div className="app-header" aria-label="Loading navigation" />}>
            <Navigation />
          </Suspense>
          <main id="content">{children}</main>
          <footer className="app-footer">
            <span>FBScore · All times local</span>
            <SportScoreAttribution />
          </footer>
        </div>
      </body>
    </html>
  );
}
