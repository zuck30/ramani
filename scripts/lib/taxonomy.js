'use strict';

/**
 * taxonomy.js - the category vocabulary.
 *
 * Keep this order stable. the readme, the static api and the tests all read
 * categories from here, so a new category has one source of truth.
 */
const CATEGORY_ORDER = [
  'landing-pages',
  'saas-dashboards',
  'fintech',
  'corporate-defence',
  'agriculture-farms',
  'food-beverage',
  'education',
  'portfolios-creative',
  'local-tanzania',
  'resources',
  'reading',
];

function label(slug) {
  return slug.replace(/-/g, ' ');
}

module.exports = { CATEGORY_ORDER, label };
