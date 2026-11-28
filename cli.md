---
layout: default
body_class: prose
title: cli
description: search, browse, brief and add links from the ramani command line.
---

# cli

`ramani` is a local command line tool over the same links as this site. it reads [`data/links.json`](https://github.com/zuck30/ramani/blob/main/data/links.json) directly, so it is fast, works offline, and never needs an api key.

# start here

it is already installed on this machine. these five commands are enough for most days.

1. check that it works:

   ```bash
   ramani stats
   ```

2. find a reference:

   ```bash
   ramani search "fintech dashboard"
   ```

3. get a shortlist for a project:

   ```bash
   ramani brief "onboarding for farmers"
   ```

4. open a result:

   ```bash
   ramani open "Mercury"
   ```

5. save a shortlist:

   ```bash
   ramani export "fintech onboarding" --out brief.md
   ```

if you only remember one command, use `ramani brief`. if `ramani stats` says command not found, follow the install section below. the rest of this page is reference.

# a simple daily loop

- when you see a site worth keeping: `ramani add <url>`, review it, then `ramani add <url> --write`.
- when you start a project: `ramani brief "the project in a few words"`.
- when you need more like one reference: `ramani similar "Craft"`.
- when you want to give an agent the same taste: `ramani brief "the project" --prompt`.
- when you want to see what changed: `ramani digest --since 7d`.

# install

the repository already contains the executable. from the repository root, link it into a directory on your `path`:

```bash
ln -sf "$(pwd)/bin/ramani" /opt/homebrew/bin/ramani
```

on apple silicon with homebrew, `/opt/homebrew/bin` is already on `path`. on other systems, use `~/.local/bin` or `/usr/local/bin` instead. then check it:

```bash
ramani stats
```

# commands

| command | what it does |
|---------|--------------|
| `ramani search "fintech dashboard"` | ranked search over title, tags, why and category. prefix matching means `farmers` finds `farm`. |
| `ramani random --tag minimal` | random links, optionally filtered by tag or category. |
| `ramani get "Craft"` | one entry by exact url or title, with a search fallback. |
| `ramani open "Craft"` | open one entry in your browser. |
| `ramani similar "Craft"` | entries sharing tags and category with the source. |
| `ramani brief "onboarding for farmers"` | the best references for a project, with notes and tags. |
| `ramani export "fintech onboarding"` | markdown shortlist, ready for notes or a brief. |
| `ramani digest --since 7d` | new links in a time window. |
| `ramani board add fintech-onboarding "Mercury"` | add a link to a named collection. |
| `ramani tags` | the controlled tag vocabulary with live counts. |
| `ramani categories` | categories with counts. |
| `ramani stats` | link, tag, category and favourite counts. |
| `ramani validate` | the same checks as `scripts/validate.js`. |
| `ramani sync` | refresh the read-only cache from github. |
| `ramani add <url>` | capture a url into a candidate entry. dry run by default. |
| `ramani add <url> --write` | validate, append, then regenerate the api and readme. |

# filters

every read command accepts the same filters:

```bash
ramani search "dashboard" --tag minimal --category saas-dashboards --limit 5
ramani random --tag dark --category fintech
ramani brief "fintech onboarding" --limit 5
ramani similar "Mercury" --json
```

- `--tag` or `--tags`
- `--category`
- `--limit`
- `--favorite`
- `--json`
- `--open` or `--open=N` on search, random, get and brief

# export and digest

`export` turns a search into markdown. write it to a file when you want to carry references into obsidian, notion or a design brief:

```bash
ramani export "fintech onboarding" --out fintech.md
ramani export "minimal portfolio" --tag minimal --limit 10
```

`digest` shows what changed recently:

```bash
ramani digest --since 7d
ramani digest --since 30d --category fintech --json
```

# collections

boards are named shortlists for a project. they live in `data/boards.json` and are published at `api/boards.json`. a board can be shared as `/?board=name` on the site.

```bash
ramani board create fintech-onboarding --title "Fintech onboarding"
ramani board add fintech-onboarding "Mercury" "Firstbase"
ramani board show fintech-onboarding
```

# sync

the cli reads the repository data when it is present. outside a checkout, install the package or link it globally and refresh the read-only cache:

```bash
ramani sync
```

`sync` fetches the latest `data/links.json` from github into `~/.cache/ramani/links.json`. the checkout still wins when it exists.

# for an agent

`--prompt` turns a brief into a self-contained prompt without calling a model:

```bash
ramani brief "onboarding for farmers" --prompt
```

paste the output into any agent. it includes the project, the references and instructions for naming the concrete pattern worth stealing.

# adding a link

the default is a dry run. it fetches the title, description, theme colour and stack hints, deduplicates the url, suggests a category, tags and region, and validates the candidate without writing anything:

```bash
ramani add https://example.com
```

review the entry, then write it:

```bash
ramani add https://example.com --write
```

`--write` appends the entry and regenerates `api/`, `llms.txt`, `llms-full.txt` and `README.md`. it never commits or pushes to git.

you can override any suggestion:

```bash
ramani add https://example.com \
  --title "example" \
  --why "one line on what makes it worth keeping." \
  --tags minimal,saas \
  --category landing-pages \
  --favorite \
  --write
```

use `--no-fetch` when the page is unavailable or you want to enter everything by hand.

# mcp

the same search functions power a local [mcp server](https://github.com/zuck30/ramani/blob/main/mcp/README.md). use it when you want an agent to call ramani as a tool:

```json
{
  "mcp": {
    "ramani": {
      "type": "local",
      "command": ["node", "/absolute/path/to/ramani/mcp/server.js"]
    }
  }
}
```

# what it does not do

- it does not call a language model.
- it does not call the supabase chat endpoint.
- it does not write to `data/links.json` unless you pass `--write`.
- it does not commit or push to git.
- it does not use a remote api. `add` fetches a page and `sync` refreshes the cache, nothing else does.

those are deliberate boundaries. the cli stays small, deterministic and safe to run in a terminal. reasoning belongs to the agent using the mcp server, and the site chat stays separate.
