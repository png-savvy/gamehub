'use strict';
// How each of Canopy's shots is staged here (the rest are in staging2.js and staging3.js). A name with a plus, 'itai_landed+night', is the same picture in another light. A shot: [picture, camera, { pose, env, WHO: {changes} }].
//   picture  one of PICTURES below: a set, its weather, and everybody's mark. null keeps the picture that is up.
//   camera   'wide' | 'med:TEO' | 'cu:TEO' | 'two:TEO,SAM' | 'detail:cooler'
//   pose     the speaker's gesture for this line only.
const P = (x, f = 1, o = {}) => ({ x, f, ...o });
const strip2 = { ROSA: P(1.25, -1), TEO: P(-0.15) };
const strip3 = { ROSA: P(1.25, -1), TEO: P(0.2), SAM: P(-0.95) };
const strip4 = { ROSA: P(0.95, -1), TEO: P(1.85, -1), SAM: P(0.0), GRANT: P(-1.35, 1, { pose: 'clutch' }) };
const seat = { sit: 1 };
const fly = { GRANT: P(-1.45, 1, { ...seat, pose: 'clutch' }), TEO: P(-0.5, 1, seat), SAM: P(0.45, 1, seat), ROSA: P(1.42, 1, { ...seat, pose: 'fly' }) };
const hurt = { sit: 1, hurt: 1 };
const wreck = { GRANT: P(-1.45, 1, { ...hurt, mood: 'out' }), TEO: P(-0.5, 1, hurt), SAM: P(0.45, 1, { ...hurt, mood: 'tired' }), ROSA: P(1.42, -1, hurt) };
const H = { hurt: 1 };
const floor = { SAM: P(-1.25, 1, hurt), ROSA: P(-0.15, -1, H), TEO: P(0.65, -1, H), GRANT: P(1.5, -1, H) };
const night = { SAM: P(-1.25, 1, { ...hurt, mood: 'tired' }), TEO: P(-0.3, 1, H), ROSA: P(0.55, -1, H), GRANT: P(1.45, -1, H) };
const without = (o, who) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== who));

