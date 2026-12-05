import { activeProjects } from "./resume";

// Presentation is independent of factual completion status in resume.ts.
export type GalleryEntry =
  | {
      mode: "featured" | "study";
      slug: string;
      displayLines?: [string, string];
    }
  | { mode: "upcoming"; label: string; note: string };

// Add featured works here. All remaining projects automatically enter the index.
const featuredEntries: GalleryEntry[] = [
  {
    mode: "featured",
    slug: "classic-sponza-urp",
    displayLines: ["Classic", "Sponza."],
  },
  {
    mode: "featured",
    slug: "ntc-texture-compression",
    displayLines: ["NTC", "Materials."],
  },
  {
    mode: "featured",
    slug: "sdf-baker",
    displayLines: ["Heat", "Method."],
  },
];
const featuredSlugs = new Set(
  featuredEntries.flatMap((entry) =>
    entry.mode === "featured" ? [entry.slug] : [],
  ),
);
export function getPortfolioHref(slug: string) {
  if (slug === "anfield-3dgs") return "/anfield/";
  if (!featuredSlugs.has(slug)) return "/portfolio/#research";
  return `/portfolio/#${slug === "classic-sponza-urp" ? "portfolio" : slug}`;
}
export const galleryEntries: GalleryEntry[] = [
  ...featuredEntries,
  ...activeProjects
    .filter((project) => project.slug !== "anfield-3dgs" && !featuredSlugs.has(project.slug))
    .map((project) => ({ mode: "study" as const, slug: project.slug })),
  { mode: "upcoming", label: "UE5 渲染与大世界地形工具链", note: "工程整理中" },
];
export const galleryProjects = galleryEntries.flatMap((entry) => {
  if (entry.mode === "upcoming") return [];
  const project = activeProjects.find((project) => project.slug === entry.slug);
  if (!project) throw new Error(`Unknown gallery project: ${entry.slug}`);
  return [
    { ...project, displayMode: entry.mode, displayLines: entry.displayLines },
  ];
});
export const upcomingEntries = galleryEntries.filter(
  (entry) => entry.mode === "upcoming",
);
