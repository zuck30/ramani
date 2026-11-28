'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const { ROOT } = require('./site');

const DATA_FILE = path.join(ROOT, 'data', 'links.json');
const TAGS_FILE = path.join(ROOT, 'tags.md');
const CACHE_DIR = process.env.XDG_CACHE_HOME
  ? path.join(process.env.XDG_CACHE_HOME, 'ramani')
  : path.join(os.homedir(), '.cache', 'ramani');
const CACHE_DATA_FILE = path.join(CACHE_DIR, 'links.json');

// Build scripts always read the checked-in data. the cli and mcp server use
// this resolver so an installed copy can fall back to `ramani sync`.
function resolveDataFile() {
  if (process.env.RAMANI_DATA) return path.resolve(process.env.RAMANI_DATA);
  if (fs.existsSync(DATA_FILE)) return DATA_FILE;
  if (fs.existsSync(CACHE_DATA_FILE)) return CACHE_DATA_FILE;
  return DATA_FILE;
}

function readLinks(file = DATA_FILE) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/**
 * Read the tag groups from the front matter of tags.md. The format is small
 * and fixed, so a full yaml parser would be more dependency than it is worth.
 */
function readTagGroups() {
  const text = fs.readFileSync(TAGS_FILE, 'utf8');
  const parts = text.split(/^---\s*$/m);
  const front = parts.length > 1 ? parts[1] : '';
  const groups = [];
  let current = null;

  for (const line of front.split(/\r?\n/)) {
    const name = line.match(/^\s*-\s*name:\s*(.+?)\s*$/);
    if (name) {
      current = { name: name[1], tags: [] };
      groups.push(current);
      continue;
    }

    const tags = line.match(/^\s*tags:\s*\[([^\]]*)\]\s*$/);
    if (tags && current) {
      current.tags = tags[1].split(',').map((tag) => tag.trim()).filter(Boolean);
    }
  }

  return groups;
}

function tagVocabulary(groups) {
  return [...new Set(groups.flatMap((group) => group.tags))];
}

function latestDate(links) {
  let latest = '';
  for (const link of links) {
    if (typeof link.added === 'string' && link.added > latest) latest = link.added;
  }
  return latest;
}

/**
 * Normalise a url for duplicate detection. Protocol and leading www are
 * ignored, the hash is dropped, and a trailing slash does not matter.
 */
function normalizeUrl(raw) {
  try {
    const url = new URL(String(raw));
    url.hash = '';
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    return host + pathname + (url.search || '');
  } catch (error) {
    return String(raw).trim().toLowerCase();
  }
}

function slugify(raw) {
  try {
    const url = new URL(String(raw));
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    const pathname = url.pathname.replace(/\/+$/, '');
    return (host + pathname)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  } catch (error) {
    return '';
  }
}

/**
 * A readable, stable id. the short hash keeps two urls that slugify the same
 * from colliding, and does not change when the dataset is reordered.
 */
function linkId(raw) {
  const slug = slugify(raw);
  const hash = crypto.createHash('sha1').update(String(raw)).digest('hex').slice(0, 6);
  return slug ? slug + '-' + hash : 'link-' + hash;
}

module.exports = {
  DATA_FILE,
  TAGS_FILE,
  CACHE_DATA_FILE,
  resolveDataFile,
  readLinks,
  readTagGroups,
  tagVocabulary,
  latestDate,
  normalizeUrl,
  slugify,
  linkId,
};
