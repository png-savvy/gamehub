'use strict';
// The production bible: how Canopy looks and sounds. Every per-line direction (direction/ch*.json) is written against
// this file, every image prompt and every Gemini voice instruction is built from it, and tools/direction.js prints it as
// direction/DIRECTION.md for people (and Gemini) to read. Change a look or a voice here, never in a single shot.

// ---------------------------------------------------------------- the world
const WORLD = `Canopy is set in the present day in a fictional Spanish-speaking corner of the upper Amazon. Puerto Lume
is a river town with one red-dirt airstrip, a radio tower and a bank. The Serpa is a huge brown river that floods every
rainy season. Itai is an Indigenous stilt village three days upriver by boat and two hours by air. Vargas runs an
illegal gold mine in the valley between them: orange mud pits, mercury-poisoned water, workers kept in debt and chains.
The story covers three days in the rainy season: dawn on the airstrip, a storm crash, two days of walking, one night of
rain, a flood river, and evening in Itai.`;

// ---------------------------------------------------------------- visual style
const STYLE = {
  summary:
    'Cinematic painterly realism: a prestige animated feature painted by hand. Think matte-painting backgrounds, ' +
    'confident visible brushwork, volumetric light through mist and rain, expressive but realistic faces. Not anime, ' +
    'not cartoon, not 3D plastic, not photo.',
  prompt:
    'Cinematic painterly illustration, hand-painted feature-film concept art, visible confident brushwork, realistic ' +
    'proportions and expressive faces, volumetric light, atmospheric depth, rich but natural color, film still, 16:9.',
  negative:
    'No text, letters, captions, subtitles, logos, watermarks, signatures or UI (the only lettering ever allowed is GULL on the plane\'s tail). No extra fingers, no warped faces, no ' +
    'duplicate characters, no modern brand logos, no anime eyes, no cartoon proportions, no 3D render look.',
  palette: [
    'Jungle: deep emerald, moss, olive and blue-green shadows; never neon green.',
    'Skin: warm and varied, always lit to read clearly against green.',
    'Danger and Vargas: orange mine mud, rust, sodium-yellow flashlights, his green poncho going near-black.',
    'Hope and Itai: amber sunset, cooking-fire orange, turquoise sky after rain.',
    'Night: moonlit blue-teal with warm practical light (fire, flashlight, flare). Never flat black.',
    'The vaccine cooler is always the cleanest, brightest white in frame: the eye should find it.',
  ],
  projector: [
    'Final images are shown full-screen on a projector: render 16:9 at 2K (2560x1440) or larger.',
    'Keep the bottom 22% of the frame free of faces, hands doing something important and key props: subtitles sit there.',
    'Keep the subject inside the centre 80% horizontally: projectors and TVs crop edges.',
    'Strong mid-tone contrast and clear silhouettes. Avoid large areas of crushed black or blown white: projectors wash out both.',
    'One clear subject per image. Busy backgrounds go soft (depth of field, mist, rain) so the subject reads from the back of a room.',
    'No fine noise, film grain or tiny patterns: they shimmer when scaled.',
  ],
};

