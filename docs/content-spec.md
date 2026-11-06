# Content spec

Defines the JSON shapes in `content/` and the rules `npm run validate:content` enforces. The validator is milestone 6.

## Legal basis for books and quotes

- Ingest only translations published before 1931 whose translators died before 1976.
- Source order: Standard Ebooks, then Project Gutenberg, then Internet Archive scans only when no clean text exists.
- Record for each book: translator, edition year, source URL, SHA-256 of the source file, and a one-line reason it is public domain.
- Use Wikiquote only to find where a line lives. Copy the line from the book.
- No commercial summaries.

## Quote

```json
{
  "id": "q001",
  "text": "string, 8 to 40 words preferred, hard max 60",
  "author": "string",
  "work": "string",
  "locator": "book/section/paragraph in the exact edition",
  "translator": "string or null for original English",
  "edition_year": 1862,
  "categories": ["stoic"],
  "status": "unchecked | verified | paraphrase | disputed | misattributed",
  "verified_against": "URL or edition name the wording was compared with",
  "license": "why it is public domain"
}
```

The database CHECK allows all five statuses, including `unchecked`, so the starter file loads.

Rules:
- A quote with `status: unchecked` fails a release build. A development build only warns.
- Only `verified` quotes enter the daily deck. `paraphrase` shows with the label "Paraphrase".
- No locator, no ship.
- Duplicate `id` or duplicate `text` fails.

## Read

```json
{
  "id": "r001",
  "kind": "1min | 5min",
  "duration_min": 1,
  "word_count": 150,
  "body_md": "markdown",
  "source_work_id": "optional book id",
  "origin": "original | excerpt",
  "drafted_by": "human | claude",
  "human_reviewed": true
}
```

Rules:
- 1-minute reads sit around 150 words, 5-minute reads around 750, at the default reading speed. The app recalculates from the calibrated speed (v1.1).
- `word_count` must match `body_md` within 5 percent.
- Any study, statistic or person named in a read must be checked against the real source and the source recorded in the file. If it can't be checked, remove it.
- Excerpts must have a `source_work_id` that exists in `books`.
- `human_reviewed` must be true before release.

## Book and chapter

```json
{
  "id": "b001",
  "title": "Meditations",
  "author": "Marcus Aurelius",
  "translator": "George Long",
  "original_pub_year": 180,
  "translation_year": 1862,
  "pd_basis": "Translator died 1879, published 1862",
  "source_site": "Standard Ebooks",
  "source_url": "https://standardebooks.org/ebooks/marcus-aurelius/meditations/george-long",
  "sha256": "",
  "categories": ["stoic"]
}
```

Chapters live as one file each under `content/books/<book id>/` with a stable anchor on every paragraph. Highlights store `chapter id + character offset`.

## Prompts

Journal, check-in and recall prompts: `{ "id", "kind": "journal | checkin | recall", "text" }`. One sentence, second person, no guilt.

## Validator checks (summary)

Missing locator, missing license, duplicate id, unchecked status on release, word count mismatch, excerpt without a book, read outside its word range, `human_reviewed` false on release. Test it against deliberately broken JSON.
