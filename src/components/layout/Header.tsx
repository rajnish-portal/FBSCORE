"use client";

import Image from "next/image";
import Link from "@/components/ui/Link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Ellipsis,
  Newspaper,
  ChevronRight,
  Bell,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  House,
  Search,
  Settings,
  Shield,
  Shirt,
  Trophy,
} from "lucide-react";
import { SearchModal, type SearchItem } from "./SearchModal";
import type { Competition, Team } from "@/lib/providers/types";

const home = { href: "/", label: "Home", Icon: House };
const matches = { href: "/matches", label: "Matches", Icon: CalendarDays };
const competitionsLink = { href: "/leagues", label: "Competitions", Icon: Trophy };
const teamsLink = { href: "/teams", label: "Teams", Icon: Shield };
const playersLink = { href: "/players", label: "Players", Icon: Shirt };
const statistics = { href: "/statistics", label: "Statistics", Icon: ChartNoAxesColumnIncreasing };
const settings = { href: "/settings", label: "Settings", Icon: Settings };
const rail = [home, matches, competitionsLink, { href: "/news", label: "News", Icon: Newspaper }];
const more = [teamsLink, playersLink, statistics, settings];

interface MatchUpdate {
  id: string;
  competition: string;
  home: string;
  away: string;
  score: string;
  status: string;
}

interface HeaderProps {
  competitions: Competition[];
  teams: Team[];
  players: SearchItem[];
  updates: MatchUpdate[];
  fixtures: SearchItem[];
  unavailable: boolean;
}

export function Header({ competitions, teams, players, updates, fixtures, unavailable }: HeaderProps) {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const router = useRouter();
  const [panel, setPanel] = useState<"search" | "updates" | "more" | null>(null);
  const current = ["/results", "/upcoming"].includes(pathname) ? "/matches" : pathname;

  function isActive(href: string) {
    return current === href || current.startsWith(`${href}/`);
  }

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPanel((prev) => (prev === "search" ? null : "search"));
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_PAGES_PATH) return;
    let lastRefresh = Date.now();
    function checkForUpdates() {
      if (document.visibilityState === "visible" && Date.now() - lastRefresh >= 60_000) {
        lastRefresh = Date.now();
        router.refresh();
      }
    }
    const timer = window.setInterval(checkForUpdates, 60_000);
    document.addEventListener("visibilitychange", checkForUpdates);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", checkForUpdates);
    };
  }, [router]);

  return (
    <>
      <aside className="app-rail">
        <Link href="/" className="app-logo" aria-label="FBScore home">
          <Image
            src={(process.env.NEXT_PUBLIC_PAGES_PATH ?? "") + "/brand-icon.svg"}
            width={40}
            height={40}
            alt=""
            unoptimized
          />
        </Link>
        <nav aria-label="Primary navigation">
          {rail.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={isActive(href) ? "page" : undefined}
            >
              <i>
                <Icon size={21} aria-hidden />
              </i>
              <span>{label}</span>
            </Link>
          ))}
          <button
            aria-label="More"
            aria-haspopup="dialog"
            aria-expanded={panel === "more"}
            aria-current={more.some((item) => isActive(item.href)) ? "true" : undefined}
            onClick={() => setPanel("more")}
          >
            <i>
              <Ellipsis size={22} />
            </i>
            <span>More</span>
          </button>
        </nav>
      </aside>
      <header className="app-header">
        <Link href="/" className="brand">
          <strong>FBScore</strong>
          {current === "/" && <span>Every Match. Every Moment.</span>}
        </Link>
        <div className="app-actions">
          <button
            type="button"
            aria-label="Search"
            aria-keyshortcuts="Meta+k Control+k"
            aria-haspopup="dialog"
            onClick={() => setPanel("search")}
          >
            <Search size={19} aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Notifications"
            aria-haspopup="dialog"
            onClick={() => setPanel("updates")}
          >
            <Bell size={19} aria-hidden />
            {updates.some(({ status }) => status !== "FT") && <i className="alert-dot" />}
          </button>
        </div>
      </header>
      {panel === "more" && (
        <SearchModal title="More" onClose={() => setPanel(null)}>
          <h2 className="section-title mb-4">More</h2>
          {more.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setPanel(null)}
              className="menu-entry"
              aria-current={isActive(href) ? "page" : undefined}
            >
              <Icon size={20} />
              {label}
              <ChevronRight size={16} className="ml-auto" />
            </Link>
          ))}
        </SearchModal>
      )}
      {panel === "search" && (
        <SearchModal
          title="Search"
          onClose={() => setPanel(null)}
          competitions={competitions}
          teams={teams}
          players={players}
          fixtures={fixtures}
        />
      )}
      {panel === "updates" && (
        <SearchModal title="Notifications" onClose={() => setPanel(null)}>
          <h2 className="mb-2 text-lg font-semibold">Match updates</h2>
          {!updates.length && (
            <p className="py-6 text-sm text-muted">
              {unavailable ? "Match updates are unavailable." : "No match updates yet."}
            </p>
          )}
          {updates.map(({ id, competition, home, away, score, status }) => (
            <Link
              key={id}
              href={`/matches/${id}`}
              onClick={() => setPanel(null)}
              className="flex items-center justify-between gap-3 rounded-xl p-3 text-sm font-medium hover:bg-background"
            >
              <span>
                <small className="block text-muted">
                  {competition} · {status}
                </small>
                {home} vs {away}
              </span>
              <strong className="shrink-0 tabular-nums">{score}</strong>
            </Link>
          ))}
        </SearchModal>
      )}
    </>
  );
}
