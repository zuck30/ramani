'use strict';

/**
 * search.js - the one ranking implementation.
 *
 * The cli, the mcp server and any future in-browser port should rank links
 * the same way. it is a small bm25 over the fields that already exist, with
 * exact tag filters applied before scoring.
 */

const { normalizeUrl } = require('./links');
const { CATEGORY_ORDER, label } = require('./taxonomy');

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'in',
  'is', 'it', 'of', 'on', 'or', 'that', 'the', 'this', 'to', 'with',
]);

const K1 = 1.4;
const B = 0.75;
const FIELD_WEIGHTS = { title: 3, tags: 2, why: 1, category: 1 };

function compareText(a, b) {
  const left = String(a).toLowerCase();
  const right = String(b).toLowerCase();
  return left < right ? -1 : left > right ? 1 : 0;
}

function tokens(value) {
  return String(value || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token));
}

function tokenMatch(queryToken, documentToken) {
  if (queryToken === documentToken) return 1;
  if (queryToken.length >= 4 && documentToken.startsWith(queryToken)) return 0.8;
  if (documentToken.length >= 4 && queryToken.startsWith(documentToken)) return 0.8;
  return 0;
}

function parseList(value) {
  if (value == null || value === false) return [];
  if (Array.isArray(value)) return value.flatMap(parseList);
  return String(value)
    .split(/[,\s]+/)
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function parseLimit(value, fallback, max) {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number) || number < 1) return fallback;
  return Math.min(number, max || 50);
}

function filterLinks(links, options = {}) {
  const wantedTags = parseList(options.tags);
  const category = options.category ? String(options.category).toLowerCase() : '';

  return links.filter((link) => {
    if (category && link.category !== category) return false;
    if (options.favorite === true && link.favorite !== true) return false;
    if (wantedTags.length) {
      const own = new Set((link.tags || []).map((tag) => tag.toLowerCase()));
      if (!wantedTags.every((tag) => own.has(tag))) return false;
    }
    return true;
  });
}

function buildIndex(links) {
  const docs = links.map((link) => {
    const tf = new Map();
    const add = (value, weight) => {
      for (const token of tokens(value)) {
        tf.set(token, (tf.get(token) || 0) + weight);
      }
    };

    add(link.title, FIELD_WEIGHTS.title);
    add((link.tags || []).join(' '), FIELD_WEIGHTS.tags);
    add(link.why, FIELD_WEIGHTS.why);
    add(link.category, FIELD_WEIGHTS.category);

    let length = 0;
    for (const value of tf.values()) length += value;
    return { link, tf, length };
  });

  const df = new Map();
  for (const doc of docs) {
    for (const token of doc.tf.keys()) {
      df.set(token, (df.get(token) || 0) + 1);
    }
  }

  const total = docs.reduce((sum, doc) => sum + doc.length, 0);
  return {
    docs,
    df,
    total: docs.length,
    averageLength: docs.length ? total / docs.length : 1,
  };
}

function newestFirst(a, b) {
  const favourite = (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0);
  if (favourite !== 0) return favourite;
  const added = String(b.added || '').localeCompare(String(a.added || ''));
  if (added !== 0) return added;
  return compareText(a.title, b.title);
}

function searchLinks(links, options = {}) {
  const limit = parseLimit(options.limit, 10, 50);
  const pool = filterLinks(links, options);
  const queryTokens = tokens(options.query);

  if (!queryTokens.length) {
    return pool.slice().sort(newestFirst).slice(0, limit).map((link) => ({ ...link, score: 0 }));
  }

  const index = buildIndex(pool);
  const queryText = queryTokens.join(' ');
  const wantedTags = parseList(options.tags);

  const results = index.docs
    .map((doc) => {
      let score = 0;

      for (const token of queryTokens) {
        let tf = 0;
        for (const [documentToken, weight] of doc.tf) {
          const match = tokenMatch(token, documentToken);
          if (match) tf += weight * match;
        }
        if (!tf) continue;

        const df = index.df.get(token) || 1;
        const idf = Math.log(1 + (index.total - df + 0.5) / (df + 0.5));
        score += idf * (tf * (K1 + 1)) / (tf + K1 * (1 - B + B * doc.length / index.averageLength));
      }

      const title = String(doc.link.title || '').toLowerCase();
      if (title === queryText) score += 5;
      else if (title.includes(queryText)) score += 2;

      const ownTags = new Set((doc.link.tags || []).map((tag) => tag.toLowerCase()));
      for (const tag of wantedTags) {
        if (ownTags.has(tag)) score += 0.5;
      }
      if (doc.link.favorite) score += 0.25;

      return { link: doc.link, score };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || newestFirst(a.link, b.link))
    .slice(0, limit);

  return results.map((result) => ({
    ...result.link,
    score: Number(result.score.toFixed(4)),
  }));
}

function asUrl(value) {
  const raw = String(value || '').trim();
  if (!raw || /\s/.test(raw)) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(raw)) return 'https://' + raw;
  return '';
}

