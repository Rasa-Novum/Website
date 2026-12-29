import { readFile, writeFile } from 'node:fs/promises';

const file = new URL('../src/downloads.json', import.meta.url);
const counts = JSON.parse(await readFile(file, 'utf8'));
const slugs = Object.keys(counts);

async function get(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'Rasa-Novum/Website (https://www.rasanovum.ca)' },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.json();
}

const ids = encodeURIComponent(JSON.stringify(slugs));
const projects = await get(`https://api.modrinth.com/v2/projects?ids=${ids}`);
for (const slug of slugs) {
  const modrinth = projects.find(project => project.slug === slug)?.downloads;
  const widget = await get(`https://api.cfwidget.com/minecraft/mc-mods/${slug}`);
  const curseforge = widget.downloads?.total;
  if (![modrinth, curseforge].every(value => Number.isSafeInteger(value) && value >= 0)) {
    throw new Error(`Missing download count for ${slug}`);
  }
  counts[slug] = { modrinth, curseforge };
}

await writeFile(file, JSON.stringify(counts, null, 2) + '\n');
