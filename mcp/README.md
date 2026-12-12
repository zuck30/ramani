## ramani mcp

a local, dependency-free [model context protocol](https://modelcontextprotocol.io/) server over [`data/links.json`](../data/links.json). no api key, no network call, no database.

start it from the repository root:

```bash
node mcp/server.js
```

the server speaks json-rpc over stdio. stdout is reserved for the protocol, so never add `console.log` to the server or its imports. log to stderr instead.

## opencode

add this to your opencode config:

```json
{
  "mcp": {
    "ramani": {
      "type": "local",
      "command": ["node", "/absolute/path/to/ramani/mcp/server.js"],
      "enabled": true
    }
  }
}
```

## claude desktop

add this to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "ramani": {
      "command": "node",
      "args": ["/absolute/path/to/ramani/mcp/server.js"]
    }
  }
}
```

## tools

- `search_links`: ranked search over title, tags, why and category. filters by tag, category and favourite.
- `get_link`: one entry by url or title.
- `similar_links`: tag and category overlap.
- `random_links`: deliberate browsing, optionally filtered.
- `brief`: the best references for a project or question.
- `list_tags`, `list_categories`, `list_boards`, `get_board`, `stats`.
- `validate_data`: the same checks as `scripts/validate.js`.
- `add_link`: capture a url into a candidate entry. dry run by default; set `dry_run` to `false` to write and regenerate.

## resources

- `ramani://links`
- `ramani://tags`
- `ramani://categories`
- `ramani://boards`
- `ramani://stats`
- `ramani://schema`
- `ramani://style`
- `ramani://agents`

## prompts

- `brief`: takes a `query` and an optional `limit`.

## cli

the same search functions power [`bin/ramani`](../bin/ramani):

```bash
node bin/ramani search "fintech dashboard" --limit 5
node bin/ramani random --tag minimal
node bin/ramani brief "onboarding for farmers"
node bin/ramani add https://example.com
```

`add` prints a candidate and waits. add `--write` to append it and regenerate the api and readme.
