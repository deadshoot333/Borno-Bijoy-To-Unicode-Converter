import conversionMaps from "@/data/conversion-maps.json";

export type ConversionDirection = "bijoy-to-unicode" | "unicode-to-bijoy";

const bijoyMap = conversionMaps.map;
const preMapEntries = Object.entries(conversionMaps.preMap);
const bijoyEntries = Object.entries(bijoyMap);

const preMapSources = new Map<string, string>();
for (const [source, intermediate] of preMapEntries) {
  if (!preMapSources.has(intermediate)) {
    preMapSources.set(intermediate, source);
  }
}

const reverseEntries = bijoyEntries
  .map(([bijoy, unicode]) => [
    unicode,
    preMapSources.get(bijoy) ?? bijoy,
  ] as const)
  .sort(([first], [second]) => second.length - first.length);
const reverseEntriesByFirstCharacter = new Map<
  string,
  (typeof reverseEntries)[number][]
>();

for (const entry of reverseEntries) {
  const firstCharacter = [...entry[0]][0];
  const entries = reverseEntriesByFirstCharacter.get(firstCharacter) ?? [];
  entries.push(entry);
  reverseEntriesByFirstCharacter.set(firstCharacter, entries);
}

const bijoyPreKars = new Set(["w", "‡", "†", "‰", "ˆ"]);
const bijoyFolas = new Set(["¨", "«"]);
const unicodeConsonants = new Set([..."কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহড়ঢ়য়ৎ"]);

function rearrangeBijoyText(text: string): string {
  const segments = text.split("\t").filter(Boolean);

  for (let index = 0; index < segments.length; index += 1) {
    if (segments[index] === "›" && index + 1 < segments.length) {
      segments[index] += segments[index + 1];
      segments.splice(index + 1, 1);
    }
  }

  for (let index = 0; index < segments.length; index += 1) {
    if (segments[index] === "‡" || segments[index] === "†") {
      if (
        index + 2 < segments.length &&
        (segments[index + 2] === "v" || segments[index + 2] === "Š")
      ) {
        [segments[index], segments[index + 1]] = [
          segments[index + 1],
          segments[index],
        ];
        index += 2;
      } else {
        let distance = 1;
        if (index + 2 < segments.length) {
          if (segments[index + 2] === "©") {
            [segments[index], segments[index + 2]] = [
              segments[index + 2],
              segments[index],
            ];
            index += 3;
            continue;
          }
          if (bijoyFolas.has(segments[index + distance + 1])) {
            distance += 1;
          }
        }

        for (let offset = 0; offset < distance; offset += 1) {
          [segments[index + offset], segments[index + offset + 1]] = [
            segments[index + offset + 1],
            segments[index + offset],
          ];
        }
        index += distance;
      }
    } else if (
      bijoyPreKars.has(segments[index]) &&
      index < segments.length - 1
    ) {
      let distance = 1;
      if (index + 2 < segments.length) {
        if (segments[index + 2] === "©") {
          [segments[index], segments[index + 2]] = [
            segments[index + 2],
            segments[index],
          ];
          index += 3;
          continue;
        }
        if (bijoyFolas.has(segments[index + distance + 1])) {
          distance += 1;
        }
      }

      for (let offset = 0; offset < distance; offset += 1) {
        [segments[index + offset], segments[index + offset + 1]] = [
          segments[index + offset + 1],
          segments[index + offset],
        ];
      }
      index += distance;
    } else if (segments[index] === "©") {
      if (index > 0 && bijoyFolas.has(segments[index - 1])) {
        if (index >= 2) {
          [segments[index], segments[index - 2]] = [
            segments[index - 2],
            segments[index],
          ];
        }
      }
      if (index > 0) {
        [segments[index], segments[index - 1]] = [
          segments[index - 1],
          segments[index],
        ];
      }
    }
  }

  return segments.join("");
}

function findClusterStart(
  tokens: { source: string; unicode: string }[],
  end: number,
): number {
  let start = end - 1;
  if (
    tokens[start]?.unicode.startsWith("্") &&
    start > 0 &&
    unicodeConsonants.has(tokens[start - 1].unicode[0])
  ) {
    start -= 1;
  } else if (!unicodeConsonants.has(tokens[start]?.unicode[0])) {
    return end;
  }

  while (
    start >= 2 &&
    tokens[start - 1].unicode.startsWith("্") &&
    unicodeConsonants.has(tokens[start - 2].unicode[0])
  ) {
    start -= 2;
  }
  return start;
}

export function convertBijoyToUnicode(input: string): string {
  let text = input.replace(/([.,!?();:-])/g, "\t$1");
  text = text.replace(/[\r\t\f\v ]{2,}/g, " ");
  text = text.replace(/\n/g, "\t\n");

  for (const [before, after] of preMapEntries) {
    text = text.split(before).join(after);
  }

  for (const [bijoy] of bijoyEntries) {
    text = text.split(bijoy).join(`\t${bijoy}`);
  }

  text = rearrangeBijoyText(text.trim());
  for (const [bijoy, unicode] of bijoyEntries) {
    text = text.split(bijoy).join(unicode);
  }
  return text.trim().replaceAll("ৌ", "ৌ");
}

export function convertUnicodeToBijoy(input: string): string {
  const tokens: { source: string; unicode: string }[] = [];
  for (let index = 0; index < input.length; ) {
    if (input.startsWith("ৌ", index)) {
      tokens.push({ source: "‡Š", unicode: "ৌ" });
      index += 1;
      continue;
    }

    const firstCharacter = String.fromCodePoint(input.codePointAt(index)!);
    const match = reverseEntriesByFirstCharacter
      .get(firstCharacter)
      ?.find(([unicode]) => input.startsWith(unicode, index));
    if (match) {
      tokens.push({ source: match[1], unicode: match[0] });
      index += match[0].length;
    } else {
      const character = String.fromCodePoint(input.codePointAt(index)!);
      tokens.push({ source: character, unicode: character });
      index += character.length;
    }
  }

  for (let index = 0; index < tokens.length; index += 1) {
    if (
      tokens[index].unicode === "র্" &&
      index + 1 < tokens.length &&
      unicodeConsonants.has(tokens[index + 1].unicode[0])
    ) {
      const [reph] = tokens.splice(index, 1);
      tokens.splice(index + 1, 0, reph);
      index += 1;
    }
  }

  for (let index = 0; index < tokens.length; index += 1) {
    if (
      (tokens[index].source === "‡v" || tokens[index].source === "‡Š") &&
      index > 0
    ) {
      const clusterStart = findClusterStart(tokens, index);
      if (clusterStart < index) {
        const cluster = tokens.splice(clusterStart, index - clusterStart + 1);
        const vowel = cluster.pop()!;
        const finalKar =
          vowel.source === "‡v"
            ? { source: "v", unicode: "া" }
            : { source: "Š", unicode: "ৗ" };
        tokens.splice(
          clusterStart,
          0,
          { source: "‡", unicode: "ে" },
          ...cluster,
          finalKar,
        );
        index = clusterStart + cluster.length + 1;
      }
      continue;
    }

    if (
      !bijoyPreKars.has(tokens[index].source) ||
      index === 0
    ) {
      continue;
    }

    const clusterStart = findClusterStart(tokens, index);
    if (clusterStart < index) {
      const [preKar] = tokens.splice(index, 1);
      tokens.splice(clusterStart, 0, preKar);
      index = clusterStart;
    }
  }

  return tokens.map(({ source }) => source).join("");
}
