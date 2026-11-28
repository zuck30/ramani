#!/usr/bin/env node
/**
 * check-links.js - report-only liveness check for the directory.
 *
 * It never edits data/links.json. Use --json to write dead-links.json for a
 * ci artifact. Use --fail to exit non-zero when anything needs attention.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { readLinks } = require('./lib/links');
const { ROOT } = require('./lib/site');

const CONCURRENCY = 8;
const TIMEOUT = 10000;
const args = process.argv.slice(2);
const writeJson = args.includes('--json');
const failOnError = args.includes('--fail');
const limitAt = args.indexOf('--limit');
const limit = limitAt === -1 ? 0 : Number.parseInt(args[limitAt + 1], 10);

async function request(url, method) {
  return fetch(url, {
    method,
    redirect: 'follow',
    headers: {
      'user-agent': 'ramani-link-check/1.0 (+https://github.com/zuck30/ramani)',
      accept: 'text/html,application/xhtml+xml',
    },
    signal: AbortSignal.timeout(TIMEOUT),
  });
}

async function check(link) {
  try {
    let response = await request(link.url, 'HEAD');
    if (response.status === 403 || response.status === 405 || response.status === 501) {
      response = await request(link.url, 'GET');
    }
    return {
      url: link.url,
      title: link.title,
      status: response.status,
      ok: response.status < 400,
    };
  } catch (error) {
    return {
      url: link.url,
      title: link.title,
      status: 0,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function main() {
  const allLinks = readLinks();
  const links = limit > 0 ? allLinks.slice(0, limit) : allLinks;
  const results = [];
  let cursor = 0;

  async function worker() {
    while (cursor < links.length) {
      const link = links[cursor];
      cursor += 1;
      results.push(await check(link));
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, links.length) }, worker));

  const failures = results.filter((result) => !result.ok);
  const report = {
    checked: results.length,
    failures: failures.length,
    links: failures,
  };

  if (writeJson) {
    fs.writeFileSync(path.join(ROOT, 'dead-links.json'), JSON.stringify(report, null, 2) + '\n');
  }

  console.log(results.length + ' checked, ' + failures.length + ' need attention');
  for (const failure of failures) {
    console.log((failure.status || 'ERR') + ' ' + failure.url + (failure.error ? ' ' + failure.error : ''));
  }

  if (failOnError && failures.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
