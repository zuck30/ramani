## ramani api

read-only json generated from [`data/links.json`](../data/links.json) by [`scripts/build-api.js`](../scripts/build-api.js). no auth, no cookies, no rate limit.

| file | contents |
|------|----------|
| [`links.json`](links.json) | every link, newest first, with a stable `id`. |
| [`tags.json`](tags.json) | tag counts, tag groups and the controlled vocabulary. |
| [`categories.json`](categories.json) | category counts and labels. |
| [`search-index.json`](search-index.json) | compact arrays in the order listed in `fields`. |
| [`feed.json`](feed.json) | the 30 newest links as [json feed](https://www.jsonfeed.org/version/1.1/). |
| [`boards.json`](boards.json) | named collections of links for a project or a brief. |

all urls are absolute. `updated` is the newest `added` date in the source, so the output is deterministic. links may also carry optional `screenshot`, `palette`, `stack`, `fonts` and `region` fields. the json schema for the source data is at [`data/links.schema.json`](../data/links.schema.json).

example: list the fintech links with `jq`

```bash
curl -s https://zuck30.github.io/ramani/api/links.json \
  | jq '.links[] | select(.category == "fintech") | {title, url, why}'
```

for language models, start with [`llms.txt`](../llms.txt). it points at this api and at [`llms-full.txt`](../llms-full.txt), which has every link with its note and tags.

to query the same data without http, use `node bin/ramani search "fintech dashboard"` or the local mcp server in [`mcp/`](https://github.com/zuck30/ramani/blob/main/mcp/README.md). see [`cli/`](https://zuck30.github.io/ramani/cli/) for the full command reference.

regenerate after editing the data:

```bash
node scripts/validate.js
node scripts/build-api.js
```

do not edit these files by hand.
