#!/usr/bin/env node
/**
 * validate.js - checks data/links.json against the repo contract.
 *
 * No dependencies. the json schema in data/links.schema.json is for editors
 * and external tools; this script holds the checks that need the tag
 * vocabulary, duplicate detection and date rules.
 *
 * The checks are exported so the cli and the mcp server can validate a
 * candidate entry before writing it.
 */
'use strict';

const { readLinks, readTagGroups, tagVocabulary, normalizeUrl, linkId } = require('./lib/links');
const { readBoards, validateBoards } = require('./lib/boards');
const { CATEGORY_ORDER } = require('./lib/taxonomy');

const REQUIRED = ['url', 'title', 'why', 'tags', 'category', 'added', 'favorite'];
const OPTIONAL = ['screenshot', 'palette', 'stack', 'fonts', 'region'];
const ALLOWED = new Set([...REQUIRED, ...OPTIONAL]);
const TAG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function isDate(value) {
  if (!DATE_RE.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validateLinks(links, groups) {
  const vocabulary = new Set(tagVocabulary(groups));
  const categories = new Set(CATEGORY_ORDER);
  const errors = [];
  const warnings = [];

  if (!Array.isArray(links)) {
    return {
      errors: ['data/links.json must be an array of link objects.'],
      warnings,
      vocabulary,
      categories,
    };
  }

  const seenVocab = new Set();
  for (const group of groups) {
    for (const tag of group.tags) {
      if (!TAG_RE.test(tag)) {
        errors.push('tags.md: "' + tag + '" is not lowercase and hyphenated');
      }
      if (seenVocab.has(tag)) {
        errors.push('tags.md: "' + tag + '" appears more than once');
      }
      seenVocab.add(tag);
    }
  }

  const seenUrls = new Map();
  const seenIds = new Map();
  const today = new Date().toISOString().slice(0, 10);

  links.forEach((link, index) => {
    const at = 'links[' + index + ']';

    if (!link || typeof link !== 'object' || Array.isArray(link)) {
      errors.push(at + ': must be an object');
      return;
    }

    for (const key of REQUIRED) {
      if (!(key in link)) errors.push(at + ': missing ' + key);
    }
    for (const key of Object.keys(link)) {
      if (!ALLOWED.has(key)) errors.push(at + ': unknown field ' + key);
    }

    if (typeof link.url !== 'string' || !link.url) {
      errors.push(at + '.url: must be a non-empty string');
    } else {
      let parsed = null;
      try {
        parsed = new URL(link.url);
      } catch (error) {
        /* handled below */
      }

      if (!parsed) {
        errors.push(at + '.url: not a valid url');
      } else if (parsed.protocol !== 'https:') {
        errors.push(at + '.url: must use https');
      } else {
        const normalized = normalizeUrl(link.url);
        if (seenUrls.has(normalized)) {
          errors.push(at + '.url: duplicates links[' + seenUrls.get(normalized) + '] (' + normalized + ')');
        } else {
          seenUrls.set(normalized, index);
        }
      }
    }

    if (typeof link.title !== 'string' || !link.title.trim()) {
      errors.push(at + '.title: must be a non-empty string');
    } else {
      if (link.title !== link.title.trim()) errors.push(at + '.title: leading or trailing whitespace');
      if (/[\r\n]/.test(link.title)) errors.push(at + '.title: must be one line');
      if (link.title.length > 120) errors.push(at + '.title: longer than 120 characters');
    }

    if (typeof link.why !== 'string' || !link.why.trim()) {
      errors.push(at + '.why: must be a non-empty string');
    } else {
      if (link.why !== link.why.trim()) errors.push(at + '.why: leading or trailing whitespace');
      if (/[\r\n]/.test(link.why)) errors.push(at + '.why: must be one line');
      if (link.why.length < 10 || link.why.length > 400) errors.push(at + '.why: must be 10 to 400 characters');
      if (/[\u2014\u2013\u00b7]/.test(link.why)) {
        warnings.push(at + '.why: contains an em dash, en dash or middle dot');
      }
    }

    if (!Array.isArray(link.tags) || link.tags.length === 0) {
      errors.push(at + '.tags: must be a non-empty array');
    } else {
      if (link.tags.length > 8) errors.push(at + '.tags: no more than 8 tags');
      const local = new Set();
      link.tags.forEach((tag, tagIndex) => {
        const tagAt = at + '.tags[' + tagIndex + ']';
        if (typeof tag !== 'string' || !TAG_RE.test(tag)) {
          errors.push(tagAt + ': must be lowercase and hyphenated');
          return;
        }
        if (local.has(tag)) errors.push(tagAt + ': duplicate tag ' + tag);
        local.add(tag);
        if (!vocabulary.has(tag)) errors.push(tagAt + ': unknown tag ' + tag + ' (add it to tags.md)');
      });
    }

    if (typeof link.category !== 'string' || !categories.has(link.category)) {
      errors.push(at + '.category: must be one of ' + CATEGORY_ORDER.join(', '));
    }

    if (typeof link.added !== 'string' || !isDate(link.added)) {
      errors.push(at + '.added: must be a valid yyyy-mm-dd date');
    } else if (link.added > today) {
      errors.push(at + '.added: cannot be in the future (' + link.added + ')');
    }

    if (typeof link.favorite !== 'boolean') {
      errors.push(at + '.favorite: must be true or false');
    }

    if (link.screenshot !== undefined) {
      if (typeof link.screenshot !== 'string' || !/^https:\/\//.test(link.screenshot)) {
        errors.push(at + '.screenshot: must be an https url');
      }
    }

    if (link.palette !== undefined) {
      if (!Array.isArray(link.palette) || link.palette.length > 6) {
        errors.push(at + '.palette: must be an array of up to 6 hex colours');
      } else {
        link.palette.forEach((colour, colourIndex) => {
          if (typeof colour !== 'string' || !HEX_RE.test(colour)) {
            errors.push(at + '.palette[' + colourIndex + ']: must look like #112233');
          }
        });
      }
    }

    for (const key of ['stack', 'fonts']) {
      if (link[key] === undefined) continue;
      if (!Array.isArray(link[key]) || link[key].length > 8) {
        errors.push(at + '.' + key + ': must be an array of up to 8 strings');
        continue;
      }
      link[key].forEach((value, valueIndex) => {
        if (typeof value !== 'string' || !value.trim() || value.length > 60) {
          errors.push(at + '.' + key + '[' + valueIndex + ']: must be a short non-empty string');
        }
      });
    }

    if (link.region !== undefined) {
      if (typeof link.region !== 'string' || !link.region.trim() || link.region.length > 40) {
        errors.push(at + '.region: must be a short non-empty string');
      }
    }

    if (typeof link.url === 'string') {
      const id = linkId(link.url);
      if (seenIds.has(id)) {
        errors.push(at + '.url: id ' + id + ' collides with links[' + seenIds.get(id) + ']');
      } else {
        seenIds.set(id, index);
      }
    }
  });

  return { errors, warnings, vocabulary, categories };
}

function main() {
  const links = readLinks();
  const groups = readTagGroups();
  const result = validateLinks(links, groups);
  if (Array.isArray(links)) result.errors.push(...validateBoards(readBoards(), links));

  for (const warning of result.warnings) console.warn('warning: ' + warning);

  if (result.errors.length) {
    for (const error of result.errors) console.error('error: ' + error);
    console.error(
      '\ninvalid: ' + result.errors.length + ' error' + (result.errors.length === 1 ? '' : 's') +
      ' in ' + (Array.isArray(links) ? links.length : 0) + ' links'
    );
    process.exit(1);
  }

  console.log(
    'ok: ' + links.length + ' links, ' + result.vocabulary.size + ' tags, ' +
    CATEGORY_ORDER.length + ' categories'
  );
  if (result.warnings.length) {
    console.log(result.warnings.length + ' warning' + (result.warnings.length === 1 ? '' : 's'));
  }
}

if (require.main === module) main();

module.exports = { validateLinks };