function asHost(value) {
  const raw = String(value || '').trim().toLowerCase();
  if (!raw || /\s/.test(raw)) return '';
  return raw.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].split(':')[0];
}

function getLink(links, options = {}) {
  const urlInput = options.url ? String(options.url) : '';
  const wantedUrl = urlInput ? normalizeUrl(asUrl(urlInput) || urlInput) : '';
  const wantedTitle = options.title ? String(options.title).trim().toLowerCase() : '';

  if (wantedUrl) {
    const exact = links.find((link) => normalizeUrl(link.url) === wantedUrl);
    if (exact) return exact;
  }

  if (wantedTitle) {
    const exact = links.find((link) => String(link.title).toLowerCase() === wantedTitle);
    if (exact) return exact;
  }

  // `ramani open toppai` should find toppai.co.tz before it falls back to
  // text search and matches a different site with a similar title.
  const wantedHost = asHost(options.url || options.title);
  if (wantedHost.length >= 3) {
    const exactHost = links.find((link) => {
      try {
        return new URL(link.url).hostname.replace(/^www\./, '').toLowerCase().split('.')[0] === wantedHost;
      } catch (error) {
        return false;
      }
    });
    if (exactHost) return exactHost;

    const hostMatches = links.filter((link) => {
      try {
        const host = new URL(link.url).hostname.replace(/^www\./, '').toLowerCase();
        return host.startsWith(wantedHost + '.') || host.startsWith(wantedHost);
      } catch (error) {
        return false;
      }
    });
    if (hostMatches.length === 1) return hostMatches[0];
  }

  const query = options.url || options.title;
  if (!query) return null;
  return searchLinks(links, { query, limit: 1 })[0] || null;
}

function similarLinks(links, options = {}) {
  const limit = parseLimit(options.limit, 5, 50);
  const source = getLink(links, options);
  if (!source) return [];

  const sourceTags = new Set((source.tags || []).map((tag) => tag.toLowerCase()));

  return links
    .filter((link) => link.url !== source.url)
    .map((link) => {
      const tags = new Set((link.tags || []).map((tag) => tag.toLowerCase()));
      let overlap = 0;
      for (const tag of sourceTags) if (tags.has(tag)) overlap += 1;
      const union = new Set([...sourceTags, ...tags]).size;
      const jaccard = union ? overlap / union : 0;
      const score = jaccard * 2 + (link.category === source.category ? 0.5 : 0) + (link.favorite ? 0.1 : 0);
      return { link, score };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || newestFirst(a.link, b.link))
    .slice(0, limit)
    .map((result) => ({ ...result.link, score: Number(result.score.toFixed(4)) }));
}

function randomLinks(links, options = {}) {
  const limit = parseLimit(options.limit, 5, 50);
  const pool = filterLinks(links, options).slice();

  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [pool[index], pool[swap]] = [pool[swap], pool[index]];
  }

  return pool.slice(0, limit).map((link) => ({ ...link, score: 0 }));
}

