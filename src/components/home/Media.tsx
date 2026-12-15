"use client";

import Image from "next/image";
import { useState } from "react";
import teams from "../../../public/assets/teams/mapping.json";
import players from "../../../public/assets/players/mapping.json";
import { Photo } from "../ui/Photo";
import { useHydrated } from "@/lib/utils/useHydrated";

export function Media({id}: {id:string}) {
  return <span aria-hidden className="media media-team"><Photo id={id} /></span>;
}

export function MatchDate({ date, format = "date" }: {
  date: string;
  format?: "date" | "time" | "full";
}) {
  const hydrated = useHydrated();
  const options: Intl.DateTimeFormatOptions = format === "time"
    ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }
    : { day: "numeric", month: format === "full" ? "long" : "short",
        weekday: format === "full" ? "long" : undefined };
  const value = new Date(date);
  if (Number.isNaN(value.valueOf())) return null;
  return <time dateTime={date}>{new Intl.DateTimeFormat("en-GB", {
    ...options, timeZone: hydrated ? undefined : "UTC",
  }).format(value)}</time>;
}

type BadgeProps = {
  id: string;
  size?: number;
  full?: boolean;
  side?: "home" | "away" | "default";
};

type Asset = { src?: string; compact?: string; file?: string };
const artwork: Record<"teams" | "players", Record<string, Asset>> = { teams, players };

function Artwork({ id, kind, size, full, side = "default" }: BadgeProps & { kind: "teams" | "players" }) {
  const [failed, setFailed] = useState<string | null>(null);
  const entry = artwork[kind][id];
  const badge = kind === "teams";
  const path = (!full && entry?.compact) || entry?.src ||
    (entry?.file ? "/assets/" + kind + "/" + entry.file : null);
  const src = path && path !== failed ? path : badge ? "/assets/fallback/teams/" + side + ".svg" : "/assets/fallback/players/silhouette.svg";
  const label = badge ? "Unofficial FBScore crest" : "Illustrative football avatar";
  return (
    <span className={badge ? "media media-team" : "media media-player"}
      style={size ? { width: size, height: size } : undefined} title={label}>
      <Image src={(process.env.NEXT_PUBLIC_PAGES_PATH ?? "") + src} alt={label}
        unoptimized fill onError={() => setFailed(path)} />
    </span>
  );
}

export function PlayerAvatar({ id, size }: { id: string; size?: number }) {
  return <Artwork id={id} size={size} kind="players" />;
}

export function TeamBadge(props: BadgeProps) {
  return <Artwork {...props} kind="teams" />;
}
