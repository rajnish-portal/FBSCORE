import { SeasonStats } from "../SeasonStats";
import Link from "../ui/Link";
import { Banner, Metrics } from "../ui/Directory";
import { Media, TeamBadge, PlayerAvatar } from "../home/Media";
import type { Player } from "@/lib/publicFootball";

export function PlayerView({ p }: { p: Player }) {
  return (
    <article className="directory">
      <Banner title={p.name} subtitle={[p.position, p.nationality, p.team.name].filter(Boolean).join(" · ")}>
        <PlayerAvatar name={p.name} club={p.team.externalId} id={p.artworkId} />
      </Banner>
      <small className="avatar-note">Illustrative avatar · FBScore Studio</small>
      <div className="entity-grid">
        <Link href={"/teams/" + p.team.id} className="entity">
          <TeamBadge id={p.team.externalId} />
          <div>
            <small>Current team</small>
            <strong>{p.team.name} ↗</strong>
          </div>
        </Link>
        <Link href={"/leagues/" + p.competition.id} className="entity">
          <Media id={p.competition.externalId} />
          <div>
            <small>Competition</small>
            <strong>{p.competition.name} ↗</strong>
          </div>
        </Link>
      </div>
      <section className="panel">
        <h2>Season statistics</h2>
        <SeasonStats league={p.competition.externalId} player={p.name}><small>{p.season}</small><Metrics
          values={{
            Goals: p.goals,
            Assists: p.assists,
            Appearances: p.appearances,
            Minutes: p.minutes,
            "Yellow cards": p.yellow,
            "Red cards": p.red,
          }}
        /></SeasonStats>
      </section>
    </article>
  );
}