// ---------------------------------------------------------------- camera language
const CAMERA = {
  sizes: {
    EWS: 'extreme wide: the place is the subject, people tiny',
    WS: 'wide: full bodies and their surroundings',
    MWS: 'medium wide: knees up, two or three people',
    MS: 'medium: waist up',
    MCU: 'medium close-up: chest up',
    CU: 'close-up: the face fills the frame',
    ECU: 'extreme close-up: eyes, mouth, a hand, a detail',
    INSERT: 'an object or detail with no face: the cooler display, a strap, the ledger, a rifle',
    OTS: 'over the shoulder of one character onto another',
    POV: "what a character sees, from their eyes",
    TWO: 'two-shot: two characters sharing the frame',
    AERIAL: 'from the air, looking down or along',
  },
  angles: {
    eye: 'eye level: neutral, honest',
    low: 'low angle: power, threat, heroism',
    high: 'high angle: smallness, vulnerability',
    top: 'top-down: maps, bodies, the cooler, fate',
    dutch: 'tilted horizon: panic, crash, chaos (use sparingly)',
    ground: 'from the forest floor: roots and ferns in the foreground',
  },
  lenses: {
    '16mm': 'very wide, deep space, slight distortion: crash, rapids, the canopy',
    '24mm': 'wide: establishing, action with surroundings',
    '35mm': 'natural: most dialogue in groups',
    '50mm': 'intimate: one-on-one talk',
    '85mm': 'portrait: close-ups, soft background',
    '135mm': 'telephoto: compressed jungle, watching from far, surveillance, Vargas',
  },
  moves: {
    push: 'slow push in: tension, realisation, intimacy',
    pull: 'slow pull out: isolation, reveal of the surroundings, endings',
    left: 'drift left: travel and searching',
    right: 'drift right: travel and searching (the journey downriver moves left to right)',
    rise: 'rise up: awe, escape, height, the canopy',
    fall: 'sink down: dread, falling, going under',
    shake: 'hand-held shake: impact, crash, chase, struggle (action moments only)',
    still: 'locked off: stillness, silence, holding breath',
  },
  rules: [
    'Every line of dialogue gets its own image. No two consecutive images may share the same shot size AND subject.',
    'Each scene opens with an establishing or re-establishing image (EWS, WS or AERIAL) unless it continues in the same spot.',
    'Show the most interesting thing, not always the speaker. About one line in four shows the listener reacting, a hand, a prop, or what the speaker is looking at.',
    'Never more than two talking close-ups in a row. Break them with a wide, an insert, a POV or a two-shot.',
    'Climb in size as tension rises (WS > MS > CU > ECU) and pull back wide after a release.',
    'Screen direction: the journey toward Itai always moves left to right. Vargas, his trucks and his boat come from the right, moving left.',
    'Keep the 180-degree rule within a conversation: if Rosa is on the left looking right, she stays there until the camera visibly moves.',
    'Use depth: a foreground layer (leaves, rain, a strut, rope, a shoulder), a sharp subject, and a soft background.',
    'Light follows time and place (see sets). A night scene stays night; rain keeps falling until the scene says it stops.',
    'Action moments: hand-held shake, dutch angles allowed, motion blur on the edges, the subject still sharp.',
    'Thoughts (lines marked ~) show what Rosa sees or remembers, softer and closer, often with a shallow focus.',
    'Radio lines (marked @) cut to Luz in her tower room or to the radio in the speaker\'s hand, alternating.',
  ],
};

// ---------------------------------------------------------------- recurring objects
const PROPS = {
  gull: 'THE GULL: an old 1960s high-wing single-engine bush plane (Cessna-type but unbranded), faded red and cream-white paint, red stripe along the fuselage, oversized balloon tundra tyres, a dented cowling, a patched windshield, the word GULL hand-painted in black on the tail. Same plane in every shot.',
  cooler: 'THE COOLER: a white hard-plastic medical cooler box, the size of a small suitcase, a red cross sticker on the lid, a small blue glowing digital temperature display on the side, two orange ratchet cargo straps. The brightest clean object in any frame.',
  ledger: 'THE LEDGER: a fat black leather notebook with a red elastic band, pages crammed with handwritten columns of names and numbers.',
  case: "GRANT'S CASE: a scuffed silver aluminium briefcase with combination locks.",
  radio: 'THE RADIO: a chunky yellow handheld VHF radio with a stubby black aerial.',
  flare: 'THE FLARE GUN: an orange plastic flare pistol; when fired, a blinding magenta-red light.',
  machete: 'THE MACHETE: a long, worn machete with a black handle.',
  medkit: 'THE MEDKIT: a red canvas first-aid bag with a white cross.',
  trucks: "VARGAS'S TRUCKS: black, mud-splattered pickup trucks with roll bars and floodlights.",
  boat: "VARGAS'S BOAT: a fast white speedboat with a dark green stripe, twin outboard engines, a searchlight.",
  canoe: 'THE CANOE: a dugout canoe, dark weathered wood, one paddle.',
};

