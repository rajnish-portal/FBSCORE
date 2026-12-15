import { readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";


// Accept spreadsheet exports with a BOM, escaped quotes, commas and CRLF.
export function csvRows(file, fields) {
  const text = readFileSync(file, "utf8");
  const rows = [];
  let row = [], value = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { value += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && (c === "," || c === "\n" || c === "\r")) {
      row.push(value.trim());
      value = "";
      if (c !== ",") {
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else value += c;
  }
  if (quoted) throw Error("Unclosed CSV field");
  if (row.length || value) rows.push([...row, value.trim()]);
  const [header = [], ...data] = rows;
  const columns = fields.map(name => header.indexOf(name));
  if (columns.includes(-1)) throw Error("Expected columns: " + fields.join(", "));
  return data.map(fields => columns.map(i => fields[i]));
}

export function generate(kind, records, render, input) {
  const folder = resolve("public/assets", kind);
  // Studio exports have a src (and a compact version for teams). Keep those
  // hand-picked designs even when a player drops out of the latest rankings.
  const index = resolve(folder, "mapping.json");
  const existing = existsSync(index) ? JSON.parse(readFileSync(index, "utf8")) : {};
  const mapping = Object.create(null);
  for (const [id, asset] of Object.entries(existing)) {
    if (!asset.src) continue;
    if (asset.src !== `/assets/${kind}/${id}.svg` || !existsSync(resolve(folder, id + ".svg")))
      throw Error("Missing Studio artwork for " + id);
    if (kind === "teams" && (asset.compact !== "/assets/teams/compact/" + id + ".svg" ||
        !existsSync(resolve(folder, "compact", id + ".svg"))))
      throw Error("Missing compact team badge for " + id);
    mapping[id] = asset;
  }
  // Never let an incomplete checkout silently replace the curated Studio sets.
  const baseline = {players: 1102, teams: 1118};
  if (!input && Object.keys(mapping).length < baseline[kind]) {
    throw Error("Incomplete Studio " + kind + " collection. Restore public/assets/" + kind +
      " with its mapping.json and SVG files before building.");
  }
  const drawings = new Map();
  const hashes = new Set();
  for (const [id, player, team] of records) {
    if (!id || !/^[a-z0-9][a-z0-9_-]{0,179}$/i.test(id) || (kind === "players" && !player) || !team)
      throw Error("Missing player/team or unsafe artwork ID: " + id);
    if (mapping[id]) {
      if (input && (mapping[id].player !== player || mapping[id].team !== team))
        throw Error("Conflicting CSV rows for " + id);
      continue;
    }
    const file = id + ".svg";
    const svg = render(id);
    const hash = createHash("sha256").update(svg).digest("hex");
    if (hashes.has(hash)) throw Error("Duplicate artwork detected at " + id);
    if (drawings.has(file.toLowerCase())) throw Error("Conflicting file names at " + id);
    hashes.add(hash);
    drawings.set(file.toLowerCase(), {file, svg});
    mapping[id] = {player, team, file};
  }
  if (!records.length) throw Error("No artwork records found");
  mkdirSync(folder, {recursive: true});
  function save(file, contents) {
    const path = resolve(folder, file);
    if (!existsSync(path) || readFileSync(path, "utf8") !== contents) writeFileSync(path, contents);
  }
  for (const {file, svg} of drawings.values()) save(file, svg);
  const sorted = Object.fromEntries(Object.keys(mapping).sort().map(id => [id, mapping[id]]));
  if (drawings.size) save("mapping.json", JSON.stringify(sorted, null, 2) + "\n");
  console.log(kind, Object.keys(mapping).length, "indexed,", drawings.size, "generated outside Studio");
}
