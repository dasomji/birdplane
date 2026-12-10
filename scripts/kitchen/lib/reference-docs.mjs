import { readdirSync } from "node:fs";
import { join } from "node:path";

// Daniel's decision 3, 2026-12-10: "Upstream-Teil abgrenzen".
// Keep the kitchen checker unchanged and pass explicit Birdplane-owned documents.
// docs/linting.md and docs/upstream/ contain inherited Plane content; work plans
// are excluded by the kitchen contract. Discover new owned docs too, so adding a
// guide outside today's folders cannot silently bypass reference checking.
export function referenceDocs(root) {
  const owned = [
    "AGENTS.md",
    "GLOSSARY.md",
    "README.md",
    "BIRDPLANE.md",
    "deployments/birdplane",
    "apps/mcp/README.md",
    "apps/mcp/sikku/skills/plane-project-management/SKILL.md",
    "apps/api/plane/utils/filters/README.md",
  ];
  const visit = (directory) => {
    for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
      const path = `${directory}/${entry.name}`;
      if (["docs/linting.md", "docs/upstream", "docs/work"].includes(path)) continue;
      if (entry.isDirectory()) visit(path);
      else if (entry.isFile() && path.endsWith(".md")) owned.push(path);
    }
  };
  visit("docs");
  return owned.toSorted();
}
