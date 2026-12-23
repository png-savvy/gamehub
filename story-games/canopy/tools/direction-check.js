'use strict';
// Checks direction/<file>.json against its inventory and the bible.  node tools/direction-check.js ch1 [ch2 ...]
// With no names, checks every direction file that exists. Exits 1 on any problem.
const fs = require('fs');
const path = require('path');
const { CAMERA, CHARACTERS, SETS } = require('../direction/bible');

const DIR = path.join(__dirname, '..', 'direction');
const SIZES = Object.keys(CAMERA.sizes);
const ANGLES = Object.keys(CAMERA.angles);
const LENSES = Object.keys(CAMERA.lenses);
const MOVES = Object.keys(CAMERA.moves);
const PACES = ['slow', 'normal', 'fast'];
const VOLUMES = ['whisper', 'soft', 'normal', 'raised', 'shout'];

function check(name) {
  const errors = [];
  const warn = [];
  const file = path.join(DIR, name + '.json');
  if (!fs.existsSync(file)) return { errors: [name + '.json does not exist'], warn, shots: 0 };
  let doc;
  try {
    doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return { errors: [name + '.json is not valid JSON: ' + e.message], warn, shots: 0 };
  }
  const inv = JSON.parse(fs.readFileSync(path.join(DIR, 'inventory', name + '.json'), 'utf8'));
  const groups = name === 'endings' ? inv.map((e) => ({ id: e.id, lines: e.lines })) : inv.nodes.filter((n) => n.lines.length).map((n) => ({ id: n.id, lines: n.lines }));
  const scenes = doc.scenes || {};
  const ids = new Set();
  let count = 0;
  const shotOk = (sh, where, needCast = true) => {
    if (!sh || typeof sh !== 'object') return errors.push(`${where}: missing shot`);
    if (!/^[a-z0-9_]+$/.test(sh.id || '')) errors.push(`${where}: shot id "${sh.id}" must be lower-case letters, digits, _`);
    else if (ids.has(sh.id)) errors.push(`${where}: shot id ${sh.id} used twice`);
    ids.add(sh.id);
    if (!SIZES.includes(sh.size)) errors.push(`${where}: size "${sh.size}" not in ${SIZES.join(' ')}`);
    if (!ANGLES.includes(sh.angle)) errors.push(`${where}: angle "${sh.angle}" not in ${ANGLES.join(' ')}`);
    if (!LENSES.includes(sh.lens)) errors.push(`${where}: lens "${sh.lens}" not in ${LENSES.join(' ')}`);
    if (!MOVES.includes(sh.move)) errors.push(`${where}: move "${sh.move}" not in ${MOVES.join(' ')}`);
    if (needCast && !Array.isArray(sh.cast)) errors.push(`${where}: cast must be a list (empty if nobody is visible)`);
    for (const c of sh.cast || []) if (!CHARACTERS[c]) errors.push(`${where}: unknown cast ${c}`);
    if (sh.set && !SETS[sh.set]) errors.push(`${where}: unknown set ${sh.set}`);
    if (typeof sh.frame !== 'string' || sh.frame.length < 60) errors.push(`${where}: frame must describe the image (60+ characters)`);
    else {
      if (/same as (before|above|previous)|as before|previous shot|like the last/i.test(sh.frame)) errors.push(`${where}: frame must stand alone (no "same as before")`);
      for (const c of Object.keys(CHARACTERS)) {
        const named = new RegExp('\\b' + CHARACTERS[c].name.split(' ')[0] + '\\b', 'i').test(sh.frame) || (c === 'SAM' && /\bSam\b/.test(sh.frame));
        if (named && sh.cast && !sh.cast.includes(c) && !/\b(memory|photo|absent|empty|missing|no sign of|without|gone|picture of|thinks of)\b/i.test(sh.frame))
          warn.push(`${where}: frame names ${c} but cast leaves them out`);
      }
    }
    count++;
  };
  for (const g of groups) {
    const sc = scenes[g.id];
    if (!sc) {
      errors.push(`scene ${g.id} is missing`);
      continue;
    }
    if (!SETS[sc.set]) errors.push(`${g.id}: unknown set "${sc.set}"`);
    for (const k of ['light', 'mood', 'summary']) if (typeof sc[k] !== 'string' || sc[k].length < 10) errors.push(`${g.id}: ${k} is missing or too short`);
    if (sc.establish) shotOk(sc.establish, `${g.id} establish`);
    let prev = null;
    for (const l of g.lines) {
      const d = sc.lines?.[l.key];
      const where = `${g.id} ${l.key} (${l.who}: "${l.text.slice(0, 40)}")`;
      if (!d) {
        errors.push(`${where}: no direction`);
        continue;
      }
      shotOk(d.shot, where);
      const v = d.voice;
      if (!v) errors.push(`${where}: missing voice`);
      else {
        if (typeof v.emotion !== 'string' || !v.emotion) errors.push(`${where}: voice.emotion missing`);
        if (typeof v.delivery !== 'string' || v.delivery.length < 12) errors.push(`${where}: voice.delivery must say how to read it`);
        if (!PACES.includes(v.pace)) errors.push(`${where}: voice.pace "${v.pace}" not in ${PACES.join(' ')}`);
        if (!VOLUMES.includes(v.volume)) errors.push(`${where}: voice.volume "${v.volume}" not in ${VOLUMES.join(' ')}`);
        if (/["“”]/.test(v.delivery || '') && (v.delivery || '').includes(l.text.slice(0, 15))) warn.push(`${where}: delivery quotes the line; describe it instead`);
      }
      if (prev && d.shot && prev.size === d.shot.size && JSON.stringify(prev.cast) === JSON.stringify(d.shot.cast) && !l.only)
        warn.push(`${where}: same size and cast as the line before (vary it)`);
      prev = d.shot;
    }
    const extra = Object.keys(sc.lines || {}).filter((k) => !g.lines.some((l) => l.key === k));
    if (extra.length) errors.push(`${g.id}: directions for unknown keys ${extra.join(' ')}`);
  }
  return { errors, warn, shots: count };
}

const names = process.argv.slice(2).length
  ? process.argv.slice(2)
  : fs.readdirSync(DIR).filter((f) => /^(ch\d|endings)\.json$/.test(f)).map((f) => f.replace('.json', ''));
let bad = 0;
for (const n of names) {
  const r = check(n);
  console.log(`${n}: ${r.shots} shots, ${r.errors.length} errors, ${r.warn.length} warnings`);
  r.errors.slice(0, 40).forEach((e) => console.log('  ERROR ' + e));
  r.warn.slice(0, 25).forEach((e) => console.log('  warn  ' + e));
  if (r.errors.length) bad = 1;
}
process.exit(bad);
