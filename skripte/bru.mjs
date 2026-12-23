// Startet die Bruno-CLI im Ordner "collection" und liest den JSON-Bericht ein.
import { spawnSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

export function bruLauf(argumente, bericht) {
  const berichtPfad = resolve(bericht);
  const start = Date.now();
  const lauf = spawnSync(
    process.execPath,
    [resolve("node_modules/@usebruno/cli/bin/bru.js"), "run", ...argumente, "--env", "demo", "--reporter-json", berichtPfad],
    { cwd: "collection", encoding: "utf8" }
  );
  // Nie einen alten Bericht auswerten
  if (statSync(berichtPfad).mtimeMs < start) throw new Error(`Kein neuer Bericht:\n${lauf.stdout}${lauf.stderr}`);

  const ergebnisse = JSON.parse(readFileSync(berichtPfad, "utf8")).flatMap((durchlauf) => durchlauf.results);
  return {
    exitCode: lauf.status,
    anfragen: ergebnisse.map((e) => ({
      name: e.name,
      status: e.response?.status,
      bestanden: e.testResults.length > 0 && e.testResults.every((t) => t.status === "pass"),
    })),
  };
}