function dateDaysAgo(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

function parseSince(value, fallbackDays = 7) {
  if (!value) return dateDaysAgo(fallbackDays);
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return String(value);

  const match = String(value).match(/^(\d+)\s*([dwmy])$/i);
  if (!match) return dateDaysAgo(fallbackDays);

  const unit = match[2].toLowerCase();
  const days = Number(match[1]) * (unit === 'w' ? 7 : unit === 'm' ? 30 : unit === 'y' ? 365 : 1);
  return dateDaysAgo(days);
}

function digestLinks(links, options = {}) {
  const since = parseSince(options.since);
  const limit = parseLimit(options.limit, 100, 500);
  const pool = filterLinks(links, options)
    .filter((link) => String(link.added || '') >= since)
    .sort((a, b) => {
      const added = String(b.added || '').localeCompare(String(a.added || ''));
      return added !== 0 ? added : compareText(a.title, b.title);
    });

  return { since, count: pool.length, links: pool.slice(0, limit) };
}

function exportMarkdown(query, links) {
  const lines = ['## ramani export: ' + (query || 'all'), ''];

  if (!links.length) {
    lines.push('no links matched.');
    return lines.join('\n');
  }

  for (const link of links) {
    const title = String(link.title).replace(/[[\]]/g, '');
    lines.push('- [' + title + '](<' + link.url + '>): ' + link.why);
    lines.push('  tags: ' + (link.tags || []).join(', ') + ' | category: ' + link.category);
  }

  return lines.join('\n');
}

function formatDigest(digest) {
  const lines = ['## digest: since ' + digest.since, '', digest.count + ' new links', ''];
  if (!digest.links.length) {
    lines.push('nothing new in that window.');
    return lines.join('\n');
  }
  lines.push(digest.links.map((link, index) => formatLink(link, index + 1)).join('\n\n'));
  return lines.join('\n');
}

function tagReport(links, groups) {
  const counts = new Map();
  for (const link of links) {
    for (const tag of link.tags || []) counts.set(tag, (counts.get(tag) || 0) + 1);
  }

  return groups.map((group) => ({
    name: group.name,
    tags: group.tags.map((name) => ({ name, count: counts.get(name) || 0 })),
  }));
}

function categoryReport(links) {
  const counts = new Map();
  for (const link of links) {
    counts.set(link.category, (counts.get(link.category) || 0) + 1);
  }

  return CATEGORY_ORDER.map((slug) => ({
    slug,
    label: label(slug),
    count: counts.get(slug) || 0,
  }));
}

function stats(links) {
  const tags = new Set();
  const categories = new Set();
  let favorites = 0;
  let updated = '';

  for (const link of links) {
    for (const tag of link.tags || []) tags.add(tag);
    categories.add(link.category);
    if (link.favorite) favorites += 1;
    if (String(link.added || '') > updated) updated = link.added;
  }

  return {
    links: links.length,
    tags: tags.size,
    categories: categories.size,
    favorites,
    updated,
  };
}

function buildBrief(links, options = {}) {
  const limit = parseLimit(options.limit, 5, 50);
  const picks = searchLinks(links, {
    query: options.query,
    tags: options.tags,
    category: options.category,
    limit,
  });

  return {
    query: String(options.query || '').trim(),
    count: picks.length,
    picks: picks.map((link, index) => ({ rank: index + 1, ...link })),
  };
}

function formatLink(link, rank) {
  const lines = [];
  lines.push((rank ? rank + '. ' : '') + link.title);
  lines.push('   ' + link.url);
  lines.push('   ' + link.why);
  lines.push(
    '   tags: ' + (link.tags || []).join(', ') +
    ' | category: ' + link.category +
    (link.favorite ? ' | favourite' : '')
  );
  return lines.join('\n');
}

function formatBrief(brief) {
  const lines = ['## brief: ' + (brief.query || 'untitled'), ''];
  if (!brief.picks.length) {
    lines.push('no links matched. try a broader query or tag.');
    return lines.join('\n');
  }
  for (const link of brief.picks) {
    lines.push(formatLink(link, link.rank));
    lines.push('');
  }
  return lines.join('\n').trimEnd();
}

module.exports = {
  tokens,
  parseList,
  filterLinks,
  searchLinks,
  getLink,
  similarLinks,
  randomLinks,
  stats,
  buildBrief,
  parseSince,
  digestLinks,
  exportMarkdown,
  formatDigest,
  tagReport,
  categoryReport,
  formatLink,
  formatBrief,
};
