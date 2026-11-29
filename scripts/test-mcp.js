#!/usr/bin/env node
'use strict';

const assert = require('assert');
const path = require('path');
const { spawnSync } = require('child_process');

const { ROOT } = require('./lib/site');
const { readLinks } = require('./lib/links');

const server = path.join(ROOT, 'mcp', 'server.js');
const expectedLinks = readLinks().length;
const messages = [
  {
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2025-06-18',
      capabilities: {},
      clientInfo: { name: 'ramani-test', version: '1' },
    },
  },
  { jsonrpc: '2.0', method: 'notifications/initialized' },
  { jsonrpc: '2.0', id: 2, method: 'tools/list' },
  {
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: { name: 'search_links', arguments: { query: 'fintech', limit: 1 } },
  },
  {
    jsonrpc: '2.0',
    id: 4,
    method: 'resources/read',
    params: { uri: 'ramani://stats' },
  },
  {
    jsonrpc: '2.0',
    id: 5,
    method: 'prompts/get',
    params: { name: 'brief', arguments: { query: 'farm dashboard', limit: 2 } },
  },
];

const input = messages.map((message) => JSON.stringify(message)).join('\n') + '\n';
const result = spawnSync(process.execPath, [server], {
  input,
  encoding: 'utf8',
  timeout: 15000,
});

assert.strictEqual(result.status, 0, 'mcp server should exit cleanly: ' + (result.stderr || ''));
assert.ok(result.stdout.trim(), 'mcp server should write responses');

const responses = result.stdout.trim().split('\n').map((line) => JSON.parse(line));
assert.strictEqual(responses.length, 5, 'one response per request, none for notifications');

const [initialize, tools, searchResult, stats, prompt] = responses;
assert.strictEqual(initialize.result.serverInfo.name, 'ramani', 'server info should name the server');
assert.ok(
  tools.result.tools.some((tool) => tool.name === 'search_links'),
  'tools/list should include search_links'
);
assert.strictEqual(
  searchResult.result.structuredContent.links.length,
  1,
  'search_links should honour the limit'
);
const statsReport = JSON.parse(stats.result.contents[0].text);
assert.strictEqual(statsReport.links, expectedLinks, 'resources/read should return the current stats');
assert.ok(
  prompt.result.messages[0].content.text.includes('pattern worth stealing'),
  'prompts/get should return the shared brief prompt'
);

console.log('ok: mcp checks passed');
