// Gegenprobe: Mit falschem Passwort müssen genau die Tests fehlschlagen, die ein Token brauchen.
// So ist belegt, dass die Tests Fehler wirklich melden.
import { bruLauf } from "./bru.mjs";

const mussFehlschlagen = [
  "Login mit gültigen Daten",
  "Buchung vollständig ersetzen (PUT)",
  "Nur den Preis ändern (PATCH)",
  "Buchung löschen",
  "Gelöschte Buchung ist nicht mehr lesbar",
];

const { exitCode, anfragen } = bruLauf(
  ["01-anmeldung", "02-lebenszyklus", "--env-var", "passwort=falsch"],
  "berichte/gegenprobe.json"
);
const fehlgeschlagen = anfragen.filter((a) => !a.bestanden).map((a) => a.name);
const stimmt = exitCode !== 0 && JSON.stringify(fehlgeschlagen) === JSON.stringify(mussFehlschlagen);

console.log("Fehlgeschlagen:", fehlgeschlagen);
console.log(stimmt ? "Gegenprobe erfolgreich: genau die erwarteten Tests schlagen fehl." : "Gegenprobe NICHT erfolgreich.");
process.exit(stimmt ? 0 : 1);
