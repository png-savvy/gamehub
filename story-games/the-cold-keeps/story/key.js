'use strict';
// A spoken line's key names its voice clip: public/voice/<key>.mp3
const { createHash } = require('node:crypto');
exports.voiceKey = (who, text) => createHash('sha1').update(who + '|' + text).digest('hex').slice(0, 12);
