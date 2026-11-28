'use strict';

/**
 * boards.js - named collections of links.
 *
 * A board is a shareable shortlist for a project. the source of truth is
 * data/boards.json; a symlink in _data lets jekyll read the same file.
 */

const fs = require('fs');
const path = require('path');
const { ROOT } = require('./site');
const { normalizeUrl } = require('./links');

const BOARDS_FILE = path.join(ROOT, 'data', 'boards.json');
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function emptyBoards() {
  return { version: 1, boards: [] };
}

function readBoards() {
  try {
    const data = JSON.parse(fs.readFileSync(BOARDS_FILE, 'utf8'));
    if (!data || !Array.isArray(data.boards)) return emptyBoards();
    return data;
  } catch (error) {
    return emptyBoards();
  }
}

function writeBoards(data) {
  fs.writeFileSync(BOARDS_FILE, JSON.stringify(data, null, 2) + '\n');
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function findBoard(data, name) {
  const slug = slugify(name);
  const plain = String(name || '').toLowerCase().trim();
  return (data.boards || []).find(
    (board) => board.name === slug || String(board.title || '').toLowerCase() === plain
  );
}

function createBoard(data, name, options = {}) {
  const slug = slugify(name);
  if (!slug) throw new Error('board name is required');
  if (findBoard(data, slug)) throw new Error('board already exists: ' + slug);

  const board = {
    name: slug,
    title: String(options.title || name).trim(),
    description: String(options.description || '').trim(),
    urls: [],
  };
  data.boards.push(board);
  return board;
}

function addUrl(data, name, url, options = {}) {
  let board = findBoard(data, name);
  if (!board) board = createBoard(data, name, options);
  if (!board.urls.includes(url)) board.urls.push(url);
  return board;
}

function removeUrl(data, name, url) {
  const board = findBoard(data, name);
  if (!board) return null;
  board.urls = board.urls.filter((item) => item !== url);
  return board;
}

function validateBoards(data, links) {
  const errors = [];
  if (!data || data.version !== 1 || !Array.isArray(data.boards)) {
    return ['data/boards.json: must contain version 1 and a boards array'];
  }
  if (!Array.isArray(links)) return ['data/links.json: must be an array before boards can be checked'];

  const known = new Set(links.map((link) => normalizeUrl(link.url)));
  const names = new Set();

  data.boards.forEach((board, index) => {
    const at = 'boards[' + index + ']';
    if (!board || typeof board !== 'object') {
      errors.push(at + ': must be an object');
      return;
    }
    if (typeof board.name !== 'string' || !NAME_RE.test(board.name)) {
      errors.push(at + '.name: must be lowercase and hyphenated');
    } else if (names.has(board.name)) {
      errors.push(at + '.name: duplicate board ' + board.name);
    } else {
      names.add(board.name);
    }
    if (typeof board.title !== 'string' || !board.title.trim() || board.title.length > 120) {
      errors.push(at + '.title: must be 1 to 120 characters');
    }
    if (typeof board.description !== 'string' || board.description.length > 400) {
      errors.push(at + '.description: must be a string up to 400 characters');
    }
    if (!Array.isArray(board.urls)) {
      errors.push(at + '.urls: must be an array');
      return;
    }

    const seen = new Set();
    board.urls.forEach((url, urlIndex) => {
      const urlAt = at + '.urls[' + urlIndex + ']';
      if (typeof url !== 'string' || !/^https:\/\//.test(url)) {
        errors.push(urlAt + ': must be an https url');
        return;
      }
      const key = normalizeUrl(url);
      if (seen.has(key)) errors.push(urlAt + ': duplicate url');
      seen.add(key);
      if (!known.has(key)) errors.push(urlAt + ': not in data/links.json (' + url + ')');
    });
  });

  return errors;
}

module.exports = {
  BOARDS_FILE,
  emptyBoards,
  readBoards,
  writeBoards,
  slugify,
  findBoard,
  createBoard,
  addUrl,
  removeUrl,
  validateBoards,
};
