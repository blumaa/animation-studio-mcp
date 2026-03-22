import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

type KnowledgeSection = {
  heading: string;
  content: string;
  file: string;
};

const knowledgeCache = new Map<string, KnowledgeSection[]>();

async function loadKnowledgeDir(dirPath: string): Promise<KnowledgeSection[]> {
  if (knowledgeCache.has(dirPath)) {
    return knowledgeCache.get(dirPath)!;
  }

  const sections: KnowledgeSection[] = [];

  let files: string[];
  try {
    files = await readdir(dirPath);
  } catch {
    return [];
  }

  for (const file of files) {
    if (!file.endsWith(".md")) continue;

    const filePath = join(dirPath, file);
    const content = await readFile(filePath, "utf-8");

    // Split by ## headings
    const parts = content.split(/^## /m);

    // First part before any ## heading (may contain frontmatter or intro)
    if (parts[0].trim()) {
      const lines = parts[0].trim().split("\n");
      // Use first # heading or filename as heading
      const h1Match = lines.find((l) => l.startsWith("# "));
      sections.push({
        heading: h1Match ? h1Match.replace(/^# /, "") : file.replace(".md", ""),
        content: parts[0].trim(),
        file,
      });
    }

    // Remaining parts are ## sections
    for (let i = 1; i < parts.length; i++) {
      const lines = parts[i].split("\n");
      const heading = lines[0].trim();
      const body = lines.slice(1).join("\n").trim();
      sections.push({
        heading,
        content: `## ${heading}\n\n${body}`,
        file,
      });
    }
  }

  knowledgeCache.set(dirPath, sections);
  return sections;
}

function scoreSections(
  sections: KnowledgeSection[],
  query: string,
  topic?: string
): KnowledgeSection[] {
  const queryTerms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 1);

  const scored = sections.map((section) => {
    const headingLower = section.heading.toLowerCase();
    const contentLower = section.content.toLowerCase();
    const fileLower = section.file.toLowerCase();

    let score = 0;

    for (const term of queryTerms) {
      // Heading match is strongest
      if (headingLower.includes(term)) score += 10;
      // File name match is strong
      if (fileLower.includes(term)) score += 5;
      // Content match
      if (contentLower.includes(term)) score += 2;
      // Exact phrase in heading
      if (headingLower.includes(query.toLowerCase())) score += 15;
    }

    // Topic filter boost
    if (topic) {
      const topicLower = topic.toLowerCase();
      if (fileLower.includes(topicLower)) score += 8;
      if (headingLower.includes(topicLower)) score += 5;
    }

    return { section, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((s) => s.section);
}

export async function queryKnowledge(
  knowledgeDir: string,
  query: string,
  topic?: string
): Promise<string> {
  const sections = await loadKnowledgeDir(knowledgeDir);

  if (sections.length === 0) {
    return `No knowledge files found in ${knowledgeDir}`;
  }

  const results = scoreSections(sections, query, topic);

  if (results.length === 0) {
    // Return available topics as a hint
    const headings = [...new Set(sections.map((s) => s.heading))];
    return `No results for "${query}". Available topics:\n${headings.map((h) => `- ${h}`).join("\n")}`;
  }

  return results.map((s) => s.content).join("\n\n---\n\n");
}

export function clearKnowledgeCache(): void {
  knowledgeCache.clear();
}
