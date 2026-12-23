# Canopy: production bible

This is the single source of truth for how Canopy looks and sounds. Every image and every voice clip is generated from it plus the per-line direction in SHOTLIST.md. Generated from `direction/bible.js` by `node tools/direction.js`: edit the bible, not this file.

## The world

Canopy is set in the present day in a fictional Spanish-speaking corner of the upper Amazon. Puerto Lume is a river town with one red-dirt airstrip, a radio tower and a bank. The Serpa is a huge brown river that floods every rainy season. Itai is an Indigenous stilt village three days upriver by boat and two hours by air. Vargas runs an illegal gold mine in the valley between them: orange mud pits, mercury-poisoned water, workers kept in debt and chains. The story covers three days in the rainy season: dawn on the airstrip, a storm crash, two days of walking, one night of rain, a flood river, and evening in Itai.

## Visual style

Cinematic painterly realism: a prestige animated feature painted by hand. Think matte-painting backgrounds, confident visible brushwork, volumetric light through mist and rain, expressive but realistic faces. Not anime, not cartoon, not 3D plastic, not photo.

**Prompt style line (starts every image prompt):** Cinematic painterly illustration, hand-painted feature-film concept art, visible confident brushwork, realistic proportions and expressive faces, volumetric light, atmospheric depth, rich but natural color, film still, 16:9.

