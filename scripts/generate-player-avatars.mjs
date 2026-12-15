import { readFileSync } from "node:fs";
import { playerAvatar } from "../src/lib/playerAvatar.mjs";
import { csvRows, generate } from "./artwork.mjs";

const input = process.argv[2];
const records = input
  ? csvRows(input, ["Artwork ID", "Player", "Team"])
  : JSON.parse(readFileSync("src/data/major-players.json", "utf8")).players.map(
    p => [p.playerSlug + "--" + p.teamSlug, p.name, p.teamName]
  );
generate("players", records, playerAvatar, input);
