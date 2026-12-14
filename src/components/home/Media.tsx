"use client";

import Image from "next/image";
import { useState } from "react";
import { Newspaper, Shield, UserRound } from "lucide-react";
import { useHydrated } from "@/lib/utils/useHydrated";

interface MediaProps {
  src: string | null;
  type?: "team" | "player" | "article";
}

export function Media({ src, type = "team" }: MediaProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const Fallback = type === "article" ? Newspaper : type === "player" ? UserRound : Shield;
  return (
    <span aria-hidden className={`media media-${type}`}>
      {src && src !== failed && /^https?:\/\//i.test(src) ? (
        <Image src={src} alt="" unoptimized fill onError={() => setFailed(src)} />
      ) : <Fallback size="60%" />}
    </span>
  );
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