// ---------------------------------------------------------------- characters
// look: the fixed design. states: what changes chapter by chapter (index 0 = chapter 1). voice: Gemini casting and direction.
const CHARACTERS = {
  ROSA: {
    name: 'Rosa Vega',
    role: 'Bush pilot, owner of the Gull. The player character.',
    look: 'Woman, 34, Colombian, sun-browned olive skin, strong cheekbones, dark brown eyes, a thin pale scar through her left eyebrow, thick dark brown hair in a messy low braid with loose strands, athletic and wiry. Faded olive-green canvas flight jacket with a small worn Air Force rescue patch on the left shoulder, grey tank top, tan cargo trousers, scuffed brown work boots, a cheap digital watch.',
    states: [
      'clean, jacket on, braid neat, aviator sunglasses pushed up on her head',
      'fresh cut along the hairline, blood dried on the temple, jacket torn at one elbow, sunglasses gone',
      'mud to the knees, sweat-soaked tank top, jacket tied round her waist, scratches on her arms',
      'soaked through, hair loose and wet, jacket back on against the cold, exhausted eyes',
      'river-soaked, a rope burn on one palm, hair plastered, jaw set',
      'dried mud, exhausted, bruised, the jacket filthy but on',
    ],
    personality:
      'Dry, wry, proud, stubborn. Hides fear behind jokes and understatement, and gets quieter, not louder, when things are bad. Talks to her plane like an old friend. Ex-Air Force rescue pilot who lost someone once and never says so outright. Loyal to the bone, terrible with money, allergic to being told what to do. Warm with Teo in a gruff big-sister way.',
    voice: {
      gemini: 'Despina',
      candidates: ['Despina', 'Aoede', 'Kore'],
      why: 'A 34-year-old wiry ex-military pilot with a scar and a braid: unmistakably feminine, warm and grounded with quiet grit — tough through composure rather than a harsh voice. Despina (smooth, warm feminine) first; Aoede (breezy, expressive) or Kore (firmer/lower) as alternates.',
      accent: 'Light Colombian Spanish accent on fluent English: soft, clipped consonants, open vowels, an occasional rolled r. Never cartoonish.',
      register: 'Warm, clearly feminine mezzo-alto. Relaxed and dry in calm moments.',
      style: 'Short sentences, deadpan understatement, a warm half-smile in the voice when joking. Under stress she becomes slower, quieter and very precise, like radio procedure. Real anger comes out cold, not shouted. Her thoughts (~) are softer, closer to the mic, almost a murmur.',
      avoid: 'Never melodramatic, never sing-song, never harsh or masculine.',
    },
  },
  TEO: {
    name: 'Teo',
    role: "Rosa's seventeen-year-old mechanic, from Itai. His mother has the fever.",
    look: 'Boy, 17, Indigenous Amazonian, lean and wiry, warm brown skin, short black hair with a long fringe falling into his eyes, quick bright eyes, a wide grin. Bright red football jersey with a white number 9, faded black shorts over grey leggings, red flip-flops traded for borrowed rubber boots after the crash, a cord necklace with a jaguar tooth, a grease smudge on one cheek.',
    states: [
      'clean jersey, grease smudge, flip-flops',
      'a bleeding cut on his forehead (later a strip of torn shirt tied round it), jersey ripped at the collar, rubber boots',
      'muddy jersey, headband of torn cloth, a scratched arm; if his arm was broken, a sling made from a seat strap',
      'soaked jersey clinging, shivering, the headband still on',
      'river-soaked, the jersey torn further, fierce eyes',
      'exhausted, filthy jersey, the jaguar tooth necklace in his fist',
    ],
    personality:
      'Bright, funny, restless, endlessly optimistic. Football-mad (calls himself "The Catfish" because he is slippery). Hero-worships Rosa and teases her constantly. Pretends to be braver than he is. Under the jokes he is terrified for his mother and hates feeling helpless. Knows the forest legends from his grandmother and half believes them.',
    voice: {
      gemini: 'Puck',
      candidates: ['Puck', 'Sadachbia', 'Achird'],
      why: 'A lean, grinning 17-year-old boy in a football jersey: clearly a teenager — light, quick, youthful high tenor that sounds unmistakably younger than the adult men. Puck (bright, youthful) first; Sadachbia or Achird as alternates.',
      accent: 'Amazonian Spanish accent on quick, confident English learned from football commentators and pilots. Light Portuguese/Spanish musicality, rising intonation.',
      register: 'Light, youthful teenage tenor (clearly 17, never a mature adult baritone) that rises when he is scared or excited.',
      style: 'Fast, runs words together when excited, repeats words for effect ("Twice. Every week you say twice."), lots of boyish energy. Jokes land with a grin you can hear. When frightened he speeds up and gets higher; when grieving he goes very small and slow, like a kid.',
      avoid: 'Never deep or adult-sounding, never a cartoon kid voice, never an American teen drawl.',
    },
  },
  SAM: {
    name: 'Dr. Samuel Okoro',
    role: 'Nigerian doctor who has worked on the river for twenty years. Carries the knowledge of the vaccine.',
    look: 'Man, 56, Nigerian, deep brown skin, kind lined face, close-cropped grey hair and a short neat grey beard, round wire-rimmed glasses, broad and solid. Pale blue linen shirt with rolled sleeves, khaki trousers, a stethoscope in his breast pocket, a battered leather doctor\'s satchel, a wooden rosary bracelet.',
    states: [
      'crisp shirt, glasses clean',
      'right leg broken below the knee (from now on splinted with plane struts and torn seat fabric), one lens of his glasses cracked, shirt torn and bloodied',
      'carried or on a pole stretcher, splinted leg, grey with pain but smiling, mud-streaked',
      'shivering in a foil blanket or jacket, splint, glasses fogged',
      'soaked, splint, holding the cooler in his lap in the boat',
      'exhausted, on a crutch cut from a branch, working anyway',
    ],
    personality:
      'Warm, wise, wry and unshakeable. Treats terror with gentle jokes and good manners. Formal English, loves a proverb, calls people "my friend". Deeply moral: children first, always. Complains about Rosa\'s coffee. Has seen too many villages lose too many children and refuses to lose another. Never self-pitying, even with a broken leg.',
    voice: {
      gemini: 'Charon',
      candidates: ['Charon', 'Sadaltager', 'Algieba'],
      why: 'A broad, grey-bearded 56-year-old doctor with round glasses: the deepest, warmest, slowest voice in the cast, a voice you trust with your life. Charon (deep, informative) first; Sadaltager (knowledgeable) or Algieba (smooth) as alternates.',
      accent: 'Nigerian (Igbo, Lagos-educated) English: rich rhythm, precise and slightly formal diction, warm rounded vowels, gentle stress on unexpected syllables.',
      register: 'Deep, warm bass-baritone. Unhurried.',
      style: 'Measured and kind, a smile in the voice, a doctor\'s calm authority. Laughs easily. In pain he keeps talking through clenched teeth and makes jokes. When serious (the fever, the children) he slows right down and every word weighs something.',
      avoid: 'Never a stereotype, never shouty, never rushed.',
    },
  },
  GRANT: {
    name: 'Grant Holloway',
    role: 'American accountant for Vargas\'s mine, running with the ledger that proves everything. Claims to be a geologist.',
    look: 'Man, 45, pale white American, soft-bodied, thinning sandy-blond hair, nervous pale blue eyes, a two-day stubble. Expensive cream linen suit, pale pink shirt, loosened burgundy tie, a heavy gold watch, polished loafers that are completely wrong for the jungle.',
    states: [
      'sweat-stained but sharp suit, tie loosened, clutching the silver case',
      'jacket torn, a cut on his cheek, tie gone, one loafer lost (tied with vine)',
      'suit trousers ripped at the knee, sunburned, shirt untucked and filthy; if bound, wrists tied with orange cargo strap',
      'soaked, shivering, suit jacket over his head against the rain',
      'river-soaked, desperate, the ledger clutched to his chest if he has it',
      'wrecked, hollow-eyed, the suit a rag',
    ],
    personality:
      'Nervous, chatty, self-justifying, a salesman with no product left but himself. Smooth when he thinks he is in control, falls apart when he is not. A coward who keeps almost being brave. Haunted by a worker he watched Brito kill. Wants forgiveness without asking for it.',
    voice: {
      gemini: 'Fenrir',
      candidates: ['Fenrir', 'Enceladus', 'Zubenelgenubi'],
      why: 'A soft, sweating 45-year-old American in a ruined linen suit: mid-pitch, quick and slightly thin, a salesman losing his nerve. Fenrir (excitable) first; Enceladus (breathy) for the confession-heavy feel, Zubenelgenubi (casual) for the smooth bargaining side.',
      accent: 'General American (Ohio), educated, corporate.',
      register: 'Mid-range tenor-baritone that goes thin and fast under pressure.',
      style: 'Talks too much and too fast, over-explains, nervous laughs, sentences that trail off or restart. Slick and charming when bargaining ("Five thousand dollars says it is a taxi"). In confession he goes quiet, halting and raw.',
      avoid: 'Never a villain voice, never confident for long.',
    },
  },
  VARGAS: {
    name: 'Aurelio Vargas',
    role: 'Owner of the illegal gold mine. The antagonist.',
    look: 'Man, 60, Latin American, silver hair swept straight back, neat white moustache, weathered tan face, calm cold grey eyes, very upright and still. Dark green waxed rain poncho over a crisp white shirt, a heavy gold signet ring, a slim cigar he rarely lights. Often lit from below by floodlights or from the side by a searchlight.',
    states: ['(not seen)', '(not seen)', '(seen only from far away, through trees)', 'night, floodlights, megaphone, rain on his poncho', 'standing in the bow of his speedboat, searchlight', 'only in endings'],
    personality:
      'Courteous, cultured, patient and utterly without mercy. Never raises his voice because he never needs to. Treats murder as bookkeeping. Enjoys politeness as a weapon. Quotes prices, not threats.',
    voice: {
      gemini: 'Algenib',
      candidates: ['Algenib', 'Schedar', 'Rasalgethi'],
      why: 'A still, silver-haired 60-year-old boss in a poncho: low, dry, gravelly and unhurried, older than everyone but Luz and Sam. Algenib (gravelly) first; Schedar (even) or Rasalgethi as alternates.',
      accent: 'Educated upper-class Latin American (Lima/Bogotá) English: precise, slow, every consonant placed.',
      register: 'Low, dry, gravelly baritone.',
      style: 'Slow, calm, courteous, faintly amused. Pauses before the cruel part of a sentence. Over the megaphone he is just as calm: the menace is that he never shouts.',
      avoid: 'Never shouting, never a cackle, never a cartoon accent.',
    },
  },
  BRITO: {
    name: 'Brito',
    role: "Vargas's enforcer.",
    look: 'Man, 40, heavyset, shaved head, a long scar across his left cheek, mirrored aviator sunglasses even in rain, black t-shirt, black cargo trousers, a rifle on a sling, a gold chain.',
    states: ['leaning out of a black pickup window in the rain', '(not seen)', 'in the back of a pickup on the logging road, rifle up', 'in the floodlights behind Vargas', 'running down the dock at the landing, rifle up', 'only in endings'],
    personality: 'Bored, blunt, few words. Violence is his job and he is good at his job.',
    voice: {
      gemini: 'Alnilam',
      candidates: ['Alnilam', 'Orus', 'Umbriel'],
      why: "A heavyset, shaven-headed 40-year-old enforcer behind mirrored glasses: naturally deep, heavy, grounded masculine voice — blunt and intimidating without sounding weird or forced. Alnilam (deep, firm) first; Orus or Umbriel as alternates.",
      accent: 'Heavy rural Latin American Spanish accent.',
      register: 'Deep, heavy, naturally masculine baritone. Blunt and flat.',
      style: 'Short, flat, bored menace. Says the minimum.',
      avoid: 'Never theatrical, never warbly or artificially pitch-dropped.',
    },
  },
  LUZ: {
    name: 'Luz Marina Ortega',
    role: 'Radio operator at Puerto Lume tower. Heard over the radio almost always.',
    look: 'Woman, 60, plump, warm brown skin, curly grey hair pinned up, reading glasses on a beaded chain, a flowered blouse, a headset with a boom mic. Her tower room: an old radio desk with glowing dials, a fan, a saint\'s picture, a thermos, rain on the window behind her.',
    states: ['at her desk at dawn, coffee', 'leaning into the mic, fear, storm outside', 'night, alone, lamp on, calling and calling', 'night, lamp, headset', 'dawn, exhausted, still at the desk', 'at her desk or in endings'],
    personality: 'Motherly, chatty, brave, has known Rosa for years and scolds her like a daughter. Strict radio procedure that breaks when she is frightened.',
    voice: {
      gemini: 'Sulafat',
      candidates: ['Sulafat', 'Vindemiatrix', 'Aoede'],
      why: 'A plump, curly-haired 60-year-old radio operator who mothers everyone: warm, quick, mature female voice. Sulafat (warm) first; Vindemiatrix (gentle) or Aoede (breezy).',
      accent: 'Latin American Spanish accent, warm and quick.',
      register: 'Warm mid-range alto.',
      style: 'Crisp radio procedure ("Gull, Gull, this is Lume tower") with warmth leaking through; the professional voice cracks when she is scared. Always processed as radio afterwards: do not imitate radio static with the voice.',
      avoid: 'Never robotic.',
    },
  },
  ANA: {
    name: 'Ana',
    role: "Teo's mother, in Itai. Has the fever.",
    look: 'Woman, 50, Indigenous Amazonian, long black hair streaked with grey, a strong proud face hollowed by fever, a faded yellow cotton dress, a woven bead bracelet that matches Teo\'s necklace cord.',
    states: ['(not seen)', '(not seen)', '(not seen)', '(not seen)', '(not seen)', 'feverish but on her feet, a shawl over the yellow dress'],
    personality: 'Proud, dry-humoured, bossy, tough. Insists it is only a cold. Loves her son ferociously and would never say so plainly.',
    voice: {
      gemini: 'Gacrux',
      candidates: ['Gacrux', 'Achernar', 'Erinome'],
      why: 'A proud 50-year-old village mother thinned by fever: a mature, low, slightly hoarse female voice that must sound older and rougher than Rosa. Gacrux (mature) first; Achernar (soft) or Erinome (clear).',
      accent: 'Indigenous Amazonian Spanish accent, careful English.',
      register: 'Low, hoarse from fever.',
      style: 'Dry, slow, commanding, teasing. Grief or relief comes out as a crack in an otherwise steady voice.',
      avoid: 'Never frail-sounding for long.',
    },
  },
};

