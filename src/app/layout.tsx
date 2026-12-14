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
import { Header } from "@/components/layout/Header";
import { SportScoreAttribution } from "@/components/ui/SportScoreAttribution";
import { getOverview } from "@/lib/football";

export const metadata: Metadata = {
  title: "FBScore · Live football scores and fixtures",
  description:
    "Follow football scores, fixtures, results, league tables, player statistics and news on FBScore.",
};

async function Navigation() {
  await connection();
  const { competitions, teams, players, live, results, unavailable } = await getOverview();
  return (
    <Header
      competitions={competitions}
      teams={teams}
      players={players.map(({ id, name, team }) => ({ id, name, club: team.name }))}
      updates={[...live, ...results].slice(0, 6).map((match) => ({
        id: match.id,
        competition: match.competition.name,
        home: match.homeTeam.name,
        away: match.awayTeam.name,
        score: `${match.homeScore ?? "–"} – ${match.awayScore ?? "–"}`,
        status: match.status === "LIVE" && match.minute != null ? `${match.minute}′` : match.status,
      }))}
      unavailable={unavailable}
    />
  );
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
