#!/usr/bin/env node
/**
 * ramani mcp server - stdio json-rpc, pure node.
 *
 * Start it with `node mcp/server.js`. The server reads data/links.json
 * directly, so there is no api key, no network call and no database. stdout
 * is reserved for the protocol; every log goes to stderr.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const { ROOT } = require('../scripts/lib/site');
const { readLinks, readTagGroups, resolveDataFile, linkId } = require('../scripts/lib/links');
const { CATEGORY_ORDER } = require('../scripts/lib/taxonomy');
const { validateLinks } = require('../scripts/validate');
const search = require('../scripts/lib/search');
const { addLink } = require('../scripts/lib/add');
const { briefPromptText } = require('../scripts/lib/prompt');
const { readBoards, findBoard } = require('../scripts/lib/boards');

const SERVER_INFO = { name: 'ramani', version: '1.0.0' };
const PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const LATEST_PROTOCOL = PROTOCOL_VERSIONS[0];

const TAGS_SCHEMA = {
  description: 'one tag or a list of tags. every tag must match.',
  anyOf: [
    { type: 'array', items: { type: 'string' } },
    { type: 'string' },
  ],
};

const CATEGORY_SCHEMA = {
  type: 'string',
  enum: CATEGORY_ORDER,
  description: 'one category slug.',
};

const LIMIT_SCHEMA = {
  type: 'integer',
  minimum: 1,
  maximum: 50,
  description: 'maximum number of links to return.',
};

function readTools() {
  return [
    {
      name: 'search_links',
      title: 'Search ramani',
      description: 'Search the hand-curated ramani directory. Scores title, tags, why and category. Returns full link notes.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'words to search for.' },
          tags: TAGS_SCHEMA,
          category: CATEGORY_SCHEMA,
          favorite: { type: 'boolean', description: 'only return start-here picks.' },
          limit: { ...LIMIT_SCHEMA, default: 10 },
        },
        additionalProperties: false,
      },
      annotations: {
        title: 'Search ramani',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    {
      name: 'get_link',
      title: 'Get a link',
      description: 'Look up one ramani entry by url or title. Falls back to search when there is no exact match.',
      inputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string' },
          title: { type: 'string' },
        },
        anyOf: [{ required: ['url'] }, { required: ['title'] }],
        additionalProperties: false,
      },
      annotations: {
        title: 'Get a link',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    {
      name: 'similar_links',
      title: 'Find similar links',
      description: 'Find entries that share tags and category with a given url or title.',
      inputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string' },
          title: { type: 'string' },
          limit: { ...LIMIT_SCHEMA, default: 5 },
        },
        anyOf: [{ required: ['url'] }, { required: ['title'] }],
        additionalProperties: false,
      },
      annotations: {
        title: 'Find similar links',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    {
      name: 'random_links',
      title: 'Random links',
      description: 'Return random links, optionally filtered by tag or category. Useful for deliberate browsing.',
      inputSchema: {
        type: 'object',
        properties: {
          tags: TAGS_SCHEMA,
          category: CATEGORY_SCHEMA,
          limit: { ...LIMIT_SCHEMA, default: 5 },
        },
        additionalProperties: false,
      },
      annotations: {
        title: 'Random links',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    {
      name: 'brief',
      title: 'Build a reference brief',
      description: 'Given a project or question, return the best ramani references with their notes and tags.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'the project, page or question to brief.' },
          tags: TAGS_SCHEMA,
          category: CATEGORY_SCHEMA,
          limit: { ...LIMIT_SCHEMA, default: 5 },
        },
        required: ['query'],
        additionalProperties: false,
      },
      annotations: {
        title: 'Build a reference brief',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    {
      name: 'list_tags',
      title: 'List tags',
      description: 'List the controlled tag vocabulary with live counts, grouped by theme, style, industry and so on.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      annotations: {
        title: 'List tags',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    {
      name: 'list_categories',
      title: 'List categories',
      description: 'List the category vocabulary with live counts.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      annotations: {
        title: 'List categories',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    {
      name: 'list_boards',
      title: 'List boards',
      description: 'List the named collections of links.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      annotations: {
        title: 'List boards',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    {
      name: 'get_board',
      title: 'Get a board',
      description: 'Read one board with its links resolved against the directory.',
      inputSchema: {
        type: 'object',
        properties: { name: { type: 'string' } },
        required: ['name'],
        additionalProperties: false,
      },
      annotations: {
        title: 'Get a board',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    {
      name: 'stats',
      title: 'Dataset stats',
      description: 'Return link, tag, category and favourite counts plus the newest added date.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      annotations: {
        title: 'Dataset stats',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    {
      name: 'validate_data',
      title: 'Validate the data',
      description: 'Run the same validation as scripts/validate.js. Use before adding or editing entries.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      annotations: {
        title: 'Validate the data',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    {
      name: 'add_link',
      title: 'Add a link',
      description: 'Capture a url and prepare a links.json entry. Dry run by default. Set dry_run to false to write and regenerate the api and readme.',
      inputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'the canonical https url.' },
          title: { type: 'string' },
          why: { type: 'string' },
          tags: TAGS_SCHEMA,
          category: CATEGORY_SCHEMA,
          added: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
          favorite: { type: 'boolean' },
          fetch_page: { type: 'boolean', default: true, description: 'fetch the title and description from the page.' },
          dry_run: { type: 'boolean', default: true, description: 'set to false to write the entry and regenerate outputs.' },
        },
        required: ['url'],
        additionalProperties: false,
      },
      annotations: {
        title: 'Add a link',
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
  ];
}

function publicLink(link) {
  const result = {
    id: linkId(link.url),
    url: link.url,
    title: link.title,
    why: link.why,
    tags: link.tags,
    category: link.category,
    added: link.added,
    favorite: link.favorite,
  };
  if (typeof link.score === 'number') result.score = link.score;
  return result;
}

function jsonResult(value, isError = false) {
  const text = JSON.stringify(value, null, 2);
  const result = { content: [{ type: 'text', text }] };
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    result.structuredContent = value;
  }
  if (isError) result.isError = true;
  return result;
}

function parseLimit(value, fallback) {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number) || number < 1) return fallback;
  return Math.min(number, 50);
}

function listResources() {
  return [
    {
      uri: 'ramani://links',
      name: 'ramani links',
      description: 'every link in the directory, with its note, tags, category and date.',
      mimeType: 'application/json',
    },
    {
      uri: 'ramani://tags',
      name: 'ramani tags',
      description: 'the controlled tag vocabulary with live counts and groups.',
      mimeType: 'application/json',
    },
    {
      uri: 'ramani://categories',
      name: 'ramani categories',
      description: 'the category vocabulary with live counts.',
      mimeType: 'application/json',
    },
    {
      uri: 'ramani://boards',
      name: 'ramani boards',
      description: 'named collections of links for a project or a brief.',
      mimeType: 'application/json',
    },
    {
      uri: 'ramani://stats',
      name: 'ramani stats',
      description: 'link, tag, category and favourite counts.',
      mimeType: 'application/json',
    },
    {
      uri: 'ramani://schema',
      name: 'ramani schema',
      description: 'the json schema for data/links.json.',
      mimeType: 'application/schema+json',
    },
    {
      uri: 'ramani://style',
      name: 'ramani coding style',
      description: 'the design language and code conventions.',
      mimeType: 'text/markdown',
    },
    {
      uri: 'ramani://agents',
      name: 'ramani agent contract',
      description: 'the commands and invariants for coding agents.',
      mimeType: 'text/markdown',
    },
  ];
}

function readResource(uri) {
  const links = readLinks(resolveDataFile());

  if (uri === 'ramani://links') {
    return {
      uri,
      mimeType: 'application/json',
      text: JSON.stringify(links.map(publicLink), null, 2),
    };
  }

  if (uri === 'ramani://tags') {
    const groups = search.tagReport(links, readTagGroups());
    return {
      uri,
      mimeType: 'application/json',
      text: JSON.stringify({ count: links.length, groups }, null, 2),
    };
  }

  if (uri === 'ramani://categories') {
    return {
      uri,
      mimeType: 'application/json',
      text: JSON.stringify(search.categoryReport(links), null, 2),
    };
  }

  if (uri === 'ramani://stats') {
    return {
      uri,
      mimeType: 'application/json',
      text: JSON.stringify(search.stats(links), null, 2),
    };
  }

  if (uri === 'ramani://boards') {
    return {
      uri,
      mimeType: 'application/json',
      text: JSON.stringify(readBoards(), null, 2),
    };
  }

  if (uri === 'ramani://schema' || uri === 'ramani://style' || uri === 'ramani://agents') {
    const files = {
      'ramani://schema': ['data/links.schema.json', 'application/schema+json'],
      'ramani://style': ['CODINGSTYLE.md', 'text/markdown'],
      'ramani://agents': ['AGENTS.md', 'text/markdown'],
    };
    const [relative, mimeType] = files[uri];
    return {
      uri,
      mimeType,
      text: fs.readFileSync(path.join(ROOT, relative), 'utf8'),
    };
  }

  return null;
}

function briefPrompt(args) {
  const query = String(args.query || args.project || '').trim();
  if (!query) return null;

  const links = readLinks(resolveDataFile());
  const brief = search.buildBrief(links, { query, limit: parseLimit(args.limit, 5) });
  const text = briefPromptText(brief, search.formatBrief(brief));

  return {
    description: 'a short reference brief for: ' + query,
    messages: [{ role: 'user', content: { type: 'text', text } }],
  };
}

async function callTool(name, args = {}) {
  const links = readLinks(resolveDataFile());

  if (name === 'search_links') {
    const results = search.searchLinks(links, {
      query: args.query,
      tags: args.tags,
      category: args.category,
      favorite: args.favorite === true,
      limit: args.limit,
    });
    return jsonResult({
      query: String(args.query || ''),
      count: results.length,
      links: results.map(publicLink),
    });
  }

  if (name === 'get_link') {
    const link = search.getLink(links, { url: args.url, title: args.title });
    if (!link) return jsonResult({ error: 'no link found' }, true);
    return jsonResult({ link: publicLink(link) });
  }

  if (name === 'similar_links') {
    const source = search.getLink(links, { url: args.url, title: args.title });
    const results = search.similarLinks(links, {
      url: args.url,
      title: args.title,
      limit: args.limit,
    });
    if (!source) return jsonResult({ error: 'no source link found' }, true);
    return jsonResult({
      source: publicLink(source),
      count: results.length,
      links: results.map(publicLink),
    });
  }

  if (name === 'random_links') {
    const results = search.randomLinks(links, {
      tags: args.tags,
      category: args.category,
      limit: args.limit,
    });
    return jsonResult({ count: results.length, links: results.map(publicLink) });
  }

  if (name === 'brief') {
    const brief = search.buildBrief(links, {
      query: args.query,
      tags: args.tags,
      category: args.category,
      limit: args.limit,
    });
    return jsonResult({
      query: brief.query,
      count: brief.count,
      picks: brief.picks.map((pick) => ({ rank: pick.rank, ...publicLink(pick) })),
    });
  }

  if (name === 'list_tags') {
    const groups = search.tagReport(links, readTagGroups());
    const count = groups.reduce(
      (total, group) => total + group.tags.filter((tag) => tag.count > 0).length,
      0
    );
    return jsonResult({ count, groups });
  }

  if (name === 'list_categories') {
    return jsonResult({ categories: search.categoryReport(links) });
  }

  if (name === 'list_boards') {
    return jsonResult({ boards: readBoards().boards });
  }

  if (name === 'get_board') {
    const data = readBoards();
    const board = findBoard(data, args.name || '');
    if (!board) return jsonResult({ error: 'no board found' }, true);
    return jsonResult({
      ...board,
      links: board.urls.map((url) => {
        const link = search.getLink(links, { url });
        return link ? publicLink(link) : { url };
      }),
    });
  }

  if (name === 'stats') {
    return jsonResult(search.stats(links));
  }

  if (name === 'validate_data') {
    const result = validateLinks(links, readTagGroups());
    return jsonResult(
      {
        ok: result.errors.length === 0,
        errors: result.errors,
        warnings: result.warnings,
        stats: search.stats(links),
      },
      result.errors.length > 0
    );
  }

  if (name === 'add_link') {
    const result = await addLink({
      url: args.url,
      title: args.title,
      why: args.why,
      tags: args.tags,
      category: args.category,
      added: args.added,
      favorite: args.favorite === true,
      fetchPage: args.fetch_page !== false,
      dryRun: args.dry_run !== false,
    });
    return jsonResult(result, !result.ok);
  }

  return jsonResult({ error: 'unknown tool: ' + name }, true);
}

function handleInitialize(params = {}) {
  const requested = params.protocolVersion;
  const protocolVersion = PROTOCOL_VERSIONS.includes(requested) ? requested : LATEST_PROTOCOL;

  return {
    protocolVersion,
    capabilities: {
      tools: { listChanged: false },
      resources: { subscribe: false, listChanged: false },
      prompts: { listChanged: false },
      logging: {},
    },
    serverInfo: SERVER_INFO,
    instructions: [
      'ramani is a hand-curated directory of websites worth keeping, with a one-line note, category and tags for each entry.',
      'use search_links or brief to find references. use get_link for one entry and similar_links to expand a direction.',
      'use add_link with dry_run true to prepare a new entry, then dry_run false only after reviewing it.',
      'the data is local to this repository. no api key is needed.',
    ].join(' '),
  };
}

async function handleRequest(message) {
  const { id, method, params } = message;

  if (method === 'initialize') return handleInitialize(params);
  if (method === 'ping') return {};
  if (method === 'tools/list') return { tools: readTools() };
  if (method === 'tools/call') {
    const name = params && params.name;
    if (!name) throw Object.assign(new Error('missing tool name'), { code: -32602 });
    return callTool(name, (params && params.arguments) || {});
  }
  if (method === 'resources/list') return { resources: listResources() };
  if (method === 'resources/read') {
    const uri = params && params.uri;
    const resource = uri ? readResource(uri) : null;
    if (!resource) throw Object.assign(new Error('unknown resource: ' + uri), { code: -32602 });
    return { contents: [resource] };
  }
  if (method === 'prompts/list') {
    return {
      prompts: [
        {
          name: 'brief',
          description: 'build a short reference brief from the ramani directory.',
          arguments: [
            { name: 'query', description: 'the project or question.', required: true },
            { name: 'limit', description: 'how many references to use. defaults to 5.' },
          ],
        },
      ],
    };
  }
  if (method === 'prompts/get') {
    const name = params && params.name;
    if (name !== 'brief') {
      throw Object.assign(new Error('unknown prompt: ' + name), { code: -32602 });
    }
    const prompt = briefPrompt((params && params.arguments) || {});
    if (!prompt) throw Object.assign(new Error('query is required'), { code: -32602 });
    return prompt;
  }
  if (method === 'logging/setLevel') return {};

  if (method && method.startsWith('notifications/')) return null;

  throw Object.assign(new Error('method not found: ' + method), { code: -32601 });
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
let queue = Promise.resolve();

rl.on('line', (line) => {
  queue = queue.then(async () => {
    if (!line.trim()) return;

    let message;
    try {
      message = JSON.parse(line);
    } catch (error) {
      process.stdout.write(JSON.stringify({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32700, message: 'invalid json' },
      }) + '\n');
      return;
    }

    const isNotification = message.id === undefined || message.id === null;
    try {
      const result = await handleRequest(message);
      if (isNotification || result == null) return;
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: message.id, result }) + '\n');
    } catch (error) {
      if (isNotification) return;
      process.stdout.write(JSON.stringify({
        jsonrpc: '2.0',
        id: message.id,
        error: {
          code: Number.isInteger(error && error.code) ? error.code : -32603,
          message: error instanceof Error ? error.message : String(error),
        },
      }) + '\n');
    }
  });
});

rl.on('close', () => {
  queue.finally(() => {
    process.exitCode = 0;
  });
});

process.on('uncaughtException', (error) => {
  process.stderr.write('ramani-mcp uncaught: ' + (error && error.stack ? error.stack : error) + '\n');
  process.exitCode = 1;
});

process.on('unhandledRejection', (error) => {
  process.stderr.write('ramani-mcp unhandled: ' + (error && error.stack ? error.stack : error) + '\n');
  process.exitCode = 1;
});
