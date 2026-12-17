export const series = [
  "Build your own SLM",
  "Use and adapt models",
  "Optimise and serve",
  "Deploy and operate",
  "Advanced projects",
];

export function parseCourse(files) {
  const items = [];
  Object.keys(files)
    .sort()
    .forEach((file, group) => {
      // Keep fenced code intact, including Python comments that start with a number.
      const chunks = [];
      let inCode = false;
      for (const line of files[file].split(/\r?\n/)) {
        if (line.startsWith("```")) inCode = !inCode;
        const heading = !inCode && line.match(/^# (A?\d+) (.+)$/);
        if (heading)
          chunks.push({ id: heading[1], title: heading[2], lines: [] });
        else chunks.at(-1)?.lines.push(line);
      }
      for (const { id, title, lines } of chunks) {
        const body = lines.join("\n").trim();
        const headings = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
        items.push({
          id,
          title,
          body,
          group,
          headings,
          interactive: body.includes("::architecture::"),
        });
      }
    });
  return items;
}

function normal(text) {
  return text
    .toLowerCase()
    .replace(/quantiz/g, "quantis")
    .replace(/tokeniz/g, "tokenis")
    .replace(/https?:\/\/[^)\s]+/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function search(items, query) {
  const terms = normal(query).split(" ");
  return items
    .map((item) => {
      const title = normal(item.id + " " + item.title);
      const body = normal(item.body);
      const score = terms.map((term) =>
        title.includes(term) ? 10 : body.includes(term) ? 2 : 0,
      );
      return {
        item,
        rank: score.every(Boolean) ? score.reduce((a, b) => a + b) : 0,
      };
    })
    .filter((hit) => hit.rank)
    .sort((a, b) => b.rank - a.rank)
    .map((hit) => hit.item);
}
