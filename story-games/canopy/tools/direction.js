'use strict';
// Prints the production bible and the per-line direction as documents to hand to people or to Gemini:
//   direction/DIRECTION.md          the bible: style, projector rules, camera language, characters, voices, sets, props
//   direction/SHOTLIST.md           every scene in story order, every line with its shot, camera and acting direction
//   direction/gemini/references.jsonl  one reference-sheet prompt per character and recurring object (make these first)
//   direction/gemini/images.jsonl   one prompt per image: id, file, which reference sheets to attach, prompt
//   direction/gemini/voices.jsonl   one request per voice clip: key, file, voice, system instruction, text
// Run after any change to direction/*.json or direction/bible.js:  node tools/direction.js
const fs = require('fs');
const path = require('path');
const { WORLD, STYLE, CAMERA, PROPS, CHARACTERS, SETS } = require('../direction/bible');
const DIRECTION = require('../direction');
const story = require('../story');
const { voiceKey } = require('../story/key');

const DIR = path.join(__dirname, '..', 'direction');
const GEM = path.join(DIR, 'gemini');
fs.mkdirSync(GEM, { recursive: true });
const md = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const CH_FILES = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'endings'];

// ---------------------------------------------------------------- DIRECTION.md
const b = [];
b.push('# Canopy: production bible', '');
b.push('This is the single source of truth for how Canopy looks and sounds. Every image and every voice clip is generated from it plus the per-line direction in SHOTLIST.md. Generated from `direction/bible.js` by `node tools/direction.js`: edit the bible, not this file.', '');
b.push('## The world', '', WORLD.replace(/\n/g, ' '), '');
b.push('## Visual style', '', STYLE.summary, '', `**Prompt style line (starts every image prompt):** ${STYLE.prompt}`, '', `**Never:** ${STYLE.negative}`, '', '**Palette**', '', ...STYLE.palette.map((p) => `- ${p}`), '');
b.push('## Big-screen rules (projector)', '', ...STYLE.projector.map((p) => `- ${p}`), '');
b.push('## Camera language', '', '| Size | Meaning |', '|---|---|', ...Object.entries(CAMERA.sizes).map(([k, v]) => `| ${k} | ${v} |`), '');
b.push('| Angle | Meaning |', '|---|---|', ...Object.entries(CAMERA.angles).map(([k, v]) => `| ${k} | ${v} |`), '');
b.push('| Lens | Use |', '|---|---|', ...Object.entries(CAMERA.lenses).map(([k, v]) => `| ${k} | ${v} |`), '');
b.push('| Move (in-game drift on the still image) | Use |', '|---|---|', ...Object.entries(CAMERA.moves).map(([k, v]) => `| ${k} | ${v} |`), '');
b.push('**Rules for every sequence**', '', ...CAMERA.rules.map((r) => `- ${r}`), '');
b.push('## Characters', '');
for (const [id, c] of Object.entries(CHARACTERS)) {
  b.push(`### ${c.name} (${id})`, '', `*${c.role}*`, '', `**Look (fixed):** ${c.look}`, '');
  b.push('| Chapter | State |', '|---|---|', ...c.states.map((s, i) => `| ${i + 1} ${story.chapters[i].title} | ${md(s)} |`), '');
  b.push(`**Personality:** ${c.personality}`, '');
  const v = c.voice;
  b.push(`**Voice (Gemini \`${v.gemini}\`; alternates ${v.candidates.filter((x) => x !== v.gemini).map((x) => '`' + x + '`').join(', ')}):** ${v.why}`, '');
  b.push(`- Register: ${v.register}`, `- Accent: ${v.accent}`, `- Style: ${v.style}`, `- Avoid: ${v.avoid}`, '');
}
b.push('## Sets', '');
for (const [id, s] of Object.entries(SETS)) b.push(`### ${s.name} (\`${id}\`)`, '', s.look, '', `**Default light:** ${s.light}`, '');
b.push('## Recurring objects', '', ...Object.values(PROPS).map((p) => `- ${p}`), '');
b.push('## How to generate', '');
b.push(
  '1. **Reference sheets first.** Generate each prompt in `gemini/references.jsonl` once (characters in their chapter-1 look, the Gull, the cooler). Check them by eye; regenerate until they match the bible. Save as `tools/refs/<ID>.png`.',
  '2. **Images.** For every line in `gemini/images.jsonl`, attach the reference sheets it lists (`refs`) and send the `prompt`. Ask for 16:9 at 2K (2560x1440) or 4K. Save as WebP to the listed `file`. Generate in story order (the file is in story order) and compare each new image with the one before it: same faces, same clothes, same light for the scene.',
  '3. **Voices.** For every entry in `gemini/voices.jsonl`, call the TTS model with `voice` as the prebuilt voice, `system` as the system instruction and `text` as the only user text. Reject any clip that adds words (the tool does this by length). Run the audition first (`tools/voices.py --audition`) and change a cast voice in the bible if it does not fit the face.',
  '4. **Or let the tools do it:** `tools/art.py --engine gemini` and `tools/voices.py --engine gemini` (see canopy/README.md) do steps 1–3 with these exact prompts.',
  '',
);
fs.writeFileSync(path.join(DIR, 'DIRECTION.md'), b.join('\n'));

