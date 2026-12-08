/** Palabras de los nombres que delatan de qué región es un animal («africano», «de Sumatra», «europeo»…). */

export type Region = "chile" | "sudamerica" | "africa" | "asia-oceania" | "norte";

function plain(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/** Palabras del nombre que delatan de dónde es el animal. */
const CUES: [RegExp, Region[]][] = [
  [/\bchilen[oa]\b|\bjuan fernandez\b|\barica\b/, ["chile"]],
  [/\bandin[oa]\b|\bpatagoni(c[oa]|a)\b|\bmagallan|\baustral\b|\bpuna\b/, ["chile", "sudamerica"]],
  [/\bargentin|\bperuan|\bbrasile|\bamazon|\bgalapagos\b|\bchaco\b|\bpampa|\borinoco\b|\bneotropical\b|\bcentroamerican/, ["sudamerica"]],
  [/\bafrican|\bnilo\b|\betiope\b|\bdel cabo\b|\bmadagascar\b/, ["africa"]],
  [
    /\basiatic|\bchin[oa]\b|\bjapones|\bindi[oa]\b|\bmalay|\bsumatra\b|\bjava\b|\bborneo\b|\bbengala\b|\bamur\b|\bmongolia\b|\btasmania\b|\baustralian|\bganges\b|\btibetan|\bkomodo\b/,
    ["asia-oceania"],
  ],
  [/\beurope|\biberic|\bcanadiense\b|\bcalifornia\b|\bartic|\balpin|\bboreal\b|\bnorteamerican|\brocosas\b|\bpolar\b/, ["norte"]],
  [/\bamerican[oa]\b/, ["norte", "sudamerica"]],
];

/** Regiones que sugiere el nombre, o undefined si el nombre no dice nada del origen. */
export function cueRegions(name: string): Set<Region> | undefined {
  const text = plain(name);
  const found = CUES.filter(([re]) => re.test(text)).flatMap(([, regions]) => regions);
  return found.length > 0 ? new Set(found) : undefined;
}

