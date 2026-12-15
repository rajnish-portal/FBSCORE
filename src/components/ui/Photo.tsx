"use client";
import { artworkUrl } from "@/lib/artworkUrl";
import Image from "next/image";
import {useState} from "react";
import {Crown, Flag, Goal, Hexagon, Medal, Shield, Sparkles, Trophy, type LucideIcon} from "lucide-react";
import approved from "@/data/approved-competition-art.json";

// Keep recognizable navigation cues if a local badge fails to load.
const symbols: Record<string, LucideIcon> = {
  "english-premier-league": Crown,
  "fifa-world-cup": Trophy,
  "uefa-champions-league": Sparkles,
  "spanish-la-liga": Flag,
  "bundesliga": Goal,
  "italian-serie-a": Shield,
  "french-ligue-1": Hexagon,
  "uefa-europa-league": Medal,
};
const ids = new Set<string>(approved);
export function Photo({id,size=24}:{id:string;size?:number}) {
  const [failed,setFailed]=useState<string|null>(null);
  const SymbolIcon = Object.hasOwn(symbols, id) ? symbols[id] : Trophy;
  if (!ids.has(id) || !/^[a-z0-9_-]+$/i.test(id) || failed===id)
    return <SymbolIcon size={size} aria-hidden className="shrink-0 text-accent"/>;
  return <Image src={artworkUrl("/assets/competitions/" + id + ".svg")}
    className="competition-badge" alt="" width={size} height={size} unoptimized onError={()=>setFailed(id)} />;
}
