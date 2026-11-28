'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const CONFIG_FILE = path.join(ROOT, '_config.yml');

function configValue(key) {
  let text = '';
  try {
    text = fs.readFileSync(CONFIG_FILE, 'utf8');
  } catch (error) {
    return '';
  }

  const re = new RegExp("^" + key + ":\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s#]+))", 'm');
  const match = text.match(re);
  if (!match) return '';
  return (match[1] || match[2] || match[3] || '').trim();
}

const url = (configValue('url') || 'https://zuck30.github.io').replace(/\/+$/, '');
const baseurl = configValue('baseurl').replace(/\/+$/, '');
const SITE = url + baseurl + '/';
const REPO = 'zuck30/ramani';

function siteEmail() {
  return configValue('email') || 'mwalyangashadrack@gmail.com';
}

module.exports = { ROOT, SITE, REPO, siteEmail };
