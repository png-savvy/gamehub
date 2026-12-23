#!/usr/bin/env node
'use strict';
/**
 * Approach 1 Master Plan Builder for Canopy.
 * Compresses 755 per-line shots into ~135-150 Hero 2K paintings + a full-game
 * `public/hero-cuts.json` camera-framing map so every single line in Chapters 1-6
 * and Endings renders crisp 2K art with directed zoom/origin/pan cuts.
 *
 * Outputs:
 *   - direction/gemini/heroes.jsonl   (~140 Hero 2K shots to paint with Nano Banana)
 *   - public/hero-cuts.json           (mapping for every non-hero shot -> { hero, origin, zoom, move })
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const imgs = fs
  .readFileSync(path.join(ROOT, 'direction/gemini/images.jsonl'), 'utf8')
  .trim()
  .split('\n')
  .map((l) => JSON.parse(l));
const imgById = Object.fromEntries(imgs.map((x) => [x.id, x]));
const engines = fs.existsSync(path.join(ROOT, 'public/art/engines.json'))
  ? JSON.parse(fs.readFileSync(path.join(ROOT, 'public/art/engines.json'), 'utf8'))
  : {};

const chapterFiles = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'endings'];
const heroes = new Set();

// 1. Keep every already-painted 2K Nano Banana shot as a hero
for (const [id, eng] of Object.entries(engines)) {
  if (eng === 'gemini' && imgById[id]) heroes.add(id);
}

// 2. Walk every chapter & scene, selecting 1-2 hero paintings per scene/set + key climaxes
const cuts = {};
const setHero = {}; // fallback hero per set name

// Speaker horizontal bias following Opus's 180-degree rule (Rosa/allies left-center, Vargas/Brito/obstacles right)
function originFor(shotObj, idx) {
  const cast = shotObj.cast || [];
  const size = shotObj.size || 'MS';
  if (size === 'EWS' || size === 'WS' || size === 'AERIAL') return '50% 44%';
  if (size === 'INSERT') return '50% 56%';
  if (cast.includes('VARGAS') || cast.includes('BRITO')) return '72% 35%';
  if (cast.includes('SAM') && !cast.includes('ROSA')) return '72% 35%';
  if (cast.includes('GRANT') && !cast.includes('ROSA')) return '68% 36%';
  if (cast.includes('ROSA') && !cast.includes('TEO') && !cast.includes('SAM')) return '28% 35%';
  if (cast.includes('TEO') && !cast.includes('ROSA')) return '54% 36%';
  const cycle = ['32% 36%', '68% 36%', '50% 36%', '40% 38%', '60% 38%'];
  return cycle[idx % cycle.length];
}

function zoomFor(size, idx) {
  if (size === 'ECU') return 1.48;
  if (size === 'CU') return 1.42;
  if (size === 'MCU' || size === 'OTS') return 1.32;
  if (size === 'MS' || size === 'TWO' || size === 'INSERT') return 1.22;
  if (size === 'MWS') return 1.12;
  return idx % 2 === 0 ? 1.04 : 1.10;
}

const MOVES = ['push', 'pull', 'left', 'right', 'rise', 'still'];

for (const cf of chapterFiles) {
  const data = require(path.join(ROOT, `direction/${cf}.json`));
  const scenes = data.scenes || data;
  const isEndings = cf === 'endings';
  const endingOutcomeHero = {};

  for (const [sid, sc] of Object.entries(scenes)) {
    if (!sc || !sc.lines) continue;
    const setKey = `${cf}:${sc.set || sid}`;
    const lineEntries = Object.entries(sc.lines);
    if (!lineEntries.length) continue;

    // Pick scene hero: prefer an already-painted 2K shot in this scene, else establishing shot, else first wide/line shot
    let sceneHero = null;
    const estId = sc.establishing?.id;
    for (const [, d] of lineEntries) {
      const shId = d.shot?.id;
      if (shId && heroes.has(shId)) {
        sceneHero = shId;
        break;
      }
    }
    if (!sceneHero && estId && heroes.has(estId)) sceneHero = estId;

    if (isEndings) {
      // 30 endings = 10 outcomes x 3 tiers -> 1 bespoke hero painting per outcome (10 heroes total!)
      const outcomeKey = sid.split('_').slice(0, -1).join('_') || sid;
      if (!endingOutcomeHero[outcomeKey]) {
        const firstId = lineEntries[0][1].shot?.id;
        if (firstId && imgById[firstId]) {
          heroes.add(firstId);
          endingOutcomeHero[outcomeKey] = firstId;
        }
      }
      sceneHero = endingOutcomeHero[outcomeKey];
    } else {
      // For story scenes: pick 1 hero per scene if it has >= 4 lines or is a new set/light state, else share set hero
      if (!sceneHero) {
        const firstWide = lineEntries.find(([, d]) => ['EWS', 'WS', 'MWS', 'TWO'].includes(d.shot?.size))?.[1]?.shot?.id;
        const candidate = (estId && imgById[estId] ? estId : null) || firstWide || lineEntries[0][1].shot?.id;
        if (!setHero[setKey] || lineEntries.length >= 5) {
          if (candidate && imgById[candidate]) {
            heroes.add(candidate);
            sceneHero = candidate;
            if (!setHero[setKey]) setHero[setKey] = candidate;
          }
        } else {
          sceneHero = setHero[setKey];
        }
      } else if (!setHero[setKey]) {
        setHero[setKey] = sceneHero;
      }

      // If a scene is long (>= 10 lines), also promote 1 midpoint dramatic beat to a hero painting
      if (lineEntries.length >= 10) {
        const mid = lineEntries[Math.floor(lineEntries.length / 2)][1].shot?.id;
        if (mid && imgById[mid]) heroes.add(mid);
      }
    }

    // Build HERO_CUTS entry for every non-hero shot in this scene (and establishing shot if non-hero)
    const sceneHeroes = lineEntries.map(([, d]) => d.shot?.id).filter((id) => id && heroes.has(id));
    if (estId && heroes.has(estId) && !sceneHeroes.includes(estId)) sceneHeroes.unshift(estId);
    const activePool = sceneHeroes.length ? sceneHeroes : [sceneHero].filter(Boolean);

    lineEntries.forEach(([, d], i) => {
      const sh = d.shot || {};
      const shId = sh.id;
      if (!shId || heroes.has(shId) || !activePool.length) return;
      const chosenHero = activePool[i % activePool.length];
      cuts[shId] = {
        hero: chosenHero,
        origin: originFor(sh, i),
        zoom: zoomFor(sh.size, i),
        move: sh.move || MOVES[i % MOVES.length],
      };
    });
    if (estId && !heroes.has(estId) && activePool.length) {
      cuts[estId] = {
        hero: activePool[0],
        origin: '50% 42%',
        zoom: 1.06,
        move: sc.establishing?.move || 'pull',
      };
    }
  }
}

// Hand-tuned overrides for Chapter 1 opening so Sam/Teo/Rosa/Luz crops hit exact faces on our existing 25 2K heroes
Object.assign(cuts, {
  c1_strap_trust_01: { hero: 'c1_open_est', origin: '24% 38%', zoom: 1.32, move: 'push' },
  c1_strap_trust_02: { hero: 'c1_open_08', origin: '50% 36%', zoom: 1.24, move: 'rise' },
  c1_letter_01:      { hero: 'c1_letter_est', origin: '76% 38%', zoom: 1.42, move: 'push' },
  c1_letter_02:      { hero: 'c1_letter_est', origin: '22% 35%', zoom: 1.44, move: 'still' },
  c1_letter_truth_03:{ hero: 'c1_open_04',    origin: '50% 36%', zoom: 1.18, move: 'pull' },
  c1_letter_hide_03: { hero: 'c1_open_03',    origin: '44% 34%', zoom: 1.26, move: 'left' },
});

// Write ordered heroes.jsonl (preserving exact story order from images.jsonl)
const heroRows = imgs.filter((x) => heroes.has(x.id));
fs.writeFileSync(
  path.join(ROOT, 'direction/gemini/heroes.jsonl'),
  heroRows.map((x) => JSON.stringify(x)).join('\n') + '\n',
);
fs.writeFileSync(path.join(ROOT, 'public/hero-cuts.json'), JSON.stringify(cuts, null, 2));

const alreadyDone = heroRows.filter((x) => engines[x.id] === 'gemini').length;
console.log(
  `Hero plan built: ${heroRows.length} total Hero 2K paintings (${alreadyDone} already done, ${heroRows.length - alreadyDone} remaining) covering all ${imgs.length} shots (${Object.keys(cuts).length} smart camera cuts).`,
);
