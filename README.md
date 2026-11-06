# Enough: project pack

Everything Claude Code needs to build the app, in one folder.

## Start here

1. Create your repo and copy this folder's contents into it (keep `CLAUDE.md` at the root).
2. Open a terminal in the repo and run `claude`.
3. Run `/init`, then check `CLAUDE.md` still reads the way you want. Run `/context` to confirm it loaded.
4. Ask for a plan for milestone 1 in `docs/tasks.md`. Approve it, let it build, then commit.
5. Use `/clear` between milestones.

## What's inside

| Path | What it is |
| --- | --- |
| `CLAUDE.md` | Project brief and rules, read at the start of every session |
| `docs/prd.md` | Product requirements |
| `docs/architecture.md` | System design |
| `docs/technical.md` | Build guide: setup, schema, core logic, routes, libraries |
| `docs/tasks.md` | Milestones with "Done when" checks |
| `docs/content-spec.md` | Content shapes and validation rules |
| `docs/decisions.md` | Settled, default and open decisions |
| `docs/design/` | Design notes and static reference markup |
| `docs/research-report.md` | Research behind the design rules |
| `ui/tokens.ts` | Colour, type, spacing, motion as code |
| `content/quotes.seed.json` | Ten starter quotes, all marked unchecked |

## Known gaps

- The wireframes and UI screens live in two design canvases in Claude. `docs/design/reference/` has static HTML copies. Export PNGs from the canvases into `docs/design/` for the best result.
- No RSS feed has been tested. No book ID is confirmed except Meditations (Gutenberg #2680).
- The seed quotes were written from memory and need checking against the source text before they ship.
