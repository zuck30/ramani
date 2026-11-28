'use strict';

/**
 * prompt.js - the brief prompt shared by the cli and the mcp server.
 *
 * It never calls a model. It only assembles a deterministic prompt from the
 * references that search already found.
 */

const BRIEF_INSTRUCTIONS = `you are helping with a design or product brief.

use the ramani references below. for each one:
- name the concrete pattern worth stealing, not a vague compliment.
- say what it does well in one short line.
- if a reference does not fit, ignore it.

keep the prose lowercase, calm and direct. no emoji, no exclamation marks, no em dashes.
finish with one sentence on the direction you would take.`;

function briefPromptText(brief, formattedBrief) {
  return [
    BRIEF_INSTRUCTIONS,
    '',
    'project: ' + (String(brief.query || '').trim() || 'untitled'),
    '',
    formattedBrief,
  ].join('\n');
}

module.exports = { BRIEF_INSTRUCTIONS, briefPromptText };