const PICTURES = {
  dawn: { set: 'strip', env: {}, on: strip2 },
  dawnSam: { set: 'strip', env: {}, on: strip3 },
  dawnGrant: { set: 'strip', env: { wind: 1, truck: 0 }, on: strip4 },
  windy: { set: 'strip', env: { wind: 1 }, on: strip4 },
  rain: { set: 'strip', env: { wind: 1, rain: 1 }, on: strip4 },
  brito: { set: 'strip', env: { wind: 1, rain: 1, truck: 1 }, on: { BRITO: P(-1.5), ROSA: P(0.1, -1), TEO: P(1.0, -1), SAM: P(1.85, -1) } },
  taxi: { set: 'strip', env: { wind: 1, go: 1 }, on: {} },
  flight: { set: 'cabin', env: { gloom: 1 }, on: fly },
  storm: { set: 'cabin', env: { storm: 1 }, on: fly },
  mine: { set: 'sky', env: { mine: 1, gloom: 1 }, on: {} },
  falling: { set: 'sky', env: { storm: 1, dive: 1 }, on: {} },
  tree: { set: 'crown', env: {}, on: {} },
  wreck: { set: 'cabin', env: { wreck: 1 }, on: wreck },
  freeing: { set: 'cabin', env: { wreck: 1 }, on: { GRANT: P(-1.45, 1, hurt), ROSA: P(-0.72, -1, hurt), TEO: P(0.0, 1, hurt), SAM: P(0.6, 1, hurt) } },
  lunge: { set: 'cabin', env: { wreck: 1, box: 1.55 }, on: { GRANT: P(-1.45, 1, { ...hurt, mood: 'out' }), SAM: P(-0.55, 1, hurt), ROSA: P(0.35, 1, { ...hurt, pose: 'reach' }), TEO: P(1.1, 1, { ...hurt, pose: 'reach' }) } },
  landed: { set: 'forest', env: { box: 0.35 }, on: { TEO: P(-0.4, 1, { hurt: 1 }) } },
  ground: { set: 'forest', env: {}, on: floor },
  fallen: { set: 'forest', env: { fell: 1 }, on: floor },
  carry: { set: 'forest', env: { fell: 1, box: 1.05 }, on: { TEO: P(-0.62, 1, H), SAM: P(-0.05, 1, H), GRANT: P(0.55, -1, H), ROSA: P(1.55, -1, H) } },
  stretcher: { set: 'forest', env: { fell: 1, stretcher: 1 }, on: floor },
  night: { set: 'forest', env: { fell: 1, dusk: 1 }, on: night },
};
const SHOTS = {
  // the airstrip
  strip_dawn: ['dawn', 'wide'],
  rosa_engine: ['dawn', 'med:ROSA', { ROSA: { f: 1, pose: 'fly' } }],
  teo_cart: ['dawn', 'med:TEO'],
  cooler_strap: ['dawn', 'detail:cooler'],
  rosa_teo_grin: ['dawn', 'two:ROSA,TEO'],
  teo_low: ['dawn', 'cu:TEO'],
  bank_letter: ['dawn', 'detail:letter'],
  rosa_snatch_letter: ['dawn', 'cu:ROSA'],
  sam_arrives: ['dawnSam', 'wide'],
  sam_rosa: ['dawnSam', 'wide'],
  cooler_display: ['dawnSam', 'detail:cooler'],
  sam_teo: ['dawnSam', 'two:SAM,TEO', { TEO: { f: -1 } }],
  sam_serious: ['dawnSam', 'cu:SAM'],
  teo_worried: ['dawnSam', 'cu:TEO'],
  cockpit_radio: ['dawnSam', 'cu:ROSA', { ROSA: { f: 1, pose: 'radio' } }],
  rosa_radio: ['dawnSam', 'med:ROSA', { ROSA: { f: 1, pose: 'radio' } }],
  storm_hills: ['dawnSam', 'wide', { env: { wind: 1 }, ROSA: { f: 1, pose: 'radio' } }],
  grant_arrives: ['dawnGrant', 'med:GRANT', { GRANT: { pose: 'clutch' } }],
  rosa_wary: ['dawnGrant', 'cu:ROSA'],
  grant_cash: ['dawnGrant', 'detail:cash'],
  teo_stare: ['dawnGrant', 'cu:TEO'],
  rosa_cash_look: ['dawnGrant', 'cu:ROSA'],
  grant_hands: ['dawnGrant', 'cu:GRANT'],
  grant_relief: ['dawnGrant', 'cu:GRANT'],
  rosa_takes_cash: ['dawnGrant', 'med:ROSA'],
  grant_case: ['dawnGrant', 'med:GRANT', { GRANT: { pose: 'clutch' } }],
  grant_smile: ['dawnGrant', 'cu:GRANT'],
  case_open: ['dawnGrant', 'detail:case'],
  grant_road: ['windy', 'med:GRANT', { GRANT: { f: -1 } }],
  hangar_rain: ['rain', 'wide'],
  black_truck: ['rain', 'wide', { env: { truck: 1 }, pose: 'point' }],
  grant_hides: ['rain', 'cu:GRANT'],
  brito_window: ['brito', 'med:BRITO'],
  rosa_lies: ['brito', 'cu:ROSA'],
  truck_leaves: ['brito', 'wide'],
  rosa_cockpit_start: ['windy', 'med:ROSA', { pose: 'point' }],
  teo_prop: ['windy', 'med:TEO', { pose: 'point' }],
  takeoff: ['taxi', 'wide'],
  // in the air
  teo_window: ['flight', 'cu:TEO'],
  cabin_wide: ['flight', 'wide'],
  sam_copilot: ['flight', 'two:SAM,ROSA'],
  rosa_flying: ['flight', 'cu:ROSA'],
  rosa_memory: ['flight', 'detail:memory'],
  grant_nervous_seat: ['flight', 'med:GRANT'],
  grant_map: ['flight', 'cu:GRANT'],
  grant_sweat: ['flight', 'cu:GRANT'],
  teo_low_cabin: ['flight', 'two:GRANT,TEO'],
  mine_aerial: ['mine', 'wide'],
  mine_men_point: ['flight', 'cu:GRANT'],
  sam_camera: ['flight', 'cu:SAM'],
  storm_cockpit: ['storm', 'wide'],
  engine_smoke: ['storm', 'cu:TEO'],
  rosa_yoke: ['storm', 'med:ROSA'],
  rosa_mayday: ['storm', 'cu:ROSA'],
  grant_panic: ['storm', 'cu:GRANT'],
  teo_holds_cooler: ['storm', 'two:TEO,SAM'],
  trees_rush: ['falling', 'wide'],
  // in the tree
  wake_blur: ['wreck', 'cu:ROSA'],
  teo_shakes: ['wreck', 'cu:TEO'],
  wreck_tree: ['tree', 'wide'],
  sam_leg: ['wreck', 'med:SAM'],
  cooler_slide: ['wreck', 'wide', { pose: 'point' }],
  grant_pinned: ['wreck', 'med:GRANT'],
  rosa_catches_cooler: ['wreck', 'med:ROSA', { env: { box: 1.0 }, ROSA: { pose: 'reach' } }],
  case_falls: ['wreck', 'cu:GRANT', { GRANT: { mood: 'shock' } }],
  rosa_frees_grant: ['freeing', 'two:GRANT,ROSA', { pose: 'reach' }],
  grant_wakes: ['freeing', 'cu:GRANT'],
  cooler_falls: ['freeing', 'cu:TEO', { env: { nobox: 1 } }],
  teo_lunges: ['lunge', 'wide'],
  teo_hanging: ['lunge', 'two:ROSA,TEO'],
  teo_falls: ['landed', 'med:TEO'],
  rosa_looks_down: ['wreck', 'cu:ROSA', { env: { nobox: 1 } }],
  // on the ground
  climb_down: ['ground', 'wide'],
  sam_lowered: ['ground', 'med:SAM'],
  cooler_cracked: ['ground', 'detail:cracked'],
  cooler_display_forest: ['ground', 'detail:cooler'],
  case_burst: ['ground', 'detail:burst'],
  ledger_closeup: ['ground', 'detail:ledger'],
  rosa_sits_roots: ['ground', 'med:ROSA', { ROSA: { f: 1 } }],
  teo_sits_rosa: ['ground', 'two:ROSA,TEO', { ROSA: { f: 1 } }],
  sam_leg_ground: ['ground', 'cu:SAM'],
  wreck_ground: ['ground', 'wide', { pose: 'point' }],
  item_radio: ['ground', 'detail:radio'],
  rosa_radio_forest: ['ground', 'cu:ROSA', { ROSA: { pose: 'radio' } }],
  item_flare: ['ground', 'detail:flare'],
  item_machete: ['ground', 'detail:machete'],
  item_medkit: ['ground', 'detail:medkit'],
  case_pry: ['ground', 'detail:case'],
  plane_falls: ['fallen', 'wide'],
  grant_shaken: ['fallen', 'cu:GRANT'],
  rosa_compass: ['fallen', 'med:ROSA', { pose: 'point', ROSA: { f: 1 } }],
  teo_arm: ['fallen', 'cu:TEO'],
  sam_splint: ['fallen', 'med:SAM'],
  carry_sam: ['carry', 'wide'],
  grant_complain: ['carry', 'cu:GRANT'],
  sam_smile: ['carry', 'cu:SAM'],
  build_stretcher: ['stretcher', 'wide'],
  sam_stretcher: ['stretcher', 'cu:SAM'],
  sam_alone: ['fallen', 'two:SAM,ROSA'],
  teo_angry: ['fallen', 'cu:TEO'],
  // the first night
  roots_night: ['night', 'wide'],
  teo_night_roots: ['night', 'cu:TEO'],
  grant_night_roots: ['night', 'cu:GRANT'],
  teo_legend: ['night', 'detail:mother'],
  sam_night_roots: ['night', 'cu:SAM'],
  rosa_night_roots: ['night', 'cu:ROSA'],
  cooler_night: ['night', 'detail:cooler'],
};