**Never:** No text, letters, captions, subtitles, logos, watermarks, signatures or UI (the only lettering ever allowed is GULL on the plane's tail). No extra fingers, no warped faces, no duplicate characters, no modern brand logos, no anime eyes, no cartoon proportions, no 3D render look.

**Palette**

- Jungle: deep emerald, moss, olive and blue-green shadows; never neon green.
- Skin: warm and varied, always lit to read clearly against green.
- Danger and Vargas: orange mine mud, rust, sodium-yellow flashlights, his green poncho going near-black.
- Hope and Itai: amber sunset, cooking-fire orange, turquoise sky after rain.
- Night: moonlit blue-teal with warm practical light (fire, flashlight, flare). Never flat black.
- The vaccine cooler is always the cleanest, brightest white in frame: the eye should find it.

## Big-screen rules (projector)

- Final images are shown full-screen on a projector: render 16:9 at 2K (2560x1440) or larger.
- Keep the bottom 22% of the frame free of faces, hands doing something important and key props: subtitles sit there.
- Keep the subject inside the centre 80% horizontally: projectors and TVs crop edges.
- Strong mid-tone contrast and clear silhouettes. Avoid large areas of crushed black or blown white: projectors wash out both.
- One clear subject per image. Busy backgrounds go soft (depth of field, mist, rain) so the subject reads from the back of a room.
- No fine noise, film grain or tiny patterns: they shimmer when scaled.

## Camera language

| Size | Meaning |
|---|---|
| EWS | extreme wide: the place is the subject, people tiny |
| WS | wide: full bodies and their surroundings |
| MWS | medium wide: knees up, two or three people |
| MS | medium: waist up |
| MCU | medium close-up: chest up |
| CU | close-up: the face fills the frame |
| ECU | extreme close-up: eyes, mouth, a hand, a detail |
| INSERT | an object or detail with no face: the cooler display, a strap, the ledger, a rifle |
| OTS | over the shoulder of one character onto another |
| POV | what a character sees, from their eyes |
| TWO | two-shot: two characters sharing the frame |
| AERIAL | from the air, looking down or along |

| Angle | Meaning |
|---|---|
| eye | eye level: neutral, honest |
| low | low angle: power, threat, heroism |
| high | high angle: smallness, vulnerability |
| top | top-down: maps, bodies, the cooler, fate |
| dutch | tilted horizon: panic, crash, chaos (use sparingly) |
| ground | from the forest floor: roots and ferns in the foreground |

| Lens | Use |
|---|---|
| 16mm | very wide, deep space, slight distortion: crash, rapids, the canopy |
| 24mm | wide: establishing, action with surroundings |
| 35mm | natural: most dialogue in groups |
| 50mm | intimate: one-on-one talk |
| 85mm | portrait: close-ups, soft background |
| 135mm | telephoto: compressed jungle, watching from far, surveillance, Vargas |

| Move (in-game drift on the still image) | Use |
|---|---|
| push | slow push in: tension, realisation, intimacy |
| pull | slow pull out: isolation, reveal of the surroundings, endings |
| left | drift left: travel and searching |
| right | drift right: travel and searching (the journey downriver moves left to right) |
| rise | rise up: awe, escape, height, the canopy |
| fall | sink down: dread, falling, going under |
| shake | hand-held shake: impact, crash, chase, struggle (action moments only) |
| still | locked off: stillness, silence, holding breath |

**Rules for every sequence**

- Every line of dialogue gets its own image. No two consecutive images may share the same shot size AND subject.
- Each scene opens with an establishing or re-establishing image (EWS, WS or AERIAL) unless it continues in the same spot.
- Show the most interesting thing, not always the speaker. About one line in four shows the listener reacting, a hand, a prop, or what the speaker is looking at.
- Never more than two talking close-ups in a row. Break them with a wide, an insert, a POV or a two-shot.
- Climb in size as tension rises (WS > MS > CU > ECU) and pull back wide after a release.
- Screen direction: the journey toward Itai always moves left to right. Vargas, his trucks and his boat come from the right, moving left.
- Keep the 180-degree rule within a conversation: if Rosa is on the left looking right, she stays there until the camera visibly moves.
- Use depth: a foreground layer (leaves, rain, a strut, rope, a shoulder), a sharp subject, and a soft background.
- Light follows time and place (see sets). A night scene stays night; rain keeps falling until the scene says it stops.
- Action moments: hand-held shake, dutch angles allowed, motion blur on the edges, the subject still sharp.
- Thoughts (lines marked ~) show what Rosa sees or remembers, softer and closer, often with a shallow focus.
- Radio lines (marked @) cut to Luz in her tower room or to the radio in the speaker's hand, alternating.

## Characters

### Rosa Vega (ROSA)

*Bush pilot, owner of the Gull. The player character.*

**Look (fixed):** Woman, 34, Colombian, sun-browned olive skin, strong cheekbones, dark brown eyes, a thin pale scar through her left eyebrow, thick dark brown hair in a messy low braid with loose strands, athletic and wiry. Faded olive-green canvas flight jacket with a small worn Air Force rescue patch on the left shoulder, grey tank top, tan cargo trousers, scuffed brown work boots, a cheap digital watch.

| Chapter | State |
|---|---|
| 1 Puerto Lume | clean, jacket on, braid neat, aviator sunglasses pushed up on her head |
| 2 The Crash | fresh cut along the hairline, blood dried on the temple, jacket torn at one elbow, sunglasses gone |
| 3 The Green | mud to the knees, sweat-soaked tank top, jacket tied round her waist, scratches on her arms |
| 4 Night | soaked through, hair loose and wet, jacket back on against the cold, exhausted eyes |
| 5 The River | river-soaked, a rope burn on one palm, hair plastered, jaw set |
| 6 Itai | dried mud, exhausted, bruised, the jacket filthy but on |

**Personality:** Dry, wry, proud, stubborn. Hides fear behind jokes and understatement, and gets quieter, not louder, when things are bad. Talks to her plane like an old friend. Ex-Air Force rescue pilot who lost someone once and never says so outright. Loyal to the bone, terrible with money, allergic to being told what to do. Warm with Teo in a gruff big-sister way.

**Voice (Gemini `Despina`; alternates `Aoede`, `Kore`):** A 34-year-old wiry ex-military pilot with a scar and a braid: unmistakably feminine, warm and grounded with quiet grit — tough through composure rather than a harsh voice. Despina (smooth, warm feminine) first; Aoede (breezy, expressive) or Kore (firmer/lower) as alternates.

- Register: Warm, clearly feminine mezzo-alto. Relaxed and dry in calm moments.
- Accent: Light Colombian Spanish accent on fluent English: soft, clipped consonants, open vowels, an occasional rolled r. Never cartoonish.
- Style: Short sentences, deadpan understatement, a warm half-smile in the voice when joking. Under stress she becomes slower, quieter and very precise, like radio procedure. Real anger comes out cold, not shouted. Her thoughts (~) are softer, closer to the mic, almost a murmur.
- Avoid: Never melodramatic, never sing-song, never harsh or masculine.

### Teo (TEO)

*Rosa's seventeen-year-old mechanic, from Itai. His mother has the fever.*

**Look (fixed):** Boy, 17, Indigenous Amazonian, lean and wiry, warm brown skin, short black hair with a long fringe falling into his eyes, quick bright eyes, a wide grin. Bright red football jersey with a white number 9, faded black shorts over grey leggings, red flip-flops traded for borrowed rubber boots after the crash, a cord necklace with a jaguar tooth, a grease smudge on one cheek.

| Chapter | State |
|---|---|
| 1 Puerto Lume | clean jersey, grease smudge, flip-flops |
| 2 The Crash | a bleeding cut on his forehead (later a strip of torn shirt tied round it), jersey ripped at the collar, rubber boots |
| 3 The Green | muddy jersey, headband of torn cloth, a scratched arm; if his arm was broken, a sling made from a seat strap |
| 4 Night | soaked jersey clinging, shivering, the headband still on |
| 5 The River | river-soaked, the jersey torn further, fierce eyes |
| 6 Itai | exhausted, filthy jersey, the jaguar tooth necklace in his fist |

**Personality:** Bright, funny, restless, endlessly optimistic. Football-mad (calls himself "The Catfish" because he is slippery). Hero-worships Rosa and teases her constantly. Pretends to be braver than he is. Under the jokes he is terrified for his mother and hates feeling helpless. Knows the forest legends from his grandmother and half believes them.

**Voice (Gemini `Puck`; alternates `Sadachbia`, `Achird`):** A lean, grinning 17-year-old boy in a football jersey: clearly a teenager — light, quick, youthful high tenor that sounds unmistakably younger than the adult men. Puck (bright, youthful) first; Sadachbia or Achird as alternates.

- Register: Light, youthful teenage tenor (clearly 17, never a mature adult baritone) that rises when he is scared or excited.
- Accent: Amazonian Spanish accent on quick, confident English learned from football commentators and pilots. Light Portuguese/Spanish musicality, rising intonation.
- Style: Fast, runs words together when excited, repeats words for effect ("Twice. Every week you say twice."), lots of boyish energy. Jokes land with a grin you can hear. When frightened he speeds up and gets higher; when grieving he goes very small and slow, like a kid.
- Avoid: Never deep or adult-sounding, never a cartoon kid voice, never an American teen drawl.

### Dr. Samuel Okoro (SAM)

*Nigerian doctor who has worked on the river for twenty years. Carries the knowledge of the vaccine.*

**Look (fixed):** Man, 56, Nigerian, deep brown skin, kind lined face, close-cropped grey hair and a short neat grey beard, round wire-rimmed glasses, broad and solid. Pale blue linen shirt with rolled sleeves, khaki trousers, a stethoscope in his breast pocket, a battered leather doctor's satchel, a wooden rosary bracelet.

| Chapter | State |
|---|---|
| 1 Puerto Lume | crisp shirt, glasses clean |
| 2 The Crash | right leg broken below the knee (from now on splinted with plane struts and torn seat fabric), one lens of his glasses cracked, shirt torn and bloodied |
| 3 The Green | carried or on a pole stretcher, splinted leg, grey with pain but smiling, mud-streaked |
| 4 Night | shivering in a foil blanket or jacket, splint, glasses fogged |
| 5 The River | soaked, splint, holding the cooler in his lap in the boat |
| 6 Itai | exhausted, on a crutch cut from a branch, working anyway |

**Personality:** Warm, wise, wry and unshakeable. Treats terror with gentle jokes and good manners. Formal English, loves a proverb, calls people "my friend". Deeply moral: children first, always. Complains about Rosa's coffee. Has seen too many villages lose too many children and refuses to lose another. Never self-pitying, even with a broken leg.

**Voice (Gemini `Charon`; alternates `Sadaltager`, `Algieba`):** A broad, grey-bearded 56-year-old doctor with round glasses: the deepest, warmest, slowest voice in the cast, a voice you trust with your life. Charon (deep, informative) first; Sadaltager (knowledgeable) or Algieba (smooth) as alternates.

- Register: Deep, warm bass-baritone. Unhurried.
- Accent: Nigerian (Igbo, Lagos-educated) English: rich rhythm, precise and slightly formal diction, warm rounded vowels, gentle stress on unexpected syllables.
- Style: Measured and kind, a smile in the voice, a doctor's calm authority. Laughs easily. In pain he keeps talking through clenched teeth and makes jokes. When serious (the fever, the children) he slows right down and every word weighs something.
- Avoid: Never a stereotype, never shouty, never rushed.

### Grant Holloway (GRANT)

*American accountant for Vargas's mine, running with the ledger that proves everything. Claims to be a geologist.*

**Look (fixed):** Man, 45, pale white American, soft-bodied, thinning sandy-blond hair, nervous pale blue eyes, a two-day stubble. Expensive cream linen suit, pale pink shirt, loosened burgundy tie, a heavy gold watch, polished loafers that are completely wrong for the jungle.

| Chapter | State |
|---|---|
| 1 Puerto Lume | sweat-stained but sharp suit, tie loosened, clutching the silver case |
| 2 The Crash | jacket torn, a cut on his cheek, tie gone, one loafer lost (tied with vine) |
| 3 The Green | suit trousers ripped at the knee, sunburned, shirt untucked and filthy; if bound, wrists tied with orange cargo strap |
| 4 Night | soaked, shivering, suit jacket over his head against the rain |
| 5 The River | river-soaked, desperate, the ledger clutched to his chest if he has it |
| 6 Itai | wrecked, hollow-eyed, the suit a rag |

**Personality:** Nervous, chatty, self-justifying, a salesman with no product left but himself. Smooth when he thinks he is in control, falls apart when he is not. A coward who keeps almost being brave. Haunted by a worker he watched Brito kill. Wants forgiveness without asking for it.

**Voice (Gemini `Fenrir`; alternates `Enceladus`, `Zubenelgenubi`):** A soft, sweating 45-year-old American in a ruined linen suit: mid-pitch, quick and slightly thin, a salesman losing his nerve. Fenrir (excitable) first; Enceladus (breathy) for the confession-heavy feel, Zubenelgenubi (casual) for the smooth bargaining side.

- Register: Mid-range tenor-baritone that goes thin and fast under pressure.
- Accent: General American (Ohio), educated, corporate.
- Style: Talks too much and too fast, over-explains, nervous laughs, sentences that trail off or restart. Slick and charming when bargaining ("Five thousand dollars says it is a taxi"). In confession he goes quiet, halting and raw.
- Avoid: Never a villain voice, never confident for long.

### Aurelio Vargas (VARGAS)

*Owner of the illegal gold mine. The antagonist.*

**Look (fixed):** Man, 60, Latin American, silver hair swept straight back, neat white moustache, weathered tan face, calm cold grey eyes, very upright and still. Dark green waxed rain poncho over a crisp white shirt, a heavy gold signet ring, a slim cigar he rarely lights. Often lit from below by floodlights or from the side by a searchlight.

| Chapter | State |
|---|---|
| 1 Puerto Lume | (not seen) |
| 2 The Crash | (not seen) |
| 3 The Green | (seen only from far away, through trees) |
| 4 Night | night, floodlights, megaphone, rain on his poncho |
| 5 The River | standing in the bow of his speedboat, searchlight |
| 6 Itai | only in endings |

**Personality:** Courteous, cultured, patient and utterly without mercy. Never raises his voice because he never needs to. Treats murder as bookkeeping. Enjoys politeness as a weapon. Quotes prices, not threats.

**Voice (Gemini `Algenib`; alternates `Schedar`, `Rasalgethi`):** A still, silver-haired 60-year-old boss in a poncho: low, dry, gravelly and unhurried, older than everyone but Luz and Sam. Algenib (gravelly) first; Schedar (even) or Rasalgethi as alternates.

- Register: Low, dry, gravelly baritone.
- Accent: Educated upper-class Latin American (Lima/Bogotá) English: precise, slow, every consonant placed.
- Style: Slow, calm, courteous, faintly amused. Pauses before the cruel part of a sentence. Over the megaphone he is just as calm: the menace is that he never shouts.
- Avoid: Never shouting, never a cackle, never a cartoon accent.

### Brito (BRITO)

*Vargas's enforcer.*

**Look (fixed):** Man, 40, heavyset, shaved head, a long scar across his left cheek, mirrored aviator sunglasses even in rain, black t-shirt, black cargo trousers, a rifle on a sling, a gold chain.

| Chapter | State |
|---|---|
| 1 Puerto Lume | leaning out of a black pickup window in the rain |
| 2 The Crash | (not seen) |
| 3 The Green | in the back of a pickup on the logging road, rifle up |
| 4 Night | in the floodlights behind Vargas |
| 5 The River | running down the dock at the landing, rifle up |
| 6 Itai | only in endings |

**Personality:** Bored, blunt, few words. Violence is his job and he is good at his job.

**Voice (Gemini `Alnilam`; alternates `Orus`, `Umbriel`):** A heavyset, shaven-headed 40-year-old enforcer behind mirrored glasses: naturally deep, heavy, grounded masculine voice — blunt and intimidating without sounding weird or forced. Alnilam (deep, firm) first; Orus or Umbriel as alternates.

- Register: Deep, heavy, naturally masculine baritone. Blunt and flat.
- Accent: Heavy rural Latin American Spanish accent.
- Style: Short, flat, bored menace. Says the minimum.
- Avoid: Never theatrical, never warbly or artificially pitch-dropped.

### Luz Marina Ortega (LUZ)

*Radio operator at Puerto Lume tower. Heard over the radio almost always.*

**Look (fixed):** Woman, 60, plump, warm brown skin, curly grey hair pinned up, reading glasses on a beaded chain, a flowered blouse, a headset with a boom mic. Her tower room: an old radio desk with glowing dials, a fan, a saint's picture, a thermos, rain on the window behind her.

| Chapter | State |
|---|---|
| 1 Puerto Lume | at her desk at dawn, coffee |
| 2 The Crash | leaning into the mic, fear, storm outside |
| 3 The Green | night, alone, lamp on, calling and calling |
| 4 Night | night, lamp, headset |
| 5 The River | dawn, exhausted, still at the desk |
| 6 Itai | at her desk or in endings |

**Personality:** Motherly, chatty, brave, has known Rosa for years and scolds her like a daughter. Strict radio procedure that breaks when she is frightened.

**Voice (Gemini `Sulafat`; alternates `Vindemiatrix`, `Aoede`):** A plump, curly-haired 60-year-old radio operator who mothers everyone: warm, quick, mature female voice. Sulafat (warm) first; Vindemiatrix (gentle) or Aoede (breezy).

- Register: Warm mid-range alto.
- Accent: Latin American Spanish accent, warm and quick.
- Style: Crisp radio procedure ("Gull, Gull, this is Lume tower") with warmth leaking through; the professional voice cracks when she is scared. Always processed as radio afterwards: do not imitate radio static with the voice.
- Avoid: Never robotic.

### Ana (ANA)

*Teo's mother, in Itai. Has the fever.*

**Look (fixed):** Woman, 50, Indigenous Amazonian, long black hair streaked with grey, a strong proud face hollowed by fever, a faded yellow cotton dress, a woven bead bracelet that matches Teo's necklace cord.

| Chapter | State |
|---|---|
| 1 Puerto Lume | (not seen) |
| 2 The Crash | (not seen) |
| 3 The Green | (not seen) |
| 4 Night | (not seen) |
| 5 The River | (not seen) |
| 6 Itai | feverish but on her feet, a shawl over the yellow dress |

**Personality:** Proud, dry-humoured, bossy, tough. Insists it is only a cold. Loves her son ferociously and would never say so plainly.

**Voice (Gemini `Gacrux`; alternates `Achernar`, `Erinome`):** A proud 50-year-old village mother thinned by fever: a mature, low, slightly hoarse female voice that must sound older and rougher than Rosa. Gacrux (mature) first; Achernar (soft) or Erinome (clear).

- Register: Low, hoarse from fever.
- Accent: Indigenous Amazonian Spanish accent, careful English.
- Style: Dry, slow, commanding, teasing. Grief or relief comes out as a crack in an otherwise steady voice.
- Avoid: Never frail-sounding for long.

## Sets

### Puerto Lume airstrip (`airstrip`)

A red-dirt runway cut into the jungle beside the wide brown Serpa, puddles from last night's rain, a rusting corrugated-iron hangar with a hand-painted sign-less door, oil drums, a windsock, a fuel bowser, palm trees and the jungle wall behind. Tin roofs of the town down by the river.

**Default light:** Dawn: low golden sun from the left, mist on the river, long shadows, wet ground shining.

### The hangar mouth in rain (`hangar`)

Inside the open hangar looking out: tools on a bench, a calendar, the Gull's nose, sheets of rain beyond, the airstrip turning to mud.

**Default light:** Grey storm light from outside, a warm bare bulb inside.

### Luz's radio room (`tower`)

A cramped room at the top of the Puerto Lume radio tower: an old radio desk with glowing dials and a microphone, a desk fan, a saint's picture, a thermos and cups, maps pinned up, a rain-streaked window over the airstrip.

**Default light:** A warm desk lamp against blue window light; at night, only the lamp and the dials.

### Inside the Gull, flying (`cabin`)

Cramped four-seat cabin of the Gull: Rosa left at the yoke, a passenger seat right, two rear seats, the cooler strapped behind Rosa's seat, worn leather, analogue gauges, a hula-girl figure on the dash, windows full of endless jungle below.

**Default light:** Bright daylight through the windows, warm reflected light on faces.

### The Gull in the storm (`storm`)

The same cockpit in a violent storm: rain sheeting across the windshield, the gauges spinning, the engine cowling smoking, everything shaking.

**Default light:** Dark green-grey with white lightning flashes and red warning lights.

### Above the jungle (`sky`)

Aerial views over an endless sea of rainforest canopy, the Serpa winding through it, mist in the valleys, storm walls on the horizon; the gold mine as an orange scar of mud pits and shacks.

**Default light:** Depends on the moment: golden morning, then storm.

### The kapok tree (`kapok`)

A giant kapok tree sixty metres tall with enormous buttress roots and spreading branches thick with bromeliads, vines and orchids. The Gull is wedged nose-down in its crown, one wing torn off, cargo spilling, the cabin hanging over a sheer drop to the forest floor.

**Default light:** Dappled green light, shafts of sun through mist, wet leaves glistening after the storm.

### The forest floor (`forest`)

The deep rainforest floor: huge buttress roots, ferns, fallen trunks covered in moss, lianas, leaf litter, bullet ants, a dim green cathedral.

**Default light:** Hazy green half-light with occasional sharp shafts of sun.

### The forest at night (`forest_night`)

The same forest after dark: black trunks, fireflies, glowing fungi, eyes in the dark.

**Default light:** Deep blue-teal moonlight through gaps, warm flashlight beams.

### The creek (`creek`)

A narrow brown creek under hanging roots and vines, half-sunk logs, a caiman's eyes on the surface, a muddy bank with a hidden dugout canoe.

**Default light:** Humid green morning light, reflections on brown water.

### The ridge (`ridge`)

A steep muddy ridge, roots and rocks as handholds, ferns, and at the top a break in the trees with a view over a misty valley and the logging road far below.

**Default light:** Cool misty light below, bright sun at the top.

### The logging road (`road`)

An overgrown red-dirt logging road through the jungle, deep tyre ruts full of orange water, fallen logs, a burned-out truck, dense ferns along the edges to hide in.

**Default light:** Harsh midday sun, deep shadow in the ferns.

### The poisoned stream (`stream`)

A small forest stream over mossy rocks, the water tinted orange by mine run-off, dead fish in the shallows, one clean trickle from a rock face.

**Default light:** Afternoon green light.

### The night camp (`camp`)

A shelter of giant leaves lashed to a fallen trunk, the group huddled together, the cooler in the middle, rain pouring off the leaf edges.

**Default light:** Cold blue darkness, rain catching moonlight, faces barely lit.

### The fire (`fire`)

The same shelter with a small campfire, steam rising off wet clothes, faces close together.

**Default light:** Warm orange firelight on faces, blue rain beyond, sparks.

### Vargas's floodlights (`vargas_night`)

Through the trees from the camp: black pickup trucks on the road, floodlights blazing, men with flashlights and dogs, Vargas on the bonnet of a truck with a megaphone, rain slanting through the light.

**Default light:** Hard white floodlights and yellow flashlights cutting through blue rain.

### The flooded Serpa (`river`)

The river in full flood: a kilometre of fast brown water, drowned trees, floating islands of debris, a dark jungle wall on each bank.

**Default light:** Grey-gold dawn, mist on the water.

### The mine landing (`landing`)

An illegal mine's river landing: a rickety wooden dock, motorboats, fuel drums, tin shacks, orange mud pits climbing the hill, sluice pipes, workers in chains carrying sacks, guards with rifles.

**Default light:** Flat overcast light, orange mud, grey sky.

### The rapids (`rapids`)

A narrow gorge where the flood river turns to violent white water over rocks.

**Default light:** White spray, dark rock, a slash of sky.

### The calm stretch (`calm`)

A wide, glassy stretch of river after the rapids, pink river dolphins surfacing, egrets, mist.

**Default light:** Soft pearl morning light, mirror reflections.

### The flooded forest (`flooded_forest`)

Trees standing in black water off the main river, a maze of trunks and hanging roots, perfect for hiding a boat.

**Default light:** Dim green shade, shafts of light, a searchlight sweeping.

### The river chase (`chase`)

The open flood river with Vargas's white speedboat closing from the right on the small boat, spray, wake, drowned trees flashing past.

**Default light:** Late afternoon, low sun through spray, storm clouds behind.

### Itai (`itai`)

A riverside village of wooden stilt houses with palm-thatch and tin roofs, plank walkways, hammocks, canoes pulled up on the bank, children, dogs, a football pitch of mud with bamboo goals.

**Default light:** Amber sunset over the river, long warm light, smoke from cooking fires.

### The Itai clinic (`clinic`)

A one-room clinic on stilts: a wooden table, a hurricane lamp, a line of children and mothers out the door, the cooler open on the table, hammocks of the sick along the wall.

**Default light:** Warm lamp light inside, blue dusk through the door.

### Itai at night (`itai_night`)

The stilt village after dark: lanterns, cooking fires, the black river, stars.

**Default light:** Warm lanterns, deep blue night.

### Itai at dawn (`itai_dawn`)

The village and river at first light, mist, a single canoe.

**Default light:** Pale pink-gold dawn, mist.

### Puerto Lume town (`town`)

The river town: a muddy main street, a police station with a flag, a bank with bars on the windows, a café, motorbikes.

**Default light:** Hot daylight.

### The capital (`capital`)

A city newsroom at night, a printing press, newspapers stacked; or the steps of a courthouse with cameras.

**Default light:** Fluorescent newsroom light, or bright day.

## Recurring objects

- THE GULL: an old 1960s high-wing single-engine bush plane (Cessna-type but unbranded), faded red and cream-white paint, red stripe along the fuselage, oversized balloon tundra tyres, a dented cowling, a patched windshield, the word GULL hand-painted in black on the tail. Same plane in every shot.
- THE COOLER: a white hard-plastic medical cooler box, the size of a small suitcase, a red cross sticker on the lid, a small blue glowing digital temperature display on the side, two orange ratchet cargo straps. The brightest clean object in any frame.
- THE LEDGER: a fat black leather notebook with a red elastic band, pages crammed with handwritten columns of names and numbers.
- GRANT'S CASE: a scuffed silver aluminium briefcase with combination locks.
- THE RADIO: a chunky yellow handheld VHF radio with a stubby black aerial.
- THE FLARE GUN: an orange plastic flare pistol; when fired, a blinding magenta-red light.
- THE MACHETE: a long, worn machete with a black handle.
- THE MEDKIT: a red canvas first-aid bag with a white cross.
- VARGAS'S TRUCKS: black, mud-splattered pickup trucks with roll bars and floodlights.
- VARGAS'S BOAT: a fast white speedboat with a dark green stripe, twin outboard engines, a searchlight.
- THE CANOE: a dugout canoe, dark weathered wood, one paddle.

## How to generate

1. **Reference sheets first.** Generate each prompt in `gemini/references.jsonl` once (characters in their chapter-1 look, the Gull, the cooler). Check them by eye; regenerate until they match the bible. Save as `tools/refs/<ID>.png`.
2. **Images.** For every line in `gemini/images.jsonl`, attach the reference sheets it lists (`refs`) and send the `prompt`. Ask for 16:9 at 2K (2560x1440) or 4K. Save as WebP to the listed `file`. Generate in story order (the file is in story order) and compare each new image with the one before it: same faces, same clothes, same light for the scene.
3. **Voices.** For every entry in `gemini/voices.jsonl`, call the TTS model with `voice` as the prebuilt voice, `system` as the system instruction and `text` as the only user text. Reject any clip that adds words (the tool does this by length). Run the audition first (`tools/voices.py --audition`) and change a cast voice in the bible if it does not fit the face.
4. **Or let the tools do it:** `tools/art.py --engine gemini` and `tools/voices.py --engine gemini` (see canopy/README.md) do steps 1–3 with these exact prompts.
