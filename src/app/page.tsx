import { Suspense } from "react";
import { connection } from "next/server";
import { getOverview } from "@/lib/football";
import { HeroSection } from "@/components/home/HeroSection";
import { ScoreStrip } from "@/components/home/ScoreStrip";
import { Highlights } from "@/components/home/Highlights";
import { LoadingState } from "@/components/ui/States";
import "./dashboard.css";

async function Dashboard() {
  await connection();
  const { upcoming, live, results, competitions, players, standings, news, unavailable } = await getOverview();
  const featured = [...live, ...results].sort((a, b) =>
    Number(Boolean(b.statistics?.length)) - Number(Boolean(a.statistics?.length))
  ).concat(upcoming).slice(0, 8);
  return (
    <div className="dashboard">
      {unavailable && (
        <p className="rounded-2xl bg-white p-4 text-sm" role="status">
          Football data is temporarily unavailable. We’ll check again in a minute.
        </p>
      )}
      <HeroSection matches={featured} liveCount={live.length} today={new Date().toISOString()} />
      <ScoreStrip live={live} results={results} unavailable={unavailable} />
      <Highlights competitions={competitions} standings={standings} players={players} news={news.slice(0, 4)} />
    </div>
  );
}

export default function HomePage() {
  return <Suspense fallback={<LoadingState rows={6} />}><Dashboard /></Suspense>;
}
