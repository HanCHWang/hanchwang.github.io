import generated from "../data/publications.generated.json";
import manual from "../data/publications.manual.json";
import overrides from "../data/publications.overrides.json";

type LinkMap = {
  doi?: string;
  arxiv?: string;
  pdf?: string;
  code?: string;
  url?: string;
};

export type Publication = {
  id: string;
  source?: string;
  type?: string;
  category?: string;
  title: string;
  subtitle?: string;
  authors?: string[];
  venue?: string;
  year?: string;
  date?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  publisher?: string;
  note?: string;
  links?: LinkMap;
};

export const categories = [
  { key: "journal", label: "Journal Articles", zh: "期刊论文" },
  { key: "conference", label: "Conference Papers", zh: "会议论文" },
  { key: "book-chapter", label: "Book Chapters", zh: "书籍章节" },
  { key: "preprint", label: "Preprints", zh: "预印本" },
  { key: "other", label: "Other Publications", zh: "其他成果" },
];

function mergePublication(base: Publication, patch: Partial<Publication> = {}) {
  return {
    ...base,
    ...patch,
    links: {
      ...(base.links || {}),
      ...(patch.links || {}),
    },
  };
}

const publicationsById = new Map<string, Publication>();

for (const item of generated.items as Publication[]) {
  publicationsById.set(item.id, item);
}

for (const item of manual.items as Publication[]) {
  const existing = publicationsById.get(item.id);
  publicationsById.set(item.id, existing ? mergePublication(existing, item) : item);
}

const publicationOverrides = overrides as Record<string, Partial<Publication>>;

for (const [id, patch] of Object.entries(publicationOverrides)) {
  const existing = publicationsById.get(id);
  if (existing) publicationsById.set(id, mergePublication(existing, patch));
}

export const publications = [...publicationsById.values()].sort((a, b) => {
  // Accepted manuscripts have no issue year yet.
  const accepted = Number(b.note === "Accepted") - Number(a.note === "Accepted");
  if (accepted) return accepted;
  const yearDiff = Number(b.year || 0) - Number(a.year || 0);
  if (yearDiff !== 0) return yearDiff;
  return a.title.localeCompare(b.title);
});
