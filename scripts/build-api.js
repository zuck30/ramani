#!/usr/bin/env node
/**
 * build-api.js - publishes the link data for agents and other programs.
 *
 * data/links.json is the source. this script writes:
 *   api/links.json
 *   api/tags.json
 *   api/categories.json
 *   api/search-index.json
 *   api/feed.json
 *   llms.txt
 *   llms-full.txt
 *
 * Pure Node stdlib. Run after editing data/links.json.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const { ROOT, SITE, REPO, siteEmail } = require('./lib/site');
const { CATEGORY_ORDER, label } = require('./lib/taxonomy');
const { readLinks, readTagGroups, tagVocabulary, latestDate, linkId } = require('./lib/links');
const { readBoards } = require('./lib/boards');

function write(relativePath, content) {
  const file = path.join(ROOT, relativePath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function writeJson(relativePath, value) {
  write(relativePath, JSON.stringify(value, null, 2) + '\n');
}

function compareText(a, b) {
  const left = String(a).toLowerCase();
  const right = String(b).toLowerCase();
  return left < right ? -1 : left > right ? 1 : 0;
}

function byTitle(a, b) {
  return compareText(a.title, b.title);
}

function mdText(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/\[/g, '\\[').replace(/\]/g, '\\]');
}

function mdLink(title, url) {
  return '[' + mdText(title) + '](<' + String(url).replace(/>/g, '%3E') + '>)';
}

function main() {
  const links = readLinks();
  if (!Array.isArray(links)) throw new Error('data/links.json must be an array.');
  if (!links.length) throw new Error('data/links.json is empty.');

  const groups = readTagGroups();
  const vocabulary = tagVocabulary(groups);
  const updated = latestDate(links) || new Date().toISOString().slice(0, 10);

  // newest first, with a stable title tie-break so the output is deterministic.
  const ordered = links
    .map((link, index) => ({ link, index }))
    .sort((a, b) => {
      if (a.link.added !== b.link.added) return a.link.added < b.link.added ? 1 : -1;
      return byTitle(a.link, b.link) || a.index - b.index;
    })
    .map((item) => item.link);

  const optionalFields = ['screenshot', 'palette', 'stack', 'fonts', 'region'];
  const entries = ordered.map((link) => {
    const entry = {
      id: linkId(link.url),
      url: link.url,
      title: link.title,
      why: link.why,
      tags: link.tags,
      category: link.category,
      added: link.added,
      favorite: link.favorite,
    };
    for (const field of optionalFields) {
      if (link[field] !== undefined) entry[field] = link[field];
    }
    return entry;
  });

  const tagCounts = new Map();
  for (const link of links) {
    for (const tag of link.tags) {
      let entry = tagCounts.get(tag);
      if (!entry) {
        entry = { count: 0, categories: new Map() };
        tagCounts.set(tag, entry);
      }
      entry.count += 1;
      entry.categories.set(link.category, (entry.categories.get(link.category) || 0) + 1);
    }
  }

  const tagNames = [...new Set([...vocabulary, ...tagCounts.keys()])].sort(compareText);
  const tags = tagNames
    .map((name) => {
      const entry = tagCounts.get(name) || { count: 0, categories: new Map() };
      return {
        name,
        count: entry.count,
        categories: [...entry.categories.entries()]
          .sort((a, b) => b[1] - a[1] || compareText(a[0], b[0]))
          .map((pair) => pair[0]),
      };
    })
    .sort((a, b) => b.count - a.count || compareText(a.name, b.name));

  const categoryCounts = new Map();
  for (const link of links) {
    categoryCounts.set(link.category, (categoryCounts.get(link.category) || 0) + 1);
  }

  const categories = CATEGORY_ORDER.map((slug) => ({
    slug,
    label: label(slug),
    count: categoryCounts.get(slug) || 0,
  }));

  const base = {
    version: 1,
    generated_by: 'scripts/build-api.js',
    updated,
  };

  writeJson('api/links.json', {
    ...base,
    title: 'ramani',
    description: 'a map of the good, unsloppy, tasteful web.',
    home_page_url: SITE,
    source: SITE + 'data/links.json',
    schema: SITE + 'data/links.schema.json',
    license: 'MIT',
    order: 'added descending, then title',
    count: entries.length,
    links: entries,
  });

  writeJson('api/tags.json', {
    ...base,
    groups,
    count: tags.filter((tag) => tag.count > 0).length,
    tags,
  });

  writeJson('api/categories.json', {
    ...base,
    count: categories.filter((category) => category.count > 0).length,
    categories,
  });

  writeJson('api/search-index.json', {
    ...base,
    fields: ['id', 'title', 'url', 'why', 'tags', 'category', 'favorite'],
    links: entries.map((link) => [
      link.id,
      link.title,
      link.url,
      link.why,
      link.tags,
      link.category,
      link.favorite,
    ]),
  });

  writeJson('api/feed.json', {
    version: 'https://jsonfeed.org/version/1.1',
    title: 'ramani',
    home_page_url: SITE,
    feed_url: SITE + 'api/feed.json',
    description: 'a map of the good, unsloppy, tasteful web.',
    language: 'en',
    generated_by: 'scripts/build-api.js',
    items: ordered.slice(0, 30).map((link) => ({
      id: link.url,
      url: link.url,
      title: link.title,
      content_text: link.why + '\n\ncategory: ' + label(link.category) + '\ntags: ' + link.tags.join(', '),
      date_published: link.added + 'T00:00:00Z',
      tags: [...new Set([link.category, ...link.tags])],
    })),
  });

  const boards = readBoards();
  writeJson('api/boards.json', {
    ...base,
    count: boards.boards.length,
    boards: boards.boards,
  });

  const liveCategories = categories.filter((category) => category.count > 0);
  const liveTags = tags.filter((tag) => tag.count > 0);
  const favorites = links.filter((link) => link.favorite).sort(byTitle);

  const llms = [
    '## ramani',
    '',
    '> ramani is a hand-curated map of ' + links.length + ' good, unsloppy, tasteful websites across ' +
      liveCategories.length + ' categories and ' + liveTags.length +
      ' tags. every entry has a one-line note on why it is worth keeping. the data is released under the mit licence.',
    '',
    'ramani is a static site. the source data is at ' + SITE + 'data/links.json, the full index is at ' +
      SITE + 'llms-full.txt, and a compact json api is under ' + SITE + 'api/.',
    '',
    '## data',
    '',
    '- [links.json](' + SITE + 'api/links.json): every link, newest first.',
    '- [tags.json](' + SITE + 'api/tags.json): tag counts, groups and the controlled vocabulary.',
    '- [categories.json](' + SITE + 'api/categories.json): category counts.',
    '- [search-index.json](' + SITE + 'api/search-index.json): compact arrays for local search.',
    '- [feed.json](' + SITE + 'api/feed.json): the 30 newest links as json feed.',
    '- [schema](' + SITE + 'data/links.schema.json): json schema for the source data.',
    '- [source](https://github.com/' + REPO + '): the repository, issues and submit a link form.',
    '',
    '## start here',
    '',
  ];

  if (favorites.length) {
    for (const link of favorites) {
      llms.push('- ' + mdLink(link.title, link.url) + ': ' + link.why);
    }
  } else {
    llms.push('- no favourites are marked yet.');
  }

  llms.push('', '## categories', '');
  for (const category of liveCategories) {
    llms.push('- ' + category.label + ': ' + category.count + ' links');
  }

  llms.push('', '## tags', '');
  for (const group of groups) {
    llms.push('- ' + group.name + ': ' + group.tags.join(', '));
  }

  llms.push('', '## about', '');
  llms.push('- made by shadrackovsky.');
  llms.push('- licence: mit.');
  llms.push('- contact: ' + siteEmail() + '.');
  llms.push('- last data update: ' + updated + '.');
  llms.push('');
  write('llms.txt', llms.join('\n'));

  const full = [
    '## ramani full index',
    '',
    '> ramani is a hand-curated map of ' + links.length + ' good, unsloppy, tasteful websites. ' +
      'every entry has a one-line note on why it is worth keeping, one category, and tags from a controlled vocabulary.',
    '',
    links.length + ' links, updated ' + updated + '. source: ' + SITE + 'api/links.json. licence: mit.',
    '',
  ];

  for (const slug of CATEGORY_ORDER) {
    const items = links.filter((link) => link.category === slug).sort(byTitle);
    if (!items.length) continue;
    full.push('## ' + label(slug), '');
    for (const link of items) {
      full.push(
        '- ' + mdLink(link.title, link.url) + ': ' + link.why +
        ' (tags: ' + link.tags.join(', ') + '; added: ' + link.added +
        (link.favorite ? '; favourite' : '') + ')'
      );
    }
    full.push('');
  }

  write('llms-full.txt', full.join('\n'));

  console.log(
    'api rebuilt: ' + links.length + ' links, ' + liveCategories.length + ' categories, ' +
    liveTags.length + ' tags, updated ' + updated
  );
}

main();
