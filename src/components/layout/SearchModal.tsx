"use client";

import { Photo } from "../ui/Photo";
import Link from "@/components/ui/Link";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, Search, Shield, Shirt, Trophy, X } from "lucide-react";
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
  fixtures?: SearchItem[];
}

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

export function SearchModal({
  title,
  onClose,
  children,
  competitions = [],
  teams = [],
  players = [],
  fixtures = [],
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
      label: "Competitions",
      route: "leagues",
      Icon: Trophy,
      items: competitions.map((c) => ({ id: c.id, competitionId: c.externalId, name: c.name, info: c.country })),
    },
    {
      label: "Teams",
      route: "teams",
      Icon: Shield,
      items: teams.map((t) => ({ id: t.id, name: t.name, info: t.country, extra: t.shortName })),
    },
    {
      label: "Players",
      route: "players",
      Icon: Shirt,
      items: players.map((p) => ({ id: p.id, name: p.name, info: p.club })),
    },
    {
      label: "Matches",
      route: "matches",
      Icon: CalendarDays,
      items: fixtures.map((m) => ({ id: m.id, name: m.name, info: m.club })),
    },
  ].map(({ items, ...group }) => ({
    ...group,
    items: items
      .filter((item) =>
        normalize([item.name, item.info, "extra" in item ? item.extra : ""].join(" ")).includes(filter),
      )
      .slice(0, filter ? 12 : 4),
  }));

  return (
    <dialog
      ref={dialog}
      className="app-dialog"
      aria-label={title}
      onCancel={onClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
        }
      }}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div className="relative p-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 grid size-11 place-items-center rounded-full hover:bg-background"
        >
          <X size={18} aria-hidden />
        </button>
        {children ?? (
          <>
            <label className="search-field mr-10">
              <Search size={20} aria-hidden />
              <input
                type="search"
                aria-label="Search teams, players, competitions and matches"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search football"
              />
            </label>
            {groups.every(({ items }) => !items.length) && (
              <p className="py-6 text-sm text-muted">
                {filter ? "No results found." : "Search is unavailable."}
              </p>
            )}
            {groups.map(({ label, route, Icon, items }) =>
              items.length ? (
                <section key={route} className="mt-4">
                  <h2 className="mb-1 text-xs font-semibold text-muted">{label}</h2>
                  {items.map((item, index) => (
                    <Link
                      key={`${item.id}-${index}`}
                      href={`/${route}/${item.id}`}
                      onClick={onClose}
                      className="menu-entry"
                    >
                      {"competitionId" in item && typeof item.competitionId === "string"
                        ? <Photo id={item.competitionId} size={22} />
                        : <Icon size={16} className="shrink-0 text-muted" aria-hidden />}
                      <span className="grow">{item.name}</span>
                      <small className="max-w-[42%] text-right text-muted">{item.info}</small>
                    </Link>
                  ))}
                </section>
              ) : null,
            )}
          </>
        )}
      </div>
    </dialog>
  );
}
