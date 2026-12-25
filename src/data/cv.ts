import { publications, type Publication } from "./publications";

// Entries from the original CV that were not in the public publication feed.
// A matching paper in the feed takes precedence once indexed.
const additional: Publication[] = [
  { id: "cv:decentralized", category: "preprint", note: "In preparation",
    title: "Decentralized Power Systems Stabilization with Dissipativity-Based Neural Control",
    authors: ["M. Baumann", "Han Wang", "K. Zhuang", "V. Häberle", "F. Dörfler"],
    venue: "IEEE Transactions on Power Systems" },
];

const key = (p: Publication) => p.title.toLowerCase().replace(/[^a-z0-9]/g, "");
const titles = new Set(publications.map(key));
const entries = [...publications, ...additional.filter(p => !titles.has(key(p)))];
export { sharedFirst } from "./publications";

function group(p: Publication) {
  if (p.category === "book-chapter") return "B";
  if (p.category === "journal" || p.venue === "International Conference on Learning Representations") return "J";
  if (p.category === "conference") return "C";
  if (p.category === "preprint") return p.note ? "W" : "P";
  return p.note === "DPhil thesis" ? "D" : "O";
}

export const cvGroups = Object.entries({
  B: "Book Chapters", J: "Journal Articles and AI Conference Papers",
  C: "Conference Proceedings", W: "Working Papers", P: "Preprints",
  D: "Dissertations", O: "Other Publications",
}).map(([code, label]) => {
  const papers = entries.filter(p => group(p) === code);
  const rank = (p: Publication) => p.note === "Accepted" ? Infinity : Number(p.year || 0);
  papers.sort((a, b) => rank(b) - rank(a));
  return { code, label, papers: papers.map((paper, i) => ({ paper, number: code + "-" + (papers.length - i) })) };
}).filter(g => g.papers.length);
