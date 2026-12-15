import Link from "../ui/Link";
import { Banner, Metrics } from "../ui/Directory";
import { Media } from "../home/Media";
import type { Player } from "@/lib/publicFootball";

export function PlayerView({ p }: { p: Player }) {
  return (
    <article className="directory">
      <Banner title={p.name} subtitle={[p.position, p.nationality, p.team.name].filter(Boolean).join(" · ")}>
        <Media src={p.photo} type="player" />
      </Banner>
      <div className="entity-grid">
        <Link href={"/teams/" + p.team.id} className="entity">
          <Media src={p.team.logoUrl} />
          <div>
            <small>Team</small>
            <strong>{p.team.name} ↗</strong>
          </div>
        </Link>
        <Link href={"/leagues/" + p.competition.id} className="entity">
          <Media src={p.competition.logoUrl} />
          <div>
            <small>Competition</small>
            <strong>{p.competition.name} ↗</strong>
          </div>
        </Link>
      </div>
      <section className="panel">
        <h2>Season statistics · {p.season}</h2>
        <Metrics
          values={{
            Goals: p.goals,
            Assists: p.assists,
            Appearances: p.appearances,
            Minutes: p.minutes,
            "Yellow cards": p.yellow,
            "Red cards": p.red,
          }}
        />
      </section>
    </article>
  );
}
