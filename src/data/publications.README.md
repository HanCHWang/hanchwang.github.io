# Publications data

`publications.generated.json` is written by `npm run fetch:publications`.

`publications.manual.json` is for papers that are missing from ORCID or need to be
shown before indexing catches up.

```json
{
  "items": [
    {
      "id": "manual:short-stable-id",
      "category": "conference",
      "title": "Paper title",
      "authors": ["Han Wang", "Coauthor Name"],
      "venue": "Conference or journal name",
      "year": "2026",
      "pages": "1-8",
      "note": "To appear",
      "links": {
        "doi": "https://doi.org/...",
        "arxiv": "https://arxiv.org/abs/...",
        "pdf": "/papers/example.pdf",
        "code": "https://github.com/..."
      }
    }
  ]
}
```

Allowed `category` values:

- `journal`
- `conference`
- `book-chapter`
- `preprint`
- `other`

`publications.overrides.json` is for correcting generated ORCID entries without
editing the generated file. Use the publication `id` as the key:

```json
{
  "doi:10.0000/example": {
    "category": "journal",
    "venue": "IEEE Transactions on Automatic Control",
    "links": {
      "pdf": "/papers/example.pdf"
    }
  }
}
```

## Research summaries and navigation

The year bar is derived from publication years. Leave the year empty for an
accepted item awaiting assignment to an issue and set its note to Accepted.
The public list and CV share published work. Keep unpublished drafts that
are only intended for the CV in the additional list in cv.ts.

For each record, use its stable id in paper-notes.json with a short summary
in en and zh and a topic of safe, learn, robots or grid. Add verified code
repositories in links.code. The public page generates BibTeX on build.
Filters can be shared with URLs such as /publications/?year=2026&type=conference.

## Bilingual CV

Run `npm run build` after updating publications. Both /cv.pdf and /zh/cv.pdf
are generated from cvGroups by src/lib/cv-pdf.ts. The homepage and CV preview
select the PDF for the current language. Keep titles and author names in their
original language. For new publication statuses, add the Chinese translation
to publicationNotes in publications.ts. If new Chinese characters are needed
in CV text, regenerate the font subsets with scripts/subset-wenkai.py and
LXGWWenKai-Regular.ttf. The embedded font license is in public/fonts/WenKai-OFL.txt.