const LATER = require('./staging2');
// A name used in both files would quietly replace the first chapters' picture with a later one (Rosa's airstrip once became an empty village).
for (const file of [LATER, require('./staging3')])
  for (const [mine, later] of [[PICTURES, file.PICTURES], [SHOTS, file.SHOTS]])
    for (const name in later) {
      if (Object.hasOwn(mine, name)) throw new Error(`Two staging files use the name "${name}"`);
      mine[name] = later[name];
    }
// What time it is at Itai, read from the chapter title: 'Day 3, half past noon'.
const hour = (when = '') => (/night|before dawn| 1:00 in the morning| [89]:\d\d in the evening/.test(when) ? 'night' : / [56]:\d\d in the morning/.test(when) ? 'dawn' : /morning|noon/.test(when) ? 'day' : 'eve');

const FOUR = ['ROSA', 'TEO', 'SAM', 'GRANT'];
// The whole tableau for one line, for this state. moods: how everybody was feeling when they last spoke in this picture.
function tableau(shot, who, mood, s, moods) {
  const [plain, ...light] = shot.split('+'); // 'itai_landed+night'
  const [name, camera, o = {}] = SHOTS[plain];
  const p = PICTURES[name];
  let on = p.on,
    cam = camera.replace('*', who);
  // a picture lists everybody who might be there: of the four, only those who still are appear in it, and whoever it is about (keep)
  on = Object.fromEntries(Object.entries(on).filter(([k]) => !FOUR.includes(k) || p.keep?.includes(k) || s.here.includes(k)));
  on = JSON.parse(JSON.stringify(on));
  for (const k in on) {
    if (moods[k]) on[k].mood = moods[k];
    if (o[k]) Object.assign(on[k], o[k]);
  }
  if (on[who]) {
    if (mood) on[who].mood = mood;
    if (o.pose) on[who].pose = o.pose;
  }
  const env = { ...p.env, ...o.env };
  for (const l of light) env[l] = 1;
  if (p.set === 'village' && !['night', 'day', 'dawn'].some((k) => env[k])) env[hour(s.card?.when)] = 1;
  if (name === 'night' && !on.SAM) env.nolog = 1;
  if (name === 'night' && on.SAM && s.f.stretcher) env.stretcher = 1;
  if (s.f.coolerCracked && p.env.wreck) env.nobox = 1;
  // whoever they sent to the door is the one who leans out of it
  if (name === 'passing' && s.f.samDoor && on.SAM && on.TEO) [on.SAM, on.TEO] = [{ ...on.TEO, mood: on.SAM.mood }, { ...on.SAM, mood: on.TEO.mood }];
  if (p.crew) LATER.adjust(s, p, env, on);
  const m = /^(cu|med|two):(.+)$/.exec(cam);
  if (m && !m[2].split(',').every((k) => on[k])) cam = m[2].split(',').some((k) => on[k]) ? 'med:' + m[2].split(',').find((k) => on[k]) : 'wide';
  if (o.temp) s.deg = o.temp(s) || 4; // and from now on every box in every picture reads the same
  if (s.deg) env.deg = s.deg;
  if (cam === 'detail:cooler') cam = `detail:${s.f.coolerCracked ? 'cracked' : 'cooler'}${s.deg > 4 ? s.deg : ''}`;
  return { set: p.set, env, on, cam };
}
module.exports = { PICTURES, SHOTS, tableau };
