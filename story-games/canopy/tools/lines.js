'use strict';
// Every spoken line the story can produce, keyed by its voice clip: node tools/lines.js [runs] > lines.json
// Random runs find the lines that depend on state; endings are added directly.
const { voiceKey } = require('../engine');
const DIRECTION = require('../direction');
const { CHARACTERS } = require('../direction/bible');
const story = require('../story');
const { playthrough } = require('./playthrough');

function collect(runs = 12000) {
  const all = {};
  const add = (l) => {
    const key = voiceKey(l);
    if (all[key]) return;
    const flags = { radio: !!l.radio, thought: !!l.thought };
    // voice and prompt drive Gemini: the cast's voice from direction/bible.js, and this line's acting direction
    // pace, volume and emotion only nudge Edge's rate and pitch; the voice itself never changes
    const d = DIRECTION.forKey(key)?.voice || {};
    all[key] = { who: l.who, text: l.text, ...flags, pace: d.pace, volume: d.volume, emotion: d.emotion, voice: CHARACTERS[l.who].voice.gemini, prompt: DIRECTION.voicePrompt(key, l.who, flags) };
  };
  for (let i = 1; i <= runs; i++) playthrough(i, { onLine: add });
  for (const e of story.endings) for (const text of e.epilogue) add({ who: e.who, text, radio: e.who === 'LUZ', thought: false });
  // what they say to the players afterwards
  for (const [who, c] of Object.entries(require('../story/character').cast)) for (const text of c.says) add({ who, text });
  return all;
}

module.exports = { collect };
if (require.main === module) process.stdout.write(JSON.stringify(collect(Number(process.argv[2] || 12000)), null, 1));
