'use strict';

/**
 * add.js - captures a url and turns it into a candidate links.json entry.
 *
 * The fetch is best effort. a failed fetch never blocks a manual entry, but
 * the candidate still has to pass scripts/validate.js before it is written.
 * dryRun is the default; writing also regenerates the api and readme.
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const { ROOT } = require('./site');
const { DATA_FILE, readLinks, readTagGroups, tagVocabulary, normalizeUrl } = require('./links');
const { validateLinks } = require('../validate');
const { CATEGORY_ORDER } = require('./taxonomy');

const CATEGORY_HINTS = [
  { slug: 'fintech', words: ['fintech', 'bank', 'banking', 'payment', 'payments', 'finance', 'financial', 'invest', 'investment', 'crypto', 'wallet', 'payroll', 'invoice', 'billing', 'loan', 'insurance'] },
  { slug: 'saas-dashboards', words: ['saas', 'dashboard', 'analytics', 'crm', 'workspace', 'platform', 'observability', 'monitoring', 'database', 'software'] },
  { slug: 'education', words: ['education', 'edtech', 'learn', 'learning', 'course', 'courses', 'school', 'university', 'tutor', 'curriculum', 'bootcamp'] },
  { slug: 'portfolios-creative', words: ['portfolio', 'studio', 'designer', 'photographer', 'artist', 'creative', 'agency', 'case study'] },
  { slug: 'local-tanzania', words: ['tanzania', 'dar es salaam', 'arusha', 'zanzibar', 'dodoma', 'mwanza'] },
  { slug: 'corporate-defence', words: ['defence', 'defense', 'aerospace', 'military', 'missile', 'drone'] },
  { slug: 'agriculture-farms', words: ['farm', 'farming', 'agriculture', 'agri', 'crop', 'harvest', 'livestock', 'dairy'] },
  { slug: 'food-beverage', words: ['food', 'restaurant', 'cafe', 'coffee', 'drink', 'beverage', 'brewery', 'kitchen', 'juice'] },
  { slug: 'resources', words: ['tool', 'tools', 'docs', 'documentation', 'reference', 'library', 'fonts', 'icons', 'template', 'converter', 'generator', 'directory'] },
  { slug: 'reading', words: ['blog', 'essay', 'article', 'newsletter', 'journal', 'reading', 'writing', 'book'] },
];

const CATEGORY_TAGS = {
  'landing-pages': [],
  'saas-dashboards': ['saas'],
  fintech: ['fintech'],
  'corporate-defence': ['defence'],
  'agriculture-farms': ['farm'],
  'food-beverage': ['food'],
  education: ['education'],
  'portfolios-creative': ['portfolio', 'design'],
  'local-tanzania': ['tanzania', 'africa'],
  resources: ['reference'],
  reading: ['reading'],
};

const TAG_HINTS = {
  dark: ['dark', 'dark mode', 'night', 'black'],
  light: ['light', 'light mode', 'white', 'day'],
  colorful: ['colorful', 'colourful', 'vibrant', 'bright', 'gradient'],
  monochrome: ['monochrome', 'black and white', 'grayscale'],
  minimal: ['minimal', 'simple', 'clean', 'quiet', 'restrained'],
  brutalist: ['brutalist', 'raw', 'harsh'],
  glass: ['glass', 'frosted', 'blur'],
  editorial: ['editorial', 'magazine', 'journal', 'news'],
  playful: ['playful', 'fun', 'friendly', 'whimsical'],
  cinematic: ['cinematic', 'film', 'movie', 'immersive'],
  motion: ['motion', 'animation', 'animate', 'animated'],
  'scroll-driven': ['scroll-driven', 'parallax', 'scroll'],
  cursor: ['cursor'],
  fintech: ['fintech', 'bank', 'banking', 'payment', 'payments', 'finance', 'financial', 'invest', 'investment', 'crypto', 'wallet', 'payroll', 'invoice', 'billing', 'loan', 'insurance'],
  saas: ['saas', 'platform', 'software', 'app', 'workspace', 'dashboard', 'crm'],
  agency: ['agency', 'studio', 'consultancy'],
  ecommerce: ['ecommerce', 'shop', 'store', 'commerce', 'retail'],
  education: ['education', 'learn', 'learning', 'course', 'school', 'university', 'tutor', 'curriculum', 'bootcamp'],
  edtech: ['edtech'],
  gov: ['government', 'gov', 'council', 'city of', 'ministry', 'public sector'],
  nonprofit: ['nonprofit', 'non-profit', 'charity', 'foundation', 'ngo', 'social justice'],
  farm: ['farm', 'farming', 'agriculture', 'agri', 'crop', 'harvest', 'livestock'],
  food: ['food', 'restaurant', 'cafe', 'coffee', 'drink', 'beverage', 'brewery', 'kitchen', 'juice'],
  travel: ['travel', 'tourism', 'hotel', 'flight', 'destination', 'safari'],
  defence: ['defence', 'defense', 'aerospace', 'military', 'missile', 'drone'],
  dev: ['developer', 'dev', 'engineering', 'sdk', 'api', 'open source', 'open-source', 'github', 'docs'],
  design: ['design', 'designer', 'ux', 'ui', 'figma', 'creative'],
  ai: ['ai', 'artificial intelligence', 'machine learning', 'ml', 'llm', 'model', 'agent'],
  cloud: ['cloud', 'hosting', 'server', 'infrastructure', 'aws', 'azure', 'gcp'],
  hardware: ['hardware', 'device', 'robotics', 'chip', 'electronics'],
  oss: ['open source', 'open-source', 'oss', 'github'],
  privacy: ['privacy', 'encrypted', 'secure', 'security'],
  marketing: ['marketing', 'seo', 'growth', 'brand'],
  media: ['media', 'news', 'publication', 'magazine', 'streaming'],
  sports: ['sport', 'sports', 'football', 'racing', 'motorsport', 'club'],
  health: ['health', 'medical', 'clinic', 'wellness', 'care'],
  security: ['security', 'cybersecurity', 'defence', 'defense'],
  communications: ['communications', 'public relations', 'pr'],
  gaming: ['gaming', 'game', 'esports', 'games'],
  api: ['api', 'developer platform', 'endpoint', 'sdk'],
  'open-source': ['open source', 'open-source', 'oss', 'github'],
  developer: ['developer', 'dev'],
  frontend: ['frontend', 'front-end', 'react', 'vue', 'css'],
  'software-engineer': ['software engineer', 'engineering'],
  ml: ['machine learning', 'ml'],
  'chinese-ai': ['chinese ai', 'china ai'],
  portfolio: ['portfolio', 'case study', 'work'],
  reference: ['reference', 'docs', 'documentation', 'guide', 'handbook', 'library', 'archive'],
  template: ['template', 'boilerplate', 'starter'],
  tool: ['tool', 'converter', 'generator', 'calculator', 'editor', 'compiler'],
  reading: ['reading', 'essay', 'blog', 'article', 'newsletter', 'journal'],
  tanzania: ['tanzania', 'dar es salaam', 'arusha', 'zanzibar', 'dodoma', 'mwanza'],
  kenya: ['kenya', 'nairobi', 'mombasa'],
  africa: ['africa', 'african', 'nigeria', 'ghana', 'south africa', 'uganda', 'rwanda'],
  global: [],
};

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function scoreWords(text, words) {
  const haystack = String(text || '').toLowerCase();
  let score = 0;

  for (const word of words) {
    const phrase = String(word).toLowerCase().trim();
    if (!phrase) continue;
    const re = new RegExp('(^|[^a-z0-9])' + escapeRegExp(phrase) + '([^a-z0-9]|$)', 'gi');
    const matches = haystack.match(re);
    if (matches) score += matches.length;
  }

  return score;
}

function decodeEntities(value) {
  const fromCodePoint = (number) => {
    try {
      return String.fromCodePoint(number);
    } catch (error) {
      return '';
    }
  };

  return String(value)
    .replace(/&#x([0-9a-f]+);/gi, (match, hex) => fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (match, number) => fromCodePoint(Number.parseInt(number, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

function stripTags(value) {
  return String(value)
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
}

function metaTags(html) {
  const tags = {};
  const re = /<meta\b[^>]*>/gi;
  let match;

  while ((match = re.exec(html))) {
    const tag = match[0];
    const attr = (name) => {
      const found = tag.match(new RegExp(name + '\\s*=\\s*("([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i'));
      return found ? (found[2] || found[3] || found[4] || '') : '';
    };

    const key = (attr('property') || attr('name') || '').toLowerCase();
    const content = attr('content');
    if (key && content && !tags[key]) tags[key] = decodeEntities(content).trim();
  }

  return tags;
}

function detectFonts(html) {
  const found = new Set();
  const re = /fonts\.googleapis\.com\/css2?\?([^"']+)/gi;
  let match;

  while ((match = re.exec(html))) {
    const query = new URLSearchParams(match[1].replace(/&amp;/g, '&'));
    for (const family of query.getAll('family')) {
      const name = family.split(':')[0].replace(/\+/g, ' ').trim();
      if (name) found.add(name);
    }
  }

  return [...found].slice(0, 8);
}

function detectStack(html, meta) {
  const haystack = String(html).toLowerCase();
  const generator = String(meta.generator || '').toLowerCase();
  const found = new Set();

  if (haystack.includes('__next_data__') || haystack.includes('/_next/')) found.add('next.js');
  if (haystack.includes('__nuxt__') || haystack.includes('/_nuxt/')) found.add('nuxt');
  if (haystack.includes('astro-island') || haystack.includes('/_astro/')) found.add('astro');
  if (haystack.includes('sveltekit') || haystack.includes('data-svelte')) found.add('sveltekit');
  if (haystack.includes('webflow')) found.add('webflow');
  if (haystack.includes('framer')) found.add('framer');
  if (haystack.includes('wp-content')) found.add('wordpress');
  if (haystack.includes('cdn.shopify.com')) found.add('shopify');
  if (haystack.includes('ghost')) found.add('ghost');

  for (const name of ['next.js', 'nuxt', 'astro', 'sveltekit', 'webflow', 'framer', 'wordpress', 'shopify', 'ghost', 'jekyll', 'hugo']) {
    if (generator.includes(name)) found.add(name);
  }

  return [...found];
}

function cleanTitle(value, fallback) {
  const title = decodeEntities(stripTags(value || '')).replace(/\s+/g, ' ').trim();
  return (title || fallback || '').slice(0, 120);
}

function cleanWhy(value, fallback) {
  let why = decodeEntities(stripTags(value || ''))
    .replace(/\s+/g, ' ')
    .replace(/[\u2014\u2013\u00b7]/g, ',')
    .trim();

  if (!why || why.length < 10) why = fallback || why;
  if (why.length > 250) {
    why = why.slice(0, 250).replace(/\s+\S*$/, '') + '.';
  }

  return why.slice(0, 400);
}

function suggestCategory(text) {
  let best = { slug: 'landing-pages', score: 0 };

  for (const hint of CATEGORY_HINTS) {
    const score = scoreWords(text, hint.words);
    if (score > best.score) best = { slug: hint.slug, score };
  }

  return CATEGORY_ORDER.includes(best.slug) ? best.slug : 'landing-pages';
}

function suggestTags(text, category, vocabulary) {
  const scores = new Map();

  for (const [tag, words] of Object.entries(TAG_HINTS)) {
    if (!vocabulary.has(tag)) continue;
    const score = scoreWords(text, words);
    if (score > 0) scores.set(tag, score);
  }

  for (const tag of CATEGORY_TAGS[category] || []) {
    if (vocabulary.has(tag)) scores.set(tag, (scores.get(tag) || 0) + 1.5);
  }

  const regions = ['tanzania', 'kenya', 'africa'];
  const hasRegion = regions.some((tag) => scores.has(tag));
  if (!hasRegion && vocabulary.has('global')) {
    scores.set('global', (scores.get('global') || 0) + 1);
  }

  const tags = [...scores.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map((entry) => entry[0])
    .slice(0, 5);

  if (!tags.length && vocabulary.has('global')) tags.push('global');
  return tags;
}

async function fetchMetadata(url) {
  const response = await fetch(url, {
    headers: {
      'user-agent': 'ramani-add/1.0 (+https://github.com/zuck30/ramani)',
      accept: 'text/html,application/xhtml+xml',
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) throw new Error('fetch responded ' + response.status);
  const html = await response.text();
  const meta = metaTags(html);
  const titleTag = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = meta['og:title'] || meta['twitter:title'] || (titleTag ? titleTag[1] : '');
  const description = meta['og:description'] || meta.description || meta['twitter:description'] || '';

  return {
    url: response.url || url,
    title: cleanTitle(title, ''),
    description: cleanWhy(description, ''),
    site_name: cleanTitle(meta['og:site_name'] || '', ''),
    theme: String(meta['theme-color'] || '').trim(),
    stack: detectStack(html, meta),
    fonts: detectFonts(html),
  };
}

function normalizeInputUrl(raw) {
  let value = String(raw || '').trim();
  if (!value) return '';
  if (value.startsWith('//')) value = 'https:' + value;
  else if (!/^https?:\/\//i.test(value)) value = 'https://' + value;

  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    url.protocol = 'https:';
    url.hash = '';
    return url.toString();
  } catch (error) {
    return '';
  }
}

function regenerate() {
  for (const script of ['build-api.js', 'build-readme.js']) {
    const result = spawnSync(process.execPath, [path.join(ROOT, 'scripts', script)], {
      encoding: 'utf8',
    });
    if (result.status !== 0) {
      throw new Error(script + ' failed: ' + (result.stderr || result.stdout || 'unknown error').trim());
    }
  }
}

async function addLink(options = {}) {
  if (!fs.existsSync(DATA_FILE)) {
    return {
      ok: false,
      reason: 'no-repo',
      error: 'ramani add needs the repository checkout. use ramani sync for read-only data.',
    };
  }

  const url = normalizeInputUrl(options.url);
  if (!url) {
    return { ok: false, reason: 'invalid-url', error: 'a valid https url is required' };
  }

  const links = readLinks();
  const normalized = normalizeUrl(url);
  const duplicate = links.find((link) => normalizeUrl(link.url) === normalized);
  if (duplicate) {
    return { ok: false, reason: 'duplicate', existing: duplicate };
  }

  const fetchPage = options.fetchPage !== false;
  let meta = { url, title: '', description: '', site_name: '', theme: '', stack: [], fonts: [] };
  let fetchError = '';

  if (fetchPage) {
    try {
      meta = await fetchMetadata(url);
    } catch (error) {
      fetchError = error instanceof Error ? error.message : String(error);
    }
  }

  const parsed = new URL(url);
  const host = parsed.hostname.replace(/^www\./, '');
  const text = [
    options.title,
    meta.title,
    meta.description,
    meta.site_name,
    host,
    parsed.pathname,
  ].filter(Boolean).join(' ');

  const groups = readTagGroups();
  const vocabulary = new Set(tagVocabulary(groups));
  const category = options.category || suggestCategory(text);
  const tags = options.tags
    ? (Array.isArray(options.tags) ? options.tags : String(options.tags).split(/[,\s]+/)).filter(Boolean)
    : suggestTags(text, category, vocabulary);

  const entry = {
    url,
    title: cleanTitle(options.title || meta.title || meta.site_name, host),
    why: cleanWhy(
      options.why || meta.description,
      'a site worth keeping; add a specific note before committing.'
    ),
    tags,
    category,
    added: options.added || new Date().toISOString().slice(0, 10),
    favorite: options.favorite === true,
  };

  if (meta.stack && meta.stack.length) entry.stack = meta.stack.slice(0, 8);
  if (meta.fonts && meta.fonts.length) entry.fonts = meta.fonts.slice(0, 8);
  if (/^#[0-9a-fA-F]{6}$/.test(meta.theme || '')) entry.palette = [meta.theme];
  const regionTag = tags.find((tag) => ['tanzania', 'kenya', 'africa', 'global'].includes(tag));
  if (regionTag) entry.region = regionTag;

  const check = validateLinks([...links, entry], groups);
  if (check.errors.length) {
    return {
      ok: false,
      reason: 'invalid',
      errors: check.errors,
      warnings: check.warnings,
      entry,
      meta,
      fetch_error: fetchError,
    };
  }

  const notes = [];
  if (fetchError) notes.push('could not fetch the page: ' + fetchError);
  if (!options.why && !meta.description) notes.push('why is a placeholder; edit it before committing.');
  if (!options.tags || !options.category) notes.push('some tags or the category are keyword suggestions; review them.');

  if (options.dryRun !== false) {
    return {
      ok: true,
      dry_run: true,
      entry,
      meta,
      fetch_error: fetchError,
      notes,
    };
  }

  const original = fs.readFileSync(DATA_FILE, 'utf8');
  fs.writeFileSync(DATA_FILE, JSON.stringify([...links, entry], null, 2) + '\n');

  try {
    regenerate();
  } catch (error) {
    fs.writeFileSync(DATA_FILE, original);
    try {
      regenerate();
    } catch (restoreError) {
      /* the original data is back; report the first failure. */
    }
    return {
      ok: false,
      reason: 'build-failed',
      error: error instanceof Error ? error.message : String(error),
      entry,
      meta,
      fetch_error: fetchError,
    };
  }

  return {
    ok: true,
    dry_run: false,
    entry,
    meta,
    fetch_error: fetchError,
    generated: ['api/', 'llms.txt', 'llms-full.txt', 'README.md'],
  };
}

module.exports = {
  addLink,
  fetchMetadata,
  suggestCategory,
  suggestTags,
  normalizeInputUrl,
  regenerate,
};
