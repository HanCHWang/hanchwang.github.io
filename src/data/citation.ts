import type { Publication } from "./publications";
import notes from "./paper-notes.json";

export const summaryFor = (id:string) => notes[id as keyof typeof notes];

export function bibtex(p:Publication) {
  const preprint = p.category === "preprint";
  const type = ({journal:"article",conference:"inproceedings","book-chapter":"incollection"} as Record<string,string>)[p.category || ""] || (p.note === "DPhil thesis" ? "phdthesis" : "misc");
  const venue = type === "article" ? "journal" : type === "phdthesis" ? "school" : "booktitle";
  const key = [p.authors?.[0].split(" ").pop(),p.year || "forthcoming",...p.title.split(" ").slice(0,4)].join("").normalize("NFD").replace(/[^a-zA-Z0-9]/g,"");
  const fields = {
    author:p.authors?.join(" and "), title:"{" + p.title + "}",
    [venue]:preprint ? undefined : p.venue,
    year:p.year,volume:p.volume,number:p.issue,pages:p.pages?.replace(/-+/g,"--"),publisher:p.publisher,
    doi:p.links?.doi?.split("doi.org/").pop(), note:p.note,
    eprint:p.links?.arxiv?.split("/abs/")[1],archivePrefix:p.links?.arxiv && "arXiv",
    url:p.links?.doi ? undefined : p.links?.arxiv || p.links?.url || p.links?.pdf,
  };
  const lines=Object.entries(fields).filter(([,v])=>v).map(([k,v])=>
    "  "+k+" = {"+ (k==="url" ? v : v!.replace(/[&%_#$]/g,"\\$&")) +"}");
  return "@"+type+"{"+key+",\n"+lines.join(",\n")+"\n}";
}
