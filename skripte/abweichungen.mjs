// Prüft die bekannten Abweichungen: Jeder Test muss noch fehlschlagen, und zwar mit dem bekannten Status.
// Ändert sich das Verhalten der API, schlägt dieses Skript fehl und die Liste im README muss angepasst werden.
import { bruLauf } from "./bru.mjs";

const bekannt = { "A-01": 500, "A-02": 200, "A-03": 200, "A-04": 200, "A-05": 200 };

const { anfragen } = bruLauf(["05-bekannte-abweichungen"], "berichte/abweichungen.json");
let fehler = 0;

for (const [nummer, status] of Object.entries(bekannt)) {
  const anfrage = anfragen.find((a) => a.name.startsWith(nummer));
  const unveraendert = anfrage && !anfrage.bestanden && anfrage.status === status;
  if (!unveraendert) fehler++;
  console.log(`${unveraendert ? "unverändert" : "GEÄNDERT   "}  ${anfrage?.name ?? nummer}: Status ${anfrage?.status}`);
}
if (anfragen.length !== Object.keys(bekannt).length) {
  console.log("Anzahl der Tests passt nicht zur Liste der bekannten Abweichungen.");
  fehler++;
}
process.exit(fehler ? 1 : 0);