// ---------------------------------------------------------------- SHOTLIST.md + jsonl
const out = ['# Canopy: shot list and acting script', '', 'Every scene in story order. Every spoken line has its own image (shot id = file name in `public/art/`) and its own acting direction. Lines marked *(sometimes)* play only after certain choices. Read with DIRECTION.md, which defines every character, set and camera term used here.', ''];
const images = [];
const voices = [];
const seenImg = new Set();
const LINES = {};
for (const name of CH_FILES) {
  const inv = JSON.parse(fs.readFileSync(path.join(DIR, 'inventory', name + '.json'), 'utf8'));
  const doc = JSON.parse(fs.readFileSync(path.join(DIR, name + '.json'), 'utf8'));
  const groups = name === 'endings' ? inv.map((e) => ({ id: e.id, title: `${e.title} (${e.outcome}, ${e.tier})`, lines: e.lines })) : inv.nodes.filter((n) => n.lines.length).map((n) => ({ id: n.id, title: n.id, lines: n.lines, choice: n.choice, action: n.action }));
  out.push(name === 'endings' ? '## The 30 endings' : `## Chapter ${inv.ch + 1}: ${inv.title}`, '');
  if (inv.where) out.push(`*${inv.when} · ${inv.where}*`, '');
  for (const g of groups) {
    const sc = doc.scenes[g.id];
    out.push(`### ${g.title}`, '', `**Set:** ${SETS[sc.set].name} (\`${sc.set}\`) · **Light:** ${sc.light} · **Mood:** ${sc.mood}`, '', sc.summary, '');
    if (g.choice) out.push(`**Choice:** ${g.choice}`, '');
    if (g.action) out.push(`**Action moment:** ${g.action}`, '');
    const shotRow = (n, who, text, sh, v, sometimes) =>
      `| ${n} | ${who ? `**${who}**${sometimes ? ' *(sometimes)*' : ''}<br>${md(text)}` : '*(choice / action screen)*'} | \`${sh.id}\`<br>${sh.size} · ${sh.angle} · ${sh.lens} · ${sh.move}${sh.cast.length ? '<br>' + sh.cast.join(', ') : ''} | ${md(sh.frame)} | ${v ? `${md(v.emotion)}, ${v.pace}, ${v.volume}. ${md(v.delivery)}` : ''} |`;
    out.push('| # | Line | Shot | What the image shows | Acting |', '|---|---|---|---|---|');
    let n = 0;
    for (const l of g.lines) {
      const d = sc.lines[l.key];
      const who = CHARACTERS[l.who].name.split(' ')[0] + (l.radio ? ' (radio)' : l.thought ? ' (thought)' : '');
      out.push(shotRow(++n, who, l.text, d.shot, d.voice, !!l.only));
      LINES[l.key] = l;
    }
    if (sc.establish) out.push(shotRow('E', null, null, sc.establish, null));
    out.push('');
    for (const sh of [...Object.values(sc.lines).map((x) => x.shot), sc.establish].filter(Boolean)) {
      if (seenImg.has(sh.id)) continue;
      seenImg.add(sh.id);
      images.push({ id: sh.id, file: `public/art/${sh.id}.webp`, refs: [...(sh.cast || []), ...(/\b(gull|plane|cockpit|cabin)\b/i.test(sh.frame) ? ['GULL'] : []), ...(/cooler|vaccine box/i.test(sh.frame) ? ['COOLER'] : [])], prompt: DIRECTION.prompt(sh.id) });
    }
  }
}
fs.writeFileSync(path.join(DIR, 'SHOTLIST.md'), out.join('\n'));
fs.writeFileSync(path.join(GEM, 'images.jsonl'), images.map((x) => JSON.stringify(x)).join('\n') + '\n');

for (const [key, l] of Object.entries(LINES)) {
  const c = CHARACTERS[l.who];
  voices.push({ key, file: `public/voice/${key}.mp3`, who: l.who, voice: c.voice.gemini, radio: !!l.radio, thought: !!l.thought, system: DIRECTION.voicePrompt(key, l.who, { radio: l.radio, thought: l.thought }), text: l.text });
}
fs.writeFileSync(path.join(GEM, 'voices.jsonl'), voices.map((x) => JSON.stringify(x)).join('\n') + '\n');

const refs = Object.entries(CHARACTERS).map(([id, c]) => ({
  id,
  file: `tools/refs/${id}.png`,
  prompt: `${STYLE.prompt}\nCharacter reference sheet for ${c.name}: on a plain warm-grey background, a full-body front view, a full-body three-quarter view, a side profile and a large head-and-shoulders portrait with a neutral expression, all the same person in the same clothes. ${c.look} ${c.states.find((s) => !s.startsWith('(')) ? 'Clean version of the outfit, before any injuries.' : ''} Even studio light so colours and features read exactly.\n${STYLE.negative}`,
}));
refs.push({ id: 'GULL', file: 'tools/refs/GULL.png', prompt: `${STYLE.prompt}\nReference sheet of a single aircraft on a plain warm-grey background: side view, three-quarter front view, top view and a cockpit interior view. ${PROPS.gull} ${SETS.cabin.look}\n${STYLE.negative}` });
refs.push({ id: 'COOLER', file: 'tools/refs/COOLER.png', prompt: `${STYLE.prompt}\nReference sheet of a single object on a plain warm-grey background: front, side, top and open views. ${PROPS.cooler}\n${STYLE.negative}` });
fs.writeFileSync(path.join(GEM, 'references.jsonl'), refs.map((x) => JSON.stringify(x)).join('\n') + '\n');

void voiceKey;
console.log(`DIRECTION.md, SHOTLIST.md: ${images.length} images, ${voices.length} voice clips, ${refs.length} reference sheets`);
