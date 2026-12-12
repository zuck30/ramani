## agents

ramani is a static jekyll directory of hand-picked websites. this file is the contract for coding agents working in the repository. read it before changing anything.

## source of truth

- [`data/links.json`](data/links.json) is the only content source.
- [`data/links.schema.json`](data/links.schema.json) is the json schema for that file.
- [`tags.md`](tags.md) holds the controlled tag vocabulary.
- [`scripts/lib/taxonomy.js`](scripts/lib/taxonomy.js) holds the category order.
- [`README.md`](README.md), `api/`, [`llms.txt`](llms.txt) and [`llms-full.txt`](llms-full.txt) are generated. never edit them by hand.

## commands

```bash
# check the data, vocabulary, duplicates and dates
node scripts/validate.js

# regenerate api/, llms.txt and llms-full.txt
node scripts/build-api.js

# regenerate README.md
node scripts/build-readme.js

# check search, filters and the mcp protocol
node scripts/test-search.js
node scripts/test-mcp.js

# search, browse and draft entries from the terminal
node bin/ramani search "fintech dashboard"
node bin/ramani brief "onboarding for farmers"
node bin/ramani export "fintech onboarding" --out brief.md
node bin/ramani digest --since 7d
node bin/ramani board add fintech-onboarding "Mercury"
node bin/ramani add https://example.com

# refresh the read-only cache for an installed copy
node bin/ramani sync

# report-only link liveness check
node scripts/check-links.js --limit 20

# run the local mcp server on stdio
node mcp/server.js

# preview the site
bundle install
RUBYOPT="-r./scripts/ruby4-compat.rb" bundle exec jekyll serve --baseurl "" --port 4000
```

run all three node scripts and the search checks before committing when the data, tags or scripts change.

## adding a link

the fastest route is the cli. it fetches the title and description, suggests a category and tags, validates the candidate, and does not write until you pass `--write`:

```bash
node bin/ramani add https://example.com
node bin/ramani add https://example.com --write
```

review the dry run. `--write` appends the entry and regenerates the api and readme.

to edit by hand, add one object to `data/links.json`:

```json
{
  "url": "https://example.com/",
  "title": "example",
  "why": "one line on what makes the site worth keeping.",
  "tags": ["minimal", "saas"],
  "category": "landing-pages",
  "added": "2026-11-29",
  "favorite": false
}
```

then run:

```bash
node scripts/validate.js
node scripts/build-api.js
node scripts/build-readme.js
```

commit the data and every regenerated file together.

## invariants

- `url` must be the canonical `https` page and must be unique. duplicates are compared after dropping the protocol, a leading `www.`, the hash and a trailing slash.
- `title` is one line, 1 to 120 characters.
- `why` is one concrete line, 10 to 400 characters. no em dashes, en dashes or middle dots.
- `tags` are lowercase and hyphenated, 1 to 8 per link, and must already exist in `tags.md`. add a new tag to a group there first.
- `category` must come from `scripts/lib/taxonomy.js`. adding a category also means updating the enum in `data/links.schema.json` and the category dropdown in `.github/ISSUE_TEMPLATE/submit-a-link.yml`.
- `added` is a real `yyyy-mm-dd` date and cannot be in the future.
- `favorite` is `true` only for standout start-here picks.
- optional enrichment fields are `screenshot`, `palette`, `stack`, `fonts` and `region`. only add them when they are accurate and maintainable.
- boards live in `data/boards.json`. every board url must be a canonical url already in `data/links.json`.
- never edit `README.md` tables, `api/`, `llms.txt` or `llms-full.txt` directly.
- ranking lives only in `scripts/lib/search.js`. the cli and the mcp server must call it instead of reimplementing scoring.
- the mcp server writes protocol messages to stdout. logs and diagnostics go to stderr, never stdout.
- `ramani add` is a dry run by default. `--write` validates the candidate, then regenerates the api and readme.
- `ramani sync` writes only `~/.cache/ramani/links.json`. it never edits the checkout.
- `scripts/check-links.js` is report-only. it never deletes or edits links.
- keep prose lowercase, calm and direct. no exclamation marks.
- never commit `.env`, `_config.local.yml` or a model api key. the chat secret lives in supabase.
- the site must keep working without javascript. scripts only add search, filtering, the palette and the chat.

## generated surfaces

`scripts/build-api.js` writes the machine-readable layer:

- `api/links.json`: every link, newest first, with a stable `id`.
- `api/tags.json`: tag counts, groups and the controlled vocabulary.
- `api/categories.json`: category counts.
- `api/search-index.json`: compact arrays for local search.
- `api/feed.json`: the 30 newest links as json feed.
- `llms.txt`: a short index for language models.
- `llms-full.txt`: every link with its note, tags and date.

`scripts/build-readme.js` writes `README.md`. both scripts are deterministic: the `updated` value is the newest `added` date, not the build time.

## layout

- `index.html` is the home page: hero, search, tag filters, command palette, board and category deep links, and the grid.
- `cli.md` is the public command line reference at `/cli/`.
- `taste.md` is the public note on why the directory and the tool exist.
- `tags.md` is the tag vocabulary with live counts.
- `_layouts/` and `_includes/` hold the frame.
- `assets/css/style.css` is the only stylesheet.
- `assets/js/` holds vanilla javascript with no build step.
- `feed.xml` is the atom feed.
- `bin/ramani` is the dependency-free cli for search, random, brief, get, open, similar, export, digest, boards, tags, stats, sync, add and validate.
- `mcp/server.js` is the local stdio mcp server. see `mcp/README.md` for client config.
- `scripts/lib/search.js` is the shared ranking, filtering, digest and export code.
- `scripts/lib/prompt.js` is the shared brief prompt for the cli and the mcp server.
- `scripts/lib/add.js` captures urls and prepares candidate entries.
- `scripts/lib/boards.js` reads and writes named board collections.
- `data/boards.json` and `data/boards.schema.json` are the board source and contract.
- `scripts/test-search.js` checks search, filters, similar links, the brief, digest and export.
- `scripts/test-mcp.js` checks the mcp handshake, tools list, search and resources.
- `scripts/check-links.js` is the report-only liveness check behind the scheduled workflow.
- `package.json` holds the npm scripts and the `ramani` bin mapping.
- `supabase/` holds the edge function behind the chat.
- `scripts/` holds the build and validation tools.
- `CODINGSTYLE.md` explains the design language. follow it for any ui change.
