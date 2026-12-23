'use strict';
// A spoken line's key: names its voice clip (public/voice/<key>.mp3) and its direction (direction/*.json).
const { createHash } = require('node:crypto');

const keys = new Map();
function voiceKey(line) {
  const k = (line.radio ? '@' : line.thought ? '~' : '') + line.who + '|' + line.text;
  if (!keys.has(k)) keys.set(k, createHash('sha1').update(k).digest('hex').slice(0, 12));
  return keys.get(k);
}
module.exports = { voiceKey };