// ---------------------------------------------------------------- sets
// light: the default light for the set. Direction lines may change the time only when the story does.
const SETS = {
  airstrip: { name: 'Puerto Lume airstrip', look: 'A red-dirt runway cut into the jungle beside the wide brown Serpa, puddles from last night\'s rain, a rusting corrugated-iron hangar with a hand-painted sign-less door, oil drums, a windsock, a fuel bowser, palm trees and the jungle wall behind. Tin roofs of the town down by the river.', light: 'Dawn: low golden sun from the left, mist on the river, long shadows, wet ground shining.' },
  hangar: { name: 'The hangar mouth in rain', look: 'Inside the open hangar looking out: tools on a bench, a calendar, the Gull\'s nose, sheets of rain beyond, the airstrip turning to mud.', light: 'Grey storm light from outside, a warm bare bulb inside.' },
  tower: { name: "Luz's radio room", look: 'A cramped room at the top of the Puerto Lume radio tower: an old radio desk with glowing dials and a microphone, a desk fan, a saint\'s picture, a thermos and cups, maps pinned up, a rain-streaked window over the airstrip.', light: 'A warm desk lamp against blue window light; at night, only the lamp and the dials.' },
  cabin: { name: 'Inside the Gull, flying', look: 'Cramped four-seat cabin of the Gull: Rosa left at the yoke, a passenger seat right, two rear seats, the cooler strapped behind Rosa\'s seat, worn leather, analogue gauges, a hula-girl figure on the dash, windows full of endless jungle below.', light: 'Bright daylight through the windows, warm reflected light on faces.' },
  storm: { name: 'The Gull in the storm', look: 'The same cockpit in a violent storm: rain sheeting across the windshield, the gauges spinning, the engine cowling smoking, everything shaking.', light: 'Dark green-grey with white lightning flashes and red warning lights.' },
  sky: { name: 'Above the jungle', look: 'Aerial views over an endless sea of rainforest canopy, the Serpa winding through it, mist in the valleys, storm walls on the horizon; the gold mine as an orange scar of mud pits and shacks.', light: 'Depends on the moment: golden morning, then storm.' },
  kapok: { name: 'The kapok tree', look: 'A giant kapok tree sixty metres tall with enormous buttress roots and spreading branches thick with bromeliads, vines and orchids. The Gull is wedged nose-down in its crown, one wing torn off, cargo spilling, the cabin hanging over a sheer drop to the forest floor.', light: 'Dappled green light, shafts of sun through mist, wet leaves glistening after the storm.' },
  forest: { name: 'The forest floor', look: 'The deep rainforest floor: huge buttress roots, ferns, fallen trunks covered in moss, lianas, leaf litter, bullet ants, a dim green cathedral.', light: 'Hazy green half-light with occasional sharp shafts of sun.' },
  forest_night: { name: 'The forest at night', look: 'The same forest after dark: black trunks, fireflies, glowing fungi, eyes in the dark.', light: 'Deep blue-teal moonlight through gaps, warm flashlight beams.' },
  creek: { name: 'The creek', look: 'A narrow brown creek under hanging roots and vines, half-sunk logs, a caiman\'s eyes on the surface, a muddy bank with a hidden dugout canoe.', light: 'Humid green morning light, reflections on brown water.' },
  ridge: { name: 'The ridge', look: 'A steep muddy ridge, roots and rocks as handholds, ferns, and at the top a break in the trees with a view over a misty valley and the logging road far below.', light: 'Cool misty light below, bright sun at the top.' },
  road: { name: 'The logging road', look: 'An overgrown red-dirt logging road through the jungle, deep tyre ruts full of orange water, fallen logs, a burned-out truck, dense ferns along the edges to hide in.', light: 'Harsh midday sun, deep shadow in the ferns.' },
  stream: { name: 'The poisoned stream', look: 'A small forest stream over mossy rocks, the water tinted orange by mine run-off, dead fish in the shallows, one clean trickle from a rock face.', light: 'Afternoon green light.' },
  camp: { name: 'The night camp', look: 'A shelter of giant leaves lashed to a fallen trunk, the group huddled together, the cooler in the middle, rain pouring off the leaf edges.', light: 'Cold blue darkness, rain catching moonlight, faces barely lit.' },
  fire: { name: 'The fire', look: 'The same shelter with a small campfire, steam rising off wet clothes, faces close together.', light: 'Warm orange firelight on faces, blue rain beyond, sparks.' },
  vargas_night: { name: "Vargas's floodlights", look: 'Through the trees from the camp: black pickup trucks on the road, floodlights blazing, men with flashlights and dogs, Vargas on the bonnet of a truck with a megaphone, rain slanting through the light.', light: 'Hard white floodlights and yellow flashlights cutting through blue rain.' },
  river: { name: 'The flooded Serpa', look: 'The river in full flood: a kilometre of fast brown water, drowned trees, floating islands of debris, a dark jungle wall on each bank.', light: 'Grey-gold dawn, mist on the water.' },
  landing: { name: 'The mine landing', look: 'An illegal mine\'s river landing: a rickety wooden dock, motorboats, fuel drums, tin shacks, orange mud pits climbing the hill, sluice pipes, workers in chains carrying sacks, guards with rifles.', light: 'Flat overcast light, orange mud, grey sky.' },
  rapids: { name: 'The rapids', look: 'A narrow gorge where the flood river turns to violent white water over rocks.', light: 'White spray, dark rock, a slash of sky.' },
  calm: { name: 'The calm stretch', look: 'A wide, glassy stretch of river after the rapids, pink river dolphins surfacing, egrets, mist.', light: 'Soft pearl morning light, mirror reflections.' },
  flooded_forest: { name: 'The flooded forest', look: 'Trees standing in black water off the main river, a maze of trunks and hanging roots, perfect for hiding a boat.', light: 'Dim green shade, shafts of light, a searchlight sweeping.' },
  chase: { name: 'The river chase', look: 'The open flood river with Vargas\'s white speedboat closing from the right on the small boat, spray, wake, drowned trees flashing past.', light: 'Late afternoon, low sun through spray, storm clouds behind.' },
  itai: { name: 'Itai', look: 'A riverside village of wooden stilt houses with palm-thatch and tin roofs, plank walkways, hammocks, canoes pulled up on the bank, children, dogs, a football pitch of mud with bamboo goals.', light: 'Amber sunset over the river, long warm light, smoke from cooking fires.' },
  clinic: { name: 'The Itai clinic', look: 'A one-room clinic on stilts: a wooden table, a hurricane lamp, a line of children and mothers out the door, the cooler open on the table, hammocks of the sick along the wall.', light: 'Warm lamp light inside, blue dusk through the door.' },
  itai_night: { name: 'Itai at night', look: 'The stilt village after dark: lanterns, cooking fires, the black river, stars.', light: 'Warm lanterns, deep blue night.' },
  itai_dawn: { name: 'Itai at dawn', look: 'The village and river at first light, mist, a single canoe.', light: 'Pale pink-gold dawn, mist.' },
  town: { name: 'Puerto Lume town', look: 'The river town: a muddy main street, a police station with a flag, a bank with bars on the windows, a café, motorbikes.', light: 'Hot daylight.' },
  capital: { name: 'The capital', look: 'A city newsroom at night, a printing press, newspapers stacked; or the steps of a courthouse with cameras.', light: 'Fluorescent newsroom light, or bright day.' },
};

module.exports = { WORLD, STYLE, CAMERA, PROPS, CHARACTERS, SETS };
