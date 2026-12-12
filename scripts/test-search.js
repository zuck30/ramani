#!/usr/bin/env node
'use strict';

const assert = require('assert');
const { readLinks, readTagGroups } = require('./lib/links');
const { CATEGORY_ORDER } = require('./lib/taxonomy');
const search = require('./lib/search');
const { briefPromptText } = require('./lib/prompt');

const links = readLinks();

const fintech = search.searchLinks(links, { query: 'fintech', limit: 5 });
assert.ok(fintech.length > 0, 'fintech search should return links');
assert.ok(
  fintech.some((link) => link.category === 'fintech' || link.tags.includes('fintech')),
  'fintech search should surface fintech entries'
);

const filtered = search.searchLinks(links, { tags: ['minimal', 'saas'], limit: 10 });
assert.ok(filtered.length > 0, 'tag filter should return links');
assert.ok(
  filtered.every((link) => link.tags.includes('minimal') && link.tags.includes('saas')),
  'tag filter must require every tag'
);

const farm = search.searchLinks(links, { query: 'farmers', limit: 5 });
assert.ok(
  farm.some((link) => link.tags.includes('farm')),
  'prefix matching should find farm for farmers'
);

const craft = search.getLink(links, { title: 'Craft' });
assert.ok(craft && craft.title === 'Craft', 'get_link should find a title');
assert.strictEqual(
  search.getLink(links, { url: 'https://www.craft.do/' }).url,
  craft.url,
  'get_link should normalise urls'
);
assert.strictEqual(
  search.getLink(links, { url: 'craft.do' }).url,
  craft.url,
  'get_link should accept a domain without a scheme'
);
assert.strictEqual(
  search.getLink(links, { url: 'toppai.co.tz' }).url,
  'https://toppai.co.tz/',
  'get_link should prefer the exact domain over a similar title'
);
assert.strictEqual(
  search.getLink(links, { url: 'toppai' }).url,
  'https://toppai.co.tz/',
  'get_link should prefer an exact host label over a similar title'
);

const similar = search.similarLinks(links, { title: 'Craft', limit: 5 });
assert.ok(similar.length > 0, 'similar links should return results');
assert.ok(similar.every((link) => link.url !== craft.url), 'similar links must not include the source');

const random = search.randomLinks(links, { tags: ['minimal'], limit: 3 });
assert.strictEqual(random.length, 3, 'random links should honour the limit');
assert.ok(random.every((link) => link.tags.includes('minimal')), 'random links should honour tags');

const brief = search.buildBrief(links, { query: 'fintech dashboard', limit: 5 });
assert.strictEqual(brief.picks.length, 5, 'brief should return the requested number of picks');
assert.ok(search.formatBrief(brief).startsWith('## brief:'), 'brief output should use ## heading');

const promptText = briefPromptText(brief, search.formatBrief(brief));
assert.ok(promptText.includes('pattern worth stealing'), 'prompt should ask for concrete patterns');
assert.ok(promptText.includes('project: fintech dashboard'), 'prompt should carry the project');

const digest = search.digestLinks(links, { since: '2026-11-20', limit: 10 });
assert.ok(digest.count > 0, 'digest should find recent links');
assert.ok(digest.links.every((link) => link.added >= digest.since), 'digest should respect the window');

const exported = search.exportMarkdown('fintech', fintech);
assert.ok(exported.startsWith('## ramani export: fintech'), 'export should use ## heading');
assert.ok(exported.includes('](<https://'), 'export should use angle-bracket urls');

const boards = require('./lib/boards').readBoards();
assert.ok(Array.isArray(boards.boards), 'boards should be an array');

const groups = search.tagReport(links, readTagGroups());
assert.ok(groups.length > 0, 'tag report should have groups');
assert.strictEqual(search.categoryReport(links).length, CATEGORY_ORDER.length, 'category report should cover the vocabulary');

console.log('ok: search checks passed');
