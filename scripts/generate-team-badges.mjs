import { readFileSync } from "node:fs";
import { teamBadge } from "../src/lib/teamBadge.mjs";
import { csvRows, generate } from "./artwork.mjs";

function snapshotTeams() {
  const load = name => JSON.parse(readFileSync("src/data/major-" + name + ".json", "utf8"));
  const teams = new Map();
  for (const { teams: clubs } of load("leagues").entries) {
    for (const club of clubs) teams.set(club.externalId, club.name);
  }
  for (const match of load("fixtures").matches) {
    for (const side of ["home", "away"]) {
      const id = match[side + "Slug"];
      if (!teams.has(id)) teams.set(id, match[side]);
    }
  }
  for (const p of load("players").players) {
    if (!teams.has(p.teamSlug)) teams.set(p.teamSlug, p.teamName);
  }
  return [...teams];
}

const input = process.argv[2];
const rows = input ? csvRows(input, ["Artwork ID", "Team"]) : snapshotTeams();
generate("teams", rows.map(([id, team]) => [id, undefined, team]), teamBadge, input);
