'use strict';
// Loads the per-line direction (ch1..ch6, endings) and turns it into what the game and the generators use:
//   forKey(key)    -> { shot, voice, scene, chapter } for a spoken line (key = voice clip key)
//   establish(id)  -> the shot id shown during a scene's choice or action, if the scene has one
//   shots          -> every directed shot by id, in the same shape as story/shots.js ({ place, cast, desc, move })
//   prompt(id)     -> the full image prompt for Gemini (style, camera, set, characters in their current state, props)
//   short(id)      -> a compact prompt for small local models
//   voicePrompt(key, who) -> the system instruction for a Gemini voice
const fs = require('fs');
const path = require('path');
const { WORLD, STYLE, CAMERA, PROPS, CHARACTERS, SETS } = require('./bible');

const FILES = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'endings'];
const byKey = new Map();
const byScene = new Map();
const shots = {};

FILES.forEach((name, i) => {
  const file = path.join(__dirname, name + '.json');
  if (!fs.existsSync(file)) return;
  const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  const ch = Math.min(i, 5); // endings use the chapter-6 looks
  for (const [sceneId, sc] of Object.entries(doc.scenes || {})) {
    byScene.set(sceneId, sc);
    const add = (sh) => {
      const set = sh.set || sc.set;
      shots[sh.id] = { place: set, cast: sh.cast || [], desc: sh.frame, move: sh.move, dir: { ...sh, set, ch, light: sh.light || sc.light, mood: sc.mood, scene: sceneId, chapter: name } };
    };
    if (sc.establish) add(sc.establish);
    for (const [key, d] of Object.entries(sc.lines || {})) {
      add(d.shot);
      // a line used in two scenes keeps the first scene's direction
      if (!byKey.has(key)) byKey.set(key, { shot: d.shot.id, voice: d.voice, scene: sceneId, chapter: name });
    }
  }
});

const forKey = (key) => byKey.get(key) || null;
const establish = (sceneId) => byScene.get(sceneId)?.establish?.id || null;
// the first image of a scene: its establishing shot, or the shot of its first line (used on chapter title cards)
const first = (sceneId) => {
  const sc = byScene.get(sceneId);
  return sc ? sc.establish?.id || Object.values(sc.lines || {})[0]?.shot.id || null : null;
};

// props are added to a prompt when the frame mentions them
const PROP_WORDS = {
  gull: /\bgull\b|\bplane\b|cockpit|cabin|wing|propeller|fuselage/i,
  cooler: /cooler|vaccine box|\bthe box\b/i,
  ledger: /ledger/i,
  case: /\bcase\b|briefcase/i,
  radio: /\bradio\b/i,
  flare: /flare/i,
  machete: /machete/i,
  medkit: /medkit|first-aid|first aid/i,
  trucks: /truck|pickup/i,
  boat: /speedboat|vargas's boat/i,
  canoe: /canoe|dugout/i,
};

function prompt(id) {
  const s = shots[id];
  if (!s) return null;
  const d = s.dir;
  const set = SETS[d.set];
  const who = (s.cast || []).map((c) => {
    const k = CHARACTERS[c];
    return `${k.name}: ${k.look} Right now: ${k.states[d.ch]}.`;
  });
  const props = Object.keys(PROP_WORDS).filter((p) => PROP_WORDS[p].test(d.frame) || (p === 'gull' && ['cabin', 'storm', 'kapok'].includes(d.set)));
  return [
    STYLE.prompt,
    `Camera: ${CAMERA.sizes[d.size]}; ${CAMERA.angles[d.angle]}; ${d.lens} lens.`,
    `The image: ${d.frame}`,
    `Setting: ${set.name}. ${set.look} Light: ${(d.light || set.light).replace(/\.+$/, '')}. Mood: ${(d.mood || '').replace(/\.+$/, '')}.`,
    who.length ? `Characters (match the attached reference sheets exactly; nobody else is in frame unless described as background): ${who.join(' ')}` : 'No main characters are in this image.',
    props.length ? `Recurring objects (always drawn exactly like this): ${props.map((p) => PROPS[p]).join(' ')}` : '',
    `Framing for a projector: ${STYLE.projector.slice(1, 5).join(' ')}`,
    STYLE.negative,
  ]
    .filter(Boolean)
    .join('\n');
}

const SHORT_LOOKS = {
  ROSA: 'Latina woman pilot, dark braid, olive flight jacket',
  TEO: 'Indigenous teen boy in a red number 9 football jersey',
  SAM: 'older Black doctor, grey beard, round glasses, pale blue shirt',
  GRANT: 'pale balding American man in a cream linen suit',
  VARGAS: 'silver-haired Latin man, white moustache, dark green poncho',
  BRITO: 'bald heavy thug, mirrored sunglasses, rifle',
  LUZ: 'plump grey-haired woman with a radio headset',
  ANA: 'thin Indigenous woman in a yellow dress',
};
function short(id) {
  const s = shots[id];
  if (!s) return null;
  const d = s.dir;
  const frame = d.frame.split(/\s+/).slice(0, 55).join(' ');
  const cast = (s.cast || []).map((c) => SHORT_LOOKS[c]).join('; ');
  return `painterly cinematic animated film still, ${CAMERA.sizes[d.size].split(':')[0]}, ${frame} ${cast ? '(' + cast + ')' : ''} ${SETS[d.set].name}, ${d.light || SETS[d.set].light}, rich colors`;
}

function voicePrompt(key, who, flags = {}) {
  const k = CHARACTERS[who];
  const v = k.voice;
  const d = byKey.get(key)?.voice;
  return [
    `You are a professional voice actor performing one line of dialogue in a cinematic jungle thriller. ${WORLD.replace(/\s+/g, ' ').split('. ').slice(0, 2).join('. ')}.`,
    `Character: ${k.name}, ${k.role} ${k.personality}`,
    `Voice: ${v.register} Accent: ${v.accent} Style: ${v.style} Avoid: ${v.avoid}`,
    flags.thought ? 'This is a private thought: intimate, close to the microphone, barely above a murmur.' : '',
    flags.radio ? 'This is spoken into a radio microphone. Speak clearly; do not imitate static.' : '',
    d ? `This line: ${d.emotion}. ${d.delivery} Pace: ${d.pace}. Volume: ${d.volume}.` : '',
    'Speak exactly the words of the user text, nothing more: no names, labels, directions or sound effects. Sound like a real person in the moment, not like someone reading.',
  ]
    .filter(Boolean)
    .join('\n');
}

module.exports = { forKey, establish, first, shots, prompt, short, voicePrompt, count: () => byKey.size };
