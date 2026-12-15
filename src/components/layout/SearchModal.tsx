"use client";

import Link from "@/components/ui/Link";
import { useEffect, useRef, useState } from "react";
import { Search, Shield, Shirt, Trophy, X } from "lucide-react";
import type { Competition, Team } from "@/lib/providers/types";

export interface SearchItem {
  id: string;
  name: string;
  club: string;
}

interface ModalProps {
  title: string;
  onClose: () => void;
  children?: React.ReactNode;
  competitions?: Competition[];
  teams?: Team[];
  players?: SearchItem[];
}

const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function SearchModal({
  title, onClose, children, competitions = [], teams = [], players = [],
}: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  useEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    panel.querySelector("input")?.focus();
    return () => panel.close();
  }, []);

  const filter = normalize(query.trim());
  const groups = [
    {
      label: "Competitions", route: "leagues", Icon: Trophy,
      items: competitions.map((c) => ({ id: c.id, name: c.name, info: c.country })),
    },
    {
      label: "Teams", route: "teams", Icon: Shield,
      items: teams.map((t) => ({ id: t.id, name: t.name, info: t.country, extra: t.shortName })),
    },
    {
      label: "Players", route: "players", Icon: Shirt,
      items: players.map((p) => ({ id: p.id, name: p.name, info: p.club })),
    },
  ].map(({ items, ...group }) => ({
    ...group,
    items: items.filter((item) =>
      normalize([item.name, item.info, "extra" in item ? item.extra : ""].join(" ")).includes(filter)
    ).slice(0, filter ? 40 : 4),
  }));

  return (
    <dialog ref={dialog} className="app-dialog" aria-label={title} onCancel={onClose}
      onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); onClose(); } }}
      onClick={(e) => { if (e.target === dialog.current) onClose(); }}>
      <div className="relative p-5">
        <button type="button" onClick={onClose} aria-label="Close"
          className="absolute top-3 right-3 grid size-11 place-items-center rounded-full hover:bg-background">
          <X size={18} aria-hidden />
        </button>
        {children ?? (
          <>
            <label className="mr-10 flex items-center gap-3 border-b border-border pb-4">
              <Search size={20} aria-hidden />
              <input type="search" aria-label="Search teams, players and competitions" value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Teams, players, competitions" className="min-w-0 grow text-base" />
            </label>
            {groups.every(({ items }) => !items.length) && (
              <p className="py-6 text-sm text-muted">{filter ? "No results found." : "Search is unavailable."}</p>
            )}
            {groups.map(({ label, route, Icon, items }) => items.length ? (
              <section key={route} className="mt-4">
                <h2 className="mb-1 text-xs font-semibold text-muted">{label}</h2>
                {items.map(({ id, name, info }, index) => (
                  <Link key={`${id}-${index}`} href={`/${route}/${id}`} onClick={onClose}
                    className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm hover:bg-background">
                    <Icon size={16} className="shrink-0 text-muted" aria-hidden />
                    <span className="grow">{name}</span>
                    <small className="text-right text-muted">{info}</small>
                  </Link>
                ))}
              </section>
            ) : null)}
          </>
        )}
      </div>
    </dialog>
  );
}
