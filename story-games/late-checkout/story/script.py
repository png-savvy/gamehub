"""Late Checkout, the whole night. python script.py writes story.json (the graph) and ../audio/script.json (what is said, and how).
A line: who | shot | mood | gestures | looks at | words | acting note.  '=id' in place of words reuses a line already recorded.
A shot without words: '-' | shot name | seconds. '?cond' in front of either means it only happens then.
'@name' in front gives a line its own name, so that lines can be added without renaming (and refilming) the ones around them; '~' means the
words have changed since it was first recorded; 'x' alone keeps the number of a line that is gone.
THE RULE OF THE NIGHT: they keep doing their jobs, and stay polite while you let them. It is in the water; it does not pass by biting."""
import json, re; from pathlib import Path
H = Path(__file__).resolve().parent.parent
VOICES = json.loads((H / 'audio' / 'script.json').read_text())['voices']; F = ' Natural film acting, not an announcer.'
VOICES.update(rosalind='A sharp, glamorous woman of seventy-one, old New York accent, dry smoky low voice, amused by everything.' + F, toby='A nervous nineteen-year-old American boy, light cracking tenor voice, talks fast, sweet and guilty.' + F, pruitt='A plump motherly Irish housekeeper in her sixties, female, sing-song soft voice, far too calm.' + F, chef='A huge Italian chef in his fifties, male, very deep booming bass voice, warm and proud with an Italian accent, a rumble of menace.' + F, vane='A wealthy hotel owner in his fifties, male, smooth upper-class English baritone, bored, cold and charming.' + F, guest='A middle-aged man speaking in a dry, hollow, very polite whispery American voice, slow and slightly wrong.' + F, bride='A young American woman, high sweet breathy voice with a frozen smile in it, sugary and dangerous.' + F, groom='A terrified young American man in his twenties, shaky mid-range voice, trying to stay quiet.' + F)
VOICES.update(kid='A seven-year-old American girl, small clear high child voice, calm, curious and matter-of-fact.' + F, mom='An American mother in her thirties, female, bright warm polished voice stretched too thin, dreamy and slightly hollow.' + F, dad='An American father in his forties, male, soft low bedtime-story voice, slow, tender, hollow, stuck.' + F, presser='A small meek old man, male, thin dry reedy voice, northern English accent, weary and literal.' + F, coast='An American coastguard radio operator in his forties, male, brisk friendly clear voice, relaxed and professional.' + F)
N = {}
def node(name, set_, text, ask=None, go=None, end=None, fx=None): N[name] = dict(set=set_, text=text.strip('\n'), ask=ask, go=go, end=end, fx=fx or {})
# ------------------------------------------------------------------ 11.40 pm: the lobby
node('open', 'lobby', """
- | est | 4.5
dee | med | tired | phone | marcus | Phone's dead. The road's under four feet of sea. Nobody's going anywhere tonight. | Tired and flat, end of a long shift, putting a phone down, dry humour.
marcus | med | upset | shrug | dee | I'm not even a guest! I'm the DJ! For a wedding that got cancelled! | Loud and offended, whining, comic self-pity, rising.
rosalind | med | smug | cards | marcus | Sit down, sweetheart. You're losing at cards to a woman of seventy-one. | Purring, amused, not looking up, enjoying herself.
toby | cu | worried | wring | dee | Has anyone seen Chef? He went to try the new spa. That was Tuesday. | Nervous, small voice, trying to sound casual and failing.
dee | cu | uneasy | none | toby | The spa opened Tuesday. And since Tuesday... nobody's checked out. | Slowly realising something as she says it, going cold on the last words.
- | bang | 2.75
halloran | glass | terror | bang | dee | =h1
marcus | two:dee | scared | point:door | dee | =m1
dee | cu | sad | heart | door | =d1
""", ask=('He’s begging to come in.', [('Let him in.', 'in'), ('Make him show you his arm first.', 'sleeve'), ('Lights off. Nobody’s home.', 'dark')]))
node('in', 'lobby', """
dee | cu | firm | point:door | marcus | Get him inside. Now! And lock it behind him! | Sudden decision, sharp and urgent, taking charge, shouting.
halloran | med | relief | heart | dee | Bless you. Oh, bless you, Dee. It isn't my blood. It's the valet's. | Shaking with relief, out of breath, almost laughing, then hollow.
halloran | cu | haunted | none | marcus | They're all still working. Let them do their jobs, and they stay... nice. | Hushed, haunted, warning them, a chill on the last word.
marcus | cu | scared | none | halloran | And if you don't? | Whispered, dreading the answer.
halloran | cu | haunted | none | marcus | He wanted to park my car. I said I'd park it myself. | Quiet and flat with shock, staring at nothing.
""", go='hall', fx=dict(hal=1, rule=1))
node('sleeve', 'lobby', """
dee | cu | firm | palm | door | Show me your arm, Mister Halloran. Please. Just show me your arm. | Firm but hurting, raising her voice to be heard through a door.
halloran | glass | terror | arm | dee | It's not my blood! Look! Look at it, it's clean! | Desperate, crying, shouting through glass, pleading to be believed.
- | taken | 3.2
marcus | cu | shock | none | door | It was clean. His arm was clean. | Stunned whisper, horrified, slow.
toby | cu | shock | point:door | door | That was Gary. That was Gary from parking. | Breathless, high, cannot believe what he just saw.
dee | cu | uneasy | none | toby | Gary's shift ended yesterday. So why is he still parking? | Quiet, thinking hard, frightened by her own question.
""", go='hall', fx=dict(sleeve=1))
node('dark', 'lobbydark', """
- | lightsout | 1.6
halloran | glass | hope | bang | dee | =h2
- | taken | 3.2
marcus | cu | scared | clutch | door | =m2
rosalind | cu | smug | none | dee | Well. That's one Christmas card you won't be getting. | Very dry, dark humour covering that she is shaken.
dee | cu | guilt | none | down | Turn the lights back on. | Low, ashamed, barely holding together.
""", go='hall', fx=dict(cruel=1))
# ------------------------------------------------------------------ midnight: Dennis
node('hall', 'corridor', """
~ dee | med | firm | point:right | marcus | There's a van out front. The keys are up in Mister Vane's suite. Fourth floor. | Practical, brisk and low, making the plan up as she goes, a beat before the last two words because she knows how bad they sound.
~ marcus | cu | scared | clutch | dee | So the plan to get out... is to go further in? | Incredulous, slow at first, then his voice climbs and cracks on the last three words, scared and very funny.
- | squeak | 3.4
dennis | med | polite | bow | dee | =n1
marcus | med | scared | shrug | dennis | =m3
dennis | cu | hungry | reach | dennis2 | =n2
dee | cu | gentle | palm | dennis | =d2
dennis | cu | sad | wring | dee | =n3
""", ask=('Dennis just wants to be useful.', [('Give him a suitcase.', 'case'), ('Run. He can’t be that fast.', 'run'), ('Offer him his job back.', 'job')]))
node('case', 'corridor', """
- | givecase | 1.8
dennis | med | touched | hugcase | marcus | =s1
marcus | cu | baffled | palm | dee | =s2
dennis | cu | polite | hugcase | marcus | I shall follow along with it, sir. At a respectful distance. | Proud and content, gentle English manners, a faint wheeze.
rosalind | cu | smug | none | dee | I had a husband like that. | Dry, wistful, amused.
""", go='lift', fx=dict(dennis=1))
node('run', 'corridor', """
marcus | chase | panic | none | front | =r1
dennis | chasecu | eager | wavearm | front | =r2
marcus | cu | panic | none | arm | That's not my arm! | Shrieking in disgusted panic, voice cracking.
dee | cu | uneasy | none | marcus | Then whose arm is it? | Dead quiet, a horrible thought arriving.
dennis | med | sad | holdarm | down | Nobody ever wants their arm. | Heartbroken, lonely, small and wheezy.
""", go='lift', fx=dict(dennis=0, arm=1))
node('job', 'corridor', """
dee | med | deadpan | palm | dennis | =j1
dennis | med | touched | salute | dee | =j2
marcus | cu | worried | none | dennis | What do you mean, important? | Slow, suspicious, very worried, half whispered.
dennis | cu | proud | badge | dee | I've kept my badge polished, miss. Just in case. | Shy, proud, deeply moved, elderly English manners.
""", go='lift', fx=dict(dennis=2))
# ------------------------------------------------------------------ the lift
node('lift', 'lift', """
- | liftopen | 3.6
toby | cu | scared | none | lift | They're all facing the wall. | Hushed, high, frozen.
rosalind | cu | uneasy | none | lift | All but one. | Low, slow, for once not joking.
guest | liftman | eerie | none | dee | Going up? There's room for four. | Polite, hollow, a slow smile in it.
~ ?rule dee | cu | firm | none | marcus | Halloran said, let them do their jobs. So we're passengers. Passengers face the wall. | Quick intense whisper, thinking on her feet, a plan forming as she speaks.
""", ask=('There’s room for four.', [('Get in, and face the wall.', 'ride'), ('Take the stairs.', 'stairs'), ('Press every button and send them off.', 'buttons')]))
node('ride', 'cabin', """
- | cabin | 3.0
guest | cabincu | eerie | none | dee | Something in here smells... alive. | Sniffing slowly, dreamy, dangerous, very quiet.
rosalind | cabincu | grand | none | guest | It's called perfume, darling. Eyes on the wall. | Icy grand lady putting someone in his place.
guest | cabincu | eerie | none | wall | I do beg your pardon, madam. | Meek, corrected, polite and hollow.
marcus | cabincu | scared | none | dee | I'm never taking a lift again. | Tiny whisper without moving his lips, close to tears.
""", go='room', fx=dict(ride=1, rule=1))
node('stairs', 'lobby', """
pruitt | stairs | eerie | mop | toby | Mind the wet floor, dears. | Sing-song, sweet, motherly, too calm.
- | slip | 1.8
marcus | cu | worried | none | toby | Hey, kid. What's under the bandage? | Concerned, suspicious, slowing down.
toby | cu | guilt | hidearm | marcus | It's a burn! It's a kitchen burn. It's nothing. Can we keep going? | Much too fast, lying badly, panicking.
""", go='room', fx=dict(tobyk=1))
node('buttons', 'lift', """
dee | press | polite | press | guest | So sorry. Wrong floor! | Bright fake customer-service voice, terrified underneath.
guest | liftman | offended | none | dee | How... rude. | Slow, wounded, quietly furious.
- | liftclose | 1.6
toby | cu | worried | none | dee | You just sent them to every floor in the building. | Working it out as he says it, sinking dread.
dee | cu | deadpan | none | down | Yes. I heard it as I did it. | Flat, regretful, dry.
""", go='room', fx=dict(loose=1))
# ------------------------------------------------------------------ room 412
node('room', 'bedroom', """
- | sheet | 3.4
dee | med | uneasy | none | bed | This isn't Vane's suite. This is four twelve. The health inspector. | Hushed, uneasy, recognising the room.
toby | cu | shock | none | bed | He's dead. Like, normal dead. Not... working. | Whispering, sick, oddly relieved.
marcus | cu | queasy | clutch | dee | The kid and I are gonna check the bathroom. For... towels. | Queasy, looking for any excuse to leave.
rosalind | med | sly | beckon | dee | Dee, honey. Come and look at what he's got under the bed. | Low, delighted, conspiratorial.
- | cash | 2.8
rosalind | cu | sly | none | cash | Forty thousand dollars. I know what forty thousand looks like. | Reverent, greedy, a purr.
dee | cu | uneasy | read | cash | There's a card. "For your discretion. A. Vane." And there's a report... | Reading aloud, puzzled, then uneasy.
- | steps | 2.4
""", ask=('Footsteps outside. Time to grab one thing.', [('Take the money. Tell everyone.', 'money'), ('Leave the money. Take his report.', 'report'), ('Take the money. Tell nobody.', 'secret')]))
node('money', 'bedroom', """
rosalind | cu | delighted | none | dee | Good girl. Dead men don't tip. | Delighted, wicked, quick.
marcus | med | joy | up | cash | Is that... are we rich? Dee, are we rich right now? | Forgetting to be scared, thrilled, breathless.
dee | cu | firm | none | marcus | We're four people in a room with a dead man. Put it in the bag. | Dry, firm, hurried.
""", go='knock', fx=dict(cash=1))
node('report', 'bedroom', """
dee | cu | focused | read | page | "Spa water contaminated. Do not drink it. Do not cook with it. Close at once." | Reading aloud quickly under her breath, horrified.
dee | cu | realise | read | rosalind | "Passed on by drinking only. Not by touch. Not by bite." | Reading, slowing down, understanding something important.
rosalind | cu | dry | none | dee | So Vane paid him to be quiet. And he's certainly quiet. | Dry, grim, impressed.
""", go='knock', fx=dict(report=1))
node('secret', 'bedroom', """
rosalind | cu | sly | hush | dee | Our little secret. | A delighted whisper.
marcus | med | hopeful | none | dee | You two find anything? | Innocent, trusting, friendly.
dee | cu | guilt | none | marcus | Nothing. Towels. | Too quick, guilty, looking away.
""", go='knock', fx=dict(cash=2))
# ------------------------------------------------------------------ housekeeping
node('knock', 'bedroom', """
- | knock | 2.6
pruitt | doorway | eerie | none | dee | Housekeeping! | Sing-song call from behind a door, cheerful, wrong.
marcus | cu | panic | hush | dee | Nobody breathe. | Barely audible terrified whisper.
pruitt | doorway | eerie | none | dee | I've my own key, dears. In I come. | Sweet, patient, unstoppable, lilting Irish.
""", ask=('She has her own key.', [('“Could you come back later?”', 'later'), ('Hide under the bed.', 'under'), ('Let her clean.', 'clean')]))
node('later', 'bedroom', """
dee | cu | polite | palm | door | Could you come back later, please? | Bright, professional, holding down terror.
pruitt | doorway | polite | none | dee | Of course, dear. Later. | Pleasant, a long pause before the last word, which is a promise.
toby | cu | joy | none | dee | That worked. That actually worked! | Amazed whisper, giddy with relief.
dee | cu | uneasy | none | door | Later isn't never. | Low, not relieved at all.
""", go='bite', fx=dict(later=1))
node('under', 'underbed', """
- | shoes | 3.0
pruitt | under | eerie | none | toby | Oh, there's always something under the bed. | Delighted, sing-song, close and soft.
toby | undercu | panic | none | pruitt | Ow! Ow, ow, ow! She's scrubbing me! | Yelping in pain and panic, indignant.
pruitt | under | eerie | none | toby | You've a stain, my love. There. All gone. | Tender, scrubbing briskly, satisfied.
dee | undercu | shock | none | toby | Toby. That's not a burn. That's a bite. | Slow, quiet, dread.
""", go='bite', fx=dict(tobyk=1, hid=1))
node('clean', 'bedroom', """
dee | cu | polite | palm | door | Yes, please. Do come in. | Bright professional welcome, terrified underneath.
pruitt | med | touched | clasp | dee | Oh, what lovely manners. | Genuinely touched, warm, sing-song Irish.
- | tucked | 2.6
marcus | bed | baffled | none | front | She tucked me in. I can't feel my legs. | Small helpless voice, stuck, bewildered.
rosalind | cu | dry | mint | marcus | She left mints. Do not eat the mints. | Dry, deadly serious.
dee | cu | hopeful | keys | rosalind | She left her keys. | Quiet triumph, hardly believing it.
""", go='bite', fx=dict(master=1))
# ------------------------------------------------------------------ Toby
UP4 = [('arm==1', 'arm'), ('', 'kid')]
node('bite', 'corridor4', """
?!tobyk toby | med | guilt | hidearm | dee | I have to tell you something. It's not a burn. | Bursting out with it, ashamed, close to tears.
?tobyk toby | med | guilt | hidearm | dee | Okay. It's a bite. I should have said. I'm sorry. | Ashamed, giving in, close to tears.
toby | cu | guilt | wring | dee | It was Chef. On Tuesday. I told him the soup needed salt. | Miserable, embarrassed, absurdly sincere.
marcus | cu | panic | point:toby | toby | He's been bitten! He's gonna turn into one of them! | Panicking, loud whisper, backing away.
toby | cu | scared | palm | marcus | I feel fine! I feel... mostly fine. | Pleading, then doubting himself.
dee | cu | thinking | none | toby | That was Tuesday. It's Friday. Dennis turned in a day. | Reasoning slowly out loud, unsure.
?report dee | cu | realise | read | marcus | The report says it's in the water. "Not by bite." It says not by bite. | Urgent, hopeful, convincing them.
""", ask=('What do you do about Toby?', [('Keep him close. No blame.', 'close'), ('Tie him to the luggage trolley.', 'tie'), ('Lock him in 412. Come back later.', 'leave')]))
node('close', 'corridor4', """
dee | cu | gentle | palm | toby | You're with us. Stay where I can see you. | Warm, firm, kind, no fuss.
toby | cu | relief | heart | dee | Thank you. I'll wash everything. Forever. | Nearly crying with relief, sincere, silly.
rosalind | cu | smug | none | toby | We've all been bitten by a chef, dear. | Breezy, worldly, amused.
""", go=UP4, fx=dict(toby=1))
node('tie', 'corridor4', """
- | tied | 2.6
toby | tied | sad | none | marcus | Is this really necessary? | Small, hurt, resigned.
marcus | cu | guilt | none | toby | It's a very nice trolley, kid. | Awkward, guilty, trying to be comforting.
?dennis dennis | cu | polite | none | toby | Mind your fingers, young sir. | Kind, attentive, a proud old bellhop.
?!dennis rosalind | cu | dry | none | toby | Look at that. First class. | Dry, trying to cheer him up.
""", go=UP4, fx=dict(toby=1, tied=1))
node('leave', 'corridor4', """
toby | cu | sad | none | dee | You're coming back, though. Right? Dee? | Trying to be brave, voice breaking at the end.
- | shutdoor | 2.4
rosalind | cu | grim | none | dee | You didn't answer him. | Quiet, disappointed, no joke in it.
dee | cu | guilt | none | down | I know. | Barely a breath, ashamed.
""", go=UP4, fx=dict(toby=0))
# ------------------------------------------------------------------ the arm comes back (only if you ran from Dennis)
node('arm', 'corridor4', """
- | armback | 3.2
dennis | med | polite | holdarm | marcus | There you are, sir. You left without your arm. | Relieved and kindly, a little out of breath from the stairs, elderly English manners, not a trace of menace.
marcus | cu | baffled | none | dee | He followed us up four floors. With the arm. | Flat disbelief, a whisper through his teeth, almost impressed.
dee | cu | gentle | none | dennis | Dennis, honey. Whose arm is that? | Very gentle, the way you ask a child, dreading the answer.
dennis | cu | polite | holdarm | dee | Walter's, miss. He was giving me a hand with the luggage. | Perfectly innocent, helpful, not noticing the joke at all, a soft wheeze.
""", ask=('He’s holding it out to you.', [('Take it. Say thank you.', 'take'), ('“I think Walter wants it back.”', 'walter')]))
node('take', 'corridor4', """
marcus | med | touched | holdarm | dennis | Thank you, Dennis. It's... just what I wanted. | Forced politeness, like opening a terrible present in front of the person who bought it.
dennis | cu | touched | clasp | marcus | Oh, sir. I'd better come along. In case you drop it. | Overjoyed and trying to be dignified about it, voice trembling.
marcus | cu | panic | holdarm | arm | It's holding my hand. Dee. It's holding my hand. | Rigid with horror, barely moving his lips, each sentence higher than the last.
""", go='kid', fx=dict(dennis=1, arm=2))
node('walter', 'corridor4', """
dee | cu | gentle | palm | dennis | I think Walter might want it back. | Kind and careful, steering him away.
dennis | cu | thinking | holdarm | dee | That's very thoughtful, miss. He's in the boiler room. Mostly. | Touched, considering it sincerely, then one small honest afterthought.
marcus | cu | shock | none | dee | Mostly? | One tiny horrified word.
rosalind | cu | dry | none | marcus | Never ask a bellhop a follow-up question. | Bone dry, worldly advice.
""", go='kid', fx=dict(arm=0))
# ------------------------------------------------------------------ room 408: the little girl
node('kid', 'nursery', """
- | nursery | 4.4
kid | bedside | gentle | none | dee | Shh. You'll make him lose his place. | A hushed little voice, bossy and calm, completely at home.
dad | cu | eerie | book | page | And the rabbit went home. And the rabbit went home. | A soft bedtime voice, tender and empty, saying the same sentence twice in exactly the same way.
kid | bedside | thinking | none | dad | It's been that page since Tuesday. | Matter-of-fact, a tiny shrug in it.
marcus | cu | worried | none | dee | Dee. They're infected. We can't leave a kid in there. | Urgent whisper, shaken, all the jokes gone.
kid | bedside | uneasy | none | dee | They never used to read to me. They're nicer now. | Quiet and honest, a little defensive, breaking your heart without trying.
mom | med | polite | clasp | dee | Bedtime, Birdie. Say goodnight to the staff. | Bright hostess voice, beaming, one shade too sweet.
""", ask=('“They’re nicer now.”', [('Take her. Run.', 'snatch'), ('“The Kids’ Club is open!”', 'club'), ('Leave her. She’s looked after.', 'leavekid')]))
node('snatch', 'nursery', """
- | grabkid | 2.6
kid | runkid | scared | none | front | I haven't got my shoes! | Shouting over someone's shoulder, bounced about, upset about the wrong thing.
mom | cu | fury | none | dee | That is our daughter. | All the sweetness gone, low, slow and completely still.
dad | cu | menace | book | front | And the rabbit... ran. | The bedtime voice again, one new word in it, and that word is terrifying.
""", go='down', fx=dict(kid=2))
node('club', 'nursery', """
dee | med | polite | palm | mom | Good evening! The Kids' Club is open. It's drop-off only. | Dazzling holiday-rep cheerfulness, lying with her whole chest, terrified underneath.
mom | cu | delighted | clasp | dee | Oh, how marvelous. Is there face painting? | Delighted, breathy, the ordinary question makes it worse.
dee | cu | polite | none | mom | There's everything. Pick-up is at noon. | Smooth, smiling, not blinking.
dad | cu | gentle | book | dee | Noon. We're never late. | Slow, grave, a promise he will certainly keep.
kid | cu | hopeful | none | marcus | Is there really a Kids' Club? | A small suspicious whisper, wanting it to be true.
marcus | cu | tender | none | kid | Kid, you're looking at it. | Warm, a crooked smile, trying to be brave for her.
""", go='down', fx=dict(kid=1))
node('leavekid', 'nursery', """
kid | bedside | gentle | none | dee | Okay. Night night. | Trusting and sleepy, not disappointed, which is worse.
- | nightlight | 2.8
marcus | cu | guilt | none | dee | That was the right thing. Right? | Low, wanting very badly to be told yes.
rosalind | cu | grim | none | marcus | Ask me in ten years. | Quiet, no joke in it, not looking at him.
""", go='down', fx=dict(kid=0))
# ------------------------------------------------------------------ three ways down
node('down', 'corridor4', """
marcus | med | worried | shrug | dee | So how do we get down? And don't say the lift. | Fed up and frightened, whispering loudly, comic.
dee | cu | thinking | none | marcus | There's music. That's the ballroom stairs. Or there's the laundry chute. | Listening, working it out, not liking either.
rosalind | cu | sly | none | dee | I haven't been down a chute since nineteen seventy-four. | Fond, wicked nostalgia, a purr.
?kid kid | cu | thinking | none | dee | Daddy says the chute is only for towels. | Serious little rule-follower, helpful.
?master dee | cu | hopeful | keys | rosalind | Or we use Mrs. Pruitt's keys. They open everything. Even Vane's suite. | An idea lighting her up, quick and quiet.
""", ask=('Which way down?', [('Follow the music.', 'wed'), ('Take the laundry chute.', 'laundry'), ('Try her keys on Vane’s suite.', 'pent', 'master')]))
# ------------------------------------------------------------------ the laundry
node('laundry', 'laundry', """
- | chute | 3.6
marcus | cu | upset | none | dee | I got stuck. Twice. We don't talk about it. | Winded, humiliated, laying down the law.
rosalind | cu | delighted | none | marcus | Oh, we'll be talking about it for years. | Flushed and gleeful, thirty years younger, laughing.
?tied toby | cu | sad | none | dee | You sent the trolley down first. I was still on it. | Small wounded voice, dignified, traumatized.
- | presser | 3.4
presser | med | eerie | none | dee | You're out of uniform. | Flat, mild, reproachful, not looking up at first.
dee | cu | scared | none | presser | We're... new. | A thin nervous smile, making it up.
presser | cu | menace | none | marcus | If it isn't staff, it's laundry. | Quietly reciting a rule, meek and utterly chilling.
""", ask=('“If it isn’t staff, it’s laundry.”', [('Put on the spare name badges.', 'badges'), ('Say it’s your day off.', 'dayoff'), ('Hide in the clean towels.', 'towels')]))
node('badges', 'laundry', """
marcus | med | baffled | tag | front | Why am I Pamela? | Plaintive, honestly hurt, looking down at his own chest.
rosalind | cu | smug | tag | marcus | I'm Gary. I've been married to a Gary. | Breezy, amused, admiring the badge.
presser | med | polite | none | dee | Welcome to the team. Shift ends when the last guest checks out. | Dry and official, a small bow in the voice.
dee | cu | uneasy | none | rosalind | Nobody's checked out since Tuesday. | Hushed, the smile sliding off her face.
""", go='dinner', fx=dict(badge=1))
node('dayoff', 'laundry', """
dee | med | polite | palm | presser | Actually, it's our day off. | Bright, breezy, bluffing hard.
presser | cu | baffled | none | dee | Day... off? | Lost, tasting two words he has never heard side by side.
dee | cu | gentle | none | presser | You get one too, you know. Every week. | The bluff falls away, suddenly really kind.
presser | cu | sad | none | down | Nineteen years. Nobody said. | Very quiet, a whole life in it, not angry.
- | irondown | 2.4
presser | cu | hopeful | none | dee | I should like to see the sea. | Shy, wondering, almost a child.
marcus | cu | tender | none | presser | Buddy, you won't have to go far. | Soft and rueful, liking him in spite of everything.
""", go='dinner', fx=dict(off=1))
node('towels', 'laundry', """
presser | med | polite | none | front | Clean towels. For the spa. | Dutiful, to himself, setting off.
- | basket | 3.0
marcus | incart | scared | none | front | We're being delivered. | Muffled whisper from under towels, appalled.
rosalind | incart | smug | none | marcus | Best service I've had all week. | Muffled, luxuriously comfortable.
""", go='spa', fx=dict(basket=1))
# ------------------------------------------------------------------ Vane's suite
node('pent', 'penthouse', """
- | pent | 3.8
rosalind | med | grand | none | front | So this is where the money sleeps. | Slow, appraising, contempt and envy in equal parts.
dee | cu | upset | none | marcus | The hook's empty. He's got the keys with him. Down at the spa. | Bitter, a held breath let go, thinking what to do next.
marcus | med | joy | point:phone | dee | Dee! There's a phone! It's got a little light on! | Bursting with hope, trying to shout in a whisper.
coast | phonecu | gentle | none | dee | Coastguard here. We can have a boat to you by dawn. Is anybody there sick? | Easy, friendly and professional, an ordinary checklist question at the end.
rosalind | cu | grim | none | dee | Say yes, and they'll burn it. Say no, and they'll catch it. | Very low and fast, laying out the hand like a card player.
""", ask=('“Is anybody there sick?”', [('“Yes. Two hundred people.”', 'truth'), ('“No. Everybody’s fine.”', 'lie'), ('Hang up.', 'hangup')]))
node('truth', 'penthouse', """
dee | phonecu | firm | none | front | Yes. Two hundred people. Maybe more. | Steady with an effort, choosing to say it.
coast | phonecu | firm | none | front | Understood. Stay in the building. Nobody leaves. | The friendliness switched off, flat, reading from a different card now.
dee | phonecu | uneasy | none | front | And if somebody does? | Careful, already afraid of the answer.
coast | phonecu | firm | none | front | Ma'am. Nobody leaves. | Slow and heavy, almost sorry, final.
marcus | cu | hopeful | none | dee | That's good, right? That sounded good. | Desperately cheerful, looking from face to face.
""", go='spa', fx=dict(call=1))
node('lie', 'penthouse', """
dee | phonecu | polite | none | front | No! No, everybody's... fine. | Much too bright, a wobble before the last word.
coast | phonecu | gentle | none | front | Great! My wife loves that place. How's the food? | Relaxed, chatty, really pleased.
dee | phonecu | deadpan | none | front | Nobody ever leaves. | Dead level, staring at nothing.
rosalind | cu | grim | none | dee | That was a very good lie, honey. I'd know. | Quiet professional respect with worry under it.
""", go='spa', fx=dict(call=2))
node('hangup', 'penthouse', """
- | hangup | 1.8
marcus | cu | shock | none | dee | You hung up? On the coastguard? | Strangled whisper, outraged, hands in his hair.
dee | cu | guilt | none | down | There wasn't a right answer. | Shaken, defensive, not convinced herself.
rosalind | cu | tender | none | dee | There never is, dear. That's why they ask. | Dry but gentle, the nearest she gets to comfort.
""", go='spa')
# ------------------------------------------------------------------ the wedding
node('wed', 'ballroom', """
?loose guest | hallman | offended | none | dee | Excuse me. We pressed for the lobby. | Hollow, very polite, quietly furious.
?loose dee | cu | scared | none | marcus | Through there. The ballroom. Go, go! | Urgent whisper, pushing them along.
- | ballroom | 3.8
bride | med | bridal | bouquet | marcus | You're late. We've been waiting since Wednesday. | Sugary, smiling, terrifyingly patient.
marcus | cu | shock | point:bride | dee | That's my wedding! They told me it was cancelled! | Outraged whisper, amazed.
rosalind | cu | thinking | none | groom | Look at the groom. He's sweating. The others don't sweat. | Sharp, quiet, a card player reading a face.
groom | cu | terror | none | dee | Help me. I only had the champagne. | Whispering through a fixed smile, begging.
bride | cu | bridal | none | marcus | Play... our... song. | Sweet, slow, each word a threat.
""", ask=('The bride is waiting.', [('Play their song and walk away.', 'song'), ('Object to the wedding.', 'object'), ('Send them to the honeymoon suite.', 'suite')]))
node('song', 'ballroom', """
marcus | med | showman | mic | bride | Ladies and gentlemen... give it up for the happy couple! | Big booming wedding DJ voice, terrified underneath, wobbling.
- | dance | 4.2
groom | cu | terror | none | dee | Please don't leave me here. | Whispered, pleading, spinning away.
marcus | cu | guilt | none | dee | Best crowd I ever had. I hate that. | Low, guilty, miserable.
""", go='dinner', fx=dict(song=1))
node('object', 'ballroom', """
dee | med | firm | handup | bride | I object! | Loud, sudden, brave, instantly regretting it.
bride | cu | fury | none | dee | On what grounds? | The sweetness gone, icy and slow, deadly.
marcus | med | panic | handup | bride | He's already married! To me! | Blurting it out, panicking, committing to the lie.
groom | cu | hope | none | bride | It's true. I'm so sorry. He's a DJ. | Fake sorrow, seizing the chance, desperately sincere.
- | bouquetdrop | 2.4
groom | cu | relief | none | marcus | You're the best thing that ever happened to me. | Gasping with relief, running, laughing, crying.
""", go='dinner', fx=dict(groom=1))
node('suite', 'ballroom', """
dee | med | polite | palm | bride | Congratulations! Your honeymoon suite is ready. Fourth floor. | Dazzling receptionist voice, lying smoothly.
bride | cu | delighted | bouquet | groom | Robert! Is there a sea view? | Thrilled, girlish, chilling.
dee | cu | deadpan | none | bride | There's nothing but sea. | Dry, honest.
groom | cu | terror | none | dee | No. No, no, no, no... | Dragged away, rising quiet panic.
rosalind | cu | grim | none | dee | That was very good service. And that poor boy. | Quiet, impressed and disgusted at once.
""", go='dinner', fx=dict(suite=1))
# ------------------------------------------------------------------ dinner
node('dinner', 'dining', """
- | dining | 3.6
chef | med | proud | welcome | dee | Sit! Sit! You are late, and my soup does not wait. | Booming, warm, delighted host, Italian accent.
marcus | cu | hungry | none | soup | I haven't eaten since noon. Yesterday. | Weak with longing, staring at food.
dee | cu | thinking | none | chef | It smells amazing, Chef. What's in it? | Careful, friendly, testing him.
chef | cu | proud | none | dee | Carrots. Onions. And water from our beautiful new spa. | Tender and proud, listing ingredients like poetry.
chef | cu | menace | none | marcus | Nobody leaves my table hungry. Nobody... leaves my table. | Warm at first, then a low rumbling threat.
@dinner_tied ?tied chef | cu | delighted | none | dee | And you brought me meat! On a trolley! | Thrilled, generous, rubbing his hands, completely sincere.
@dinner_tied2 ?tied toby | cu | panic | none | chef | Hi, Chef. It's just me. | A tiny squeak, waving, desperately casual.
@dinner_kid ?kid kid | cu | polite | none | chef | No, thank you. I've brushed my teeth. | Very good manners, firm, an unarguable child's reason.
""", ask=('Dinner is served.', [('Eat it. He worked hard.', 'eat'), ('Ask for it to go.', 'togo'), ('Let Marcus try it first.', 'taste'), ('Make Toby say sorry about the salt.', 'salt', 'toby'), ('Serve it. You work here now.', 'serve', 'badge')]))
node('salt', 'dining', """
toby | med | guilt | wring | chef | Chef? About Tuesday. I said it needed salt. | Terrified, dutiful, like a boy sent to the headmaster.
chef | cu | menace | none | toby | I remember. I bit you. | Very deep and slow, no apology in it at all.
toby | cu | scared | none | chef | You did. Quite hard. | A small polite gulp, agreeing with him.
chef | cu | sad | none | soup | Thirty years. Everybody says "delicious." Nobody says "salt." | The bass voice cracking, an artist's loneliness, heartbroken.
- | pinch | 2.6
chef | med | joy | up | toby | SALT! The boy was right! | Roaring with joy, a revelation, close to tears.
rosalind | cu | dry | none | dee | I've seen marriages end over less. | Dry aside, faintly moved.
""", go='spa', fx=dict(salt=1))
node('serve', 'dining', """
chef | med | menace | none | marcus | Pamela! Table nine! | A barked kitchen order, like a cannon.
marcus | med | panic | tray | chef | Yes, Chef! Right away, Chef! | Instant terrified obedience, voice cracking.
dee | cu | polite | none | front | Keep walking. Smile. Keep walking. | Through a fixed smile, lips barely moving, urgent.
rosalind | cu | delighted | cash | dee | Somebody tipped me. | Astonished and thrilled, a guilty giggle.
""", go='spa', fx=dict(served=1))
node('eat', 'dining', """
- | spoons | 2.8
dee | cu | bliss | none | soup | Oh, that's... that's actually wonderful. | Surprised, melting with pleasure.
marcus | cu | bliss | none | soup | Why is it so good? Why is it so good? | Blissful, mouth full, almost crying.
chef | cu | tender | heart | dee | Now you are family. | Low, loving, final.
dee | cu | eerie | none | hands | My hands are cold. | Distant, dreamy, puzzled, very quiet.
""", go='spa', fx=dict(soup=1))
node('togo', 'dining', """
dee | med | polite | palm | chef | It's too good to rush, Chef. Could we have it to go? | Warm flattery, holding her nerve.
chef | cu | menace | none | dee | To... go? | Dangerous, slow, rumbling, about to explode.
chef | med | joy | up | dee | TO GO! At last! A compliment! | Exploding with joy, roaring, overwhelmed.
marcus | med | baffled | bucket | dee | Why am I carrying a bucket of it? | Confused, straining under a weight, plaintive.
dee | cu | firm | none | marcus | Because he's watching. Do not spill it. Do not drink it. | Smiling through her teeth, urgent whisper.
""", go='spa', fx=dict(bucket=1))
node('taste', 'dining', """
marcus | cu | worried | none | rosalind | Why me? | Plaintive, already half willing.
rosalind | cu | dry | none | marcus | You're the biggest, dear. It'll take the longest. | Breezy, practical, awful.
- | spoon1 | 2.4
marcus | cu | bliss | none | soup | Oh, that's good. I could play here. I could play here every night. | Dreamy, slowing down, going hollow.
dee | cu | shock | none | marcus | Marcus? Marcus, look at me. | Frightened, gentle, urgent.
marcusx | cu | eerie | mic | front | This one goes out... to all the lovely people... in the spa. | Hollow, dreamy radio voice, empty and gentle.
""", go='spa', fx=dict(soup=2))
# ------------------------------------------------------------------ the spa
node('spa', 'spa', """
- | spa | 4.0
vane | med | bored | glass | dee | Dee. You've left the front desk unattended. | Mild, bored disappointment, a boss at a pool.
dee | cu | angry | none | vane | Your guests are eating people, Mister Vane. | Controlled fury, disbelief.
vane | cu | smug | none | dee | And not one complaint. Do you know how rare that is? | Smooth, genuinely pleased, chilling.
vane | cu | smug | keys | dee | The van is out front. I have the keys. And one spare seat. | Offering temptation, silky, unhurried.
rosalind | cu | grim | none | vane | That van seats six. | Flat, cold, unimpressed.
vane | cu | bored | none | rosalind | I have luggage. | Bored, final, no shame at all.
@spa_kid ?kid kid | cu | uneasy | none | vane | Is that the man who owns the water? | Clear little voice in a big room, pointing out the obvious.
""", ask=('Vane has the only keys.', [('Take the spare seat.', 'deal'), ('Grab the keys.', 'grab'), ('Pay him his forty thousand.', 'pay', 'cash'), ('Let Dennis take his bags.', 'bags', 'dennis'), ('Offer him some soup.', 'soupv', 'bucket'), ('Tell the staff he’s leaving without paying.', 'bill', 'rule')]))
node('grab', 'spa', """
rosalind | cu | firm | none | vane | Now, honey! | Barked signal, sharp.
- | splash | 2.6
vane | pool | shock | none | dee | Not the water! Not in the... not the water! | Spluttering, shrieking, all smoothness gone.
dee | cu | guilt | none | pool | The keys went in with him. | Flat, sick, realising.
""", go='last', fx=dict(vane=0))
node('pay', 'spa', """
vane | cu | smug | cash | dee | My own money. How touching. | Amused, pleased, contemptuous.
?secret&&soup!=2 marcus2 | cu | shock | none | dee | You had forty thousand dollars? The whole time? | Hurt and amazed, betrayed, voice cracking.
- | keysthrow | 1.8
dee | cu | firm | keys | rosalind | Keep it. You'll need something to count. | Cool contempt, done with him.
vane | med | smug | count | cash | One. Two. Three. Do close the door on your way out. | Counting banknotes lovingly, not looking up.
""", go='last', fx=dict(keys=1, paid=1))
node('bags', 'spa', """
dennis | med | polite | bow | vane | Mister Vane, sir. May I take your bags? | Gentle, courteous, a wheeze, something underneath.
vane | cu | angry | none | dennis | I fired you on Monday, Dennis. | Irritated, dismissive, cold.
dennis | cu | hungry | none | vane | I know, sir. And I worked Tuesday anyway. | Soft, sad, then very quiet and dangerous.
- | splash | 2.6
dennis | med | proud | keys | dee | His keys, miss. And his shoes. | Helpful, pleased, slightly out of breath.
""", go='last', fx=dict(keys=1, vane=0))
node('soupv', 'spa', """
vane | med | hungry | none | dee | Is that Bruno's? I haven't eaten since Tuesday. | Longing breaking through the polish, greedy.
- | vaneeats | 2.6
dee | cu | deadpan | none | vane | Carrots. Onions. And water. | Calm, precise, merciless.
vane | cu | shock | none | soup | What water? | Freezing mid-swallow, tiny and terrified.
vanex | cu | eerie | keys | dee | Welcome... to the Belvedere Grand. | Hollow, smiling, the perfect host, empty.
""", go='last', fx=dict(keys=1, vane=0))
node('bill', 'spa', """
dee | med | firm | handup | front | Attention, all staff! Mister Vane is leaving without paying! | Ringing announcement, bold, enjoying it.
vane | cu | shock | none | dee | They work for me! | Outraged, then suddenly unsure.
pruitt | cu | eerie | none | vane | Leaving, sir? But you've not settled up. | Sweet, sing-song, closing in.
chef | cu | menace | none | vane | Nobody leaves... without paying. | Very deep, slow, closing in.
- | splash | 2.6
rosalind | cu | delighted | keys | dee | He dropped these. | Light, wicked, pleased.
""", go='last', fx=dict(keys=1, vane=0))
node('deal', 'van', """
vane | van | smug | drive | dee | Sensible girl. You'll go far in hospitality. | Smooth, patronising, driving.
dee | vancu | guilt | none | window | They were waving. They thought I was going for help. | Numb, ashamed, staring out of a window.
@deal_pass vane | van | bored | drive | dee | Pass me that bottle, would you? I'm parched. | Idle, entitled, not even looking at her.
""", ask=('It’s spa water. He hasn’t noticed.', [('Pass him the bottle.', 'sip'), ('Tell him.', 'warn')]))
node('sip', 'van', """
vane | van | bored | drink | dee | Hm. That isn't my usual. What is it? | Swallowing, idle, then a flicker of worry.
@deal4 dee | vancu | deadpan | read | vane | It says Belvedere Spa. | Reading a label, flat, cold.
@deal5 vanex | van | eerie | drive | dee | Where to... madam? | Hollow, polite, empty, slow smile.
""", end='deal')
node('warn', 'van', """
dee | vancu | grim | none | vane | Don't. It's from the spa. | Hating herself for saying it, abrupt.
vane | van | smug | drive | dee | You could have let me drink it. | A pause, then real curiosity, amused.
dee | vancu | deadpan | none | road | I thought about it. | Flat, honest, not looking at him.
vane | van | delighted | drive | dee | You're promoted. Miami opens in May. | Delighted, silky, like handing over a flower.
dee | vancu | uneasy | none | vane | Does it have a spa? | Barely audible, already knowing.
vane | van | smug | drive | road | Not yet. | Two soft contented words.
""", end='promo')
# ------------------------------------------------------------------ nearly six
node('last', 'lobbydawn', """
dee | cu | tired | none | rosalind | It's nearly six. The tide's going out. | Exhausted, hopeful, quiet.
- | queue | 4.4
rosalind | cu | uneasy | none | queue | So is everybody else, by the look of it. | Dry, very low, afraid.
?hal halloran | cu | haunted | none | dee | They've been queuing since four. There's nobody at the desk. | Hushed, tired, still holding a post.
?!hal dee | cu | realise | none | queue | They've got their bags. They're queuing. There's nobody at the desk. | Slow realisation, hushed.
?later pruitt | cu | eerie | none | dee | It's later, dear. | Sweet, close, terrible.
?groom groom | cu | joy | point:door | dee | I got the van started! I was in a hurry! | Wild, breathless, shouting from a doorway.
@last_cruel ?cruel halloranx | cu | eerie | none | dee | Morning, Dee. I've got the door. | Warm, neighborly and hollow, a smile with nothing behind it.
@last_sleeve ?sleeve halloranx | cu | gentle | none | dee | You were right to ask, sweetheart. I'd have asked. | Hollow and kind, forgiving her, which is unbearable.
@last_ride ?ride&&!report guest | cu | polite | none | dee | You faced the wall. So few people do. | Polite, hollow, sincerely appreciative.
@last_badge ?badge pruitt | cu | polite | none | dee | Remember, dears. Shift ends when the last guest's gone. | Sing-song, encouraging, like a friendly supervisor.
@last_salt ?salt chef | med | proud | welcome | dee | Breakfast in five minutes! With salt! | Booming, radiant, a man reborn.
@last_off ?off presser | cu | hopeful | none | dee | I told the others, miss. About the day off. | Shy, conspiratorial, hopeful.
@last_bride ?groom&&soup==0 bride | cu | bridal | bouquet | marcus | Marcus. You owe me a groom. | Sugary, patient, holding a grudge like a bouquet.
@last_quar ?call==1 rosalind | cu | grim | none | window | There are your boats. They've stopped a mile out. | Low, reading the table and not liking it.
@last_wife ?call==2 rosalind | cu | uneasy | none | window | There's your boat. He's brought his wife. | Dry, then quietly appalled.
@last_page ?report dee | cu | realise | read | rosalind | There's a page two. "Three days without the water, and it wears off." | Reading, slowing down, hope arriving like a blow.
@last_hung ?report rosalind | cu | shock | none | queue | You mean they're not dead? They're hungover? | Astonished, for once completely off balance.
""", ask=('Two hundred guests. One front door.', [('Run for the van.', 'go'), ('Open the desk. Ring the bell.', 'desk'), ('Stay. Somebody has to run this place.', 'stay'), ('Nobody checks out. Turn off the water.', 'dry', 'report'), ('Tell Chef to call breakfast.', 'brk', 'salt'), ('Walk out to the boat.', 'boat', 'call'), ('“Marcus. Marry her.”', 'plus', 'groom&&soup==0'), ('Give the staff the day off.', 'offday', 'off')]))
node('go', 'lobbydawn', '- | rundoor | 2.8', go=[('soup==1', 'e_meal'), ('cruel', 'e_home'), ('badge', 'e_over'), ('!keys && !groom', 'e_valet'), ('!toby', 'e_left'), ('full', 'seats'), ('kid==2', 'e_follow'), ('soup==2', 'e_song'), ('cash==2 && !paid', 'e_split'), ('!kid', 'e_free'), ('dennis', 'e_room'), ('', 'e_vacancy')])
node('desk', 'lobbydawn', """
- | bell | 2.6
dee | desk | polite | none | queue | Good morning. Checkout is now open. Who's first, please? | Clear, warm, professional, shaking, brave.
""", go=[('soup==1', 'e_month'), ('kid && toby && soup==0 && !report', 'noon'), ('', 'out')])
node('out', 'lobbydawn', """
guest | cu | relief | none | dee | At last. | A long, soft, human sigh of relief.
guest | cu | gentle | keys | dee | It was a lovely stay. Apart from the dying. | Polite, sincere, peaceful, faintly funny.
- | seawalk | 5.0
""", go=[('report', 'e_print'), ('soup==2', 'e_dance'), ('!toby', 'e_lost'), ('arm==2', 'e_arm'), ('dennis', 'e_shift'), ('', 'e_out')])
node('stay', 'lobbydawn', """
dee | desk | thinking | none | queue | Somebody's going to come looking. Somebody should be here. | Slowly deciding, calm, a little frightening.
""", go=[('kid==1', 'e_club'), ('dennis', 'e_new'), ('', 'e_stars')])
# ------------------------------------------------------------------ six seats
node('seats', 'lobbydawn', """
rosalind | cu | thinking | none | dee | Six seats. I've counted us twice. | Quiet, checking the sum again, no joke this time.
marcus | cu | guilt | none | dee | So who isn't coming? | Asking what nobody wants to ask, very soft.
""", ask=('Six seats. You were nice to too many people.', [('Give up your own seat.', 'captain'), ('“Dennis, how do you feel about the roof?”', 'roof', 'dennis'), ('Let Mr. Halloran stay.', 'paid', 'hal')]))
node('captain', 'lobbydawn', """
rosalind | cu | sad | none | dee | Get in the van, Dee. | Gruff, already knowing she won't, voice catching.
dee | cu | tender | keys | rosalind | Somebody has to check them in. Go on. | Calm and warm, letting them go, smiling through it.
marcus | cu | touched | none | dee | I'll make you a playlist. | Crying and trying to joke.
dee | desk | gentle | none | front | Good morning. Welcome to the Belvedere Grand. | Tired, warm, completely human, meaning every word.
""", end='captain')
node('roof', 'van', """
- | roofrack | 3.2
dennis | rooftop | joy | none | front | Lovely view, miss! | Shouted against the wind, upside down, the happiest man alive.
marcus | vancu | delighted | none | window | He's taking people's luggage. As we pass them. | Helpless laughter, amazed.
rosalind | vancu | tender | none | window | Let him work, dear. | Dry and deeply fond.
""", end='roof')
node('paid', 'lobbydawn', """
halloran | med | gentle | palm | dee | You go. I'm paid up until Sunday. | A brave little joke, very tired, already decided.
dee | cu | sad | none | halloran | Mister Halloran... | His name only, breaking.
halloran | cu | tender | heart | dee | Twenty-two Christmases you've held that door for me. Let me get this one. | Full of love, steady, a hand on her shoulder in the voice.
""", end='paid')
# ------------------------------------------------------------------ they come for Birdie
node('noon', 'lobbydawn', """
- | parents | 3.4
mom | cu | polite | clasp | dee | We're here for our daughter. | Bright, patient, perfectly mannered.
dee | desk | scared | none | mom | Pick-up is at noon. | A receptionist's voice with nothing holding it up.
dad | cu | gentle | book | dee | We didn't want to be late. | Slow, humble, a father trying to do one thing right.
kid | cu | hopeful | none | mom | Mommy? | One small word, everything in it.
""", ask=('They’ve come for Birdie.', [('Let her say goodbye.', 'bye'), ('“She’s asleep. I’ll tell her you came.”', 'asleep')]))
node('bye', 'lobbydawn', """
kid | cu | uneasy | none | mom | Are you going swimming? | Trying to understand, half guessing.
mom | cu | tender | none | kid | Just a quick dip, darling. | The hollow voice softens, for a moment she is really there.
dad | cu | gentle | book | kid | And the rabbit went home. | The same sentence as always, a little slower.
kid | cu | tender | none | dad | It says "the end," Daddy. You can stop now. | Very gentle, grown up all at once, giving him permission.
- | handsea | 5.0
""", end='bye')
node('asleep', 'lobbydawn', """
dee | desk | polite | none | mom | She's asleep. I'll tell her you came. | Soft professional kindness, her throat closing.
mom | cu | touched | none | dee | Thank you. You've been wonderful with her. | Warm and sincere and far away.
- | handsea | 5.0
kid | cu | hopeful | none | dee | Is it noon yet? | Bright, patient, asking again.
dee | cu | guilt | none | down | Not yet, honey. | A whisper, a lie she will tell every day.
""", end='noon')
# ------------------------------------------------------------------ how it ends
node('e_meal', 'lobbydawn', """
dee | cu | eerie | none | hands | I forgot to clock out. | Distant, hollow, mildly surprised.
rosalind | cu | eerie | none | dee | Table for four, sweetheart? | Dreamy, hollow, still charming.
chef | cu | tender | none | front | Welcome home. | Deep, loving, final.
""", end='meal')
node('e_valet', 'van', """
dee | vancu | panic | none | rosalind | It's open! Get in! Where are the keys? Who's got the keys? | Frantic, whispering then shouting.
- | gary | 2.0
guest | garycu | eerie | none | dee | Allow me, madam. I'll find you a space. | Polite, hollow, helpful, horrible.
""", end='valet')
node('e_left', 'van', """
dee | vancu | guilt | none | rosalind | Did anybody go back for Toby? | Small, sudden, horrified.
rosalind | vancu | grim | none | window | Drive, dear. | Very quiet, cannot look at her.
toby | locked | sad | none | door | Dee? It's later. | Alone behind a door, small, trying to be cheerful.
""", end='left')
node('e_song', 'van', """
rosalind | vancu | tired | none | dee | The radio's working. | Quiet, surprised.
marcusx | radio | gentle | mic | front | This one goes out to Dee and Rosalind. Drive safe. | Hollow but fond, soft late-night radio voice.
dee | vancu | sad | none | road | He always did want a residency. | Crying and laughing a little, very soft.
""", end='song')
node('e_room', 'van', """
dennis | van | touched | none | dee | May I ride in the front, miss? | Shy, thrilled, like a child asking.
marcus | vancu | touched | none | dennis | Look at him. He's so happy. | Moved in spite of himself, whispering.
dennis | van | proud | none | road | I've never had a day off. | Full of wonder, quiet, elderly.
""", end='room')
node('e_vacancy', 'van', """
marcus | vancu | joy | up | dee | We did it! We're out! We're actually out! | Exploding with relief, laughing, crying.
dee | vancu | uneasy | none | window | There's two hundred people still in there. | Quiet, killing the mood, haunted.
rosalind | vancu | dry | none | window | They're waving. Isn't that nice. | Dry, uneasy, faint.
""", end='vacancy')
node('e_month', 'lobbydawn', """
guest | cu | gentle | none | dee | I'd like to check out, please. | Polite, tired, hopeful.
deex | desk | eerie | none | front | Welcome to the Belvedere Grand. Do you have a reservation? | Hollow, smiling, perfectly professional, empty.
deex | cu | eerie | none | front | Welcome to the Belvedere Grand. | Exactly the same hollow cheerful greeting, a loop.
""", end='month')
node('e_dance', 'lobbydawn', """
marcusx | cu | gentle | none | dee | One night. No bags. I was the DJ. | Hollow, gentle, a trace of the old Marcus.
dee | cu | sad | none | marcusx | I know you were. You were great. | Breaking, warm, holding back tears.
marcusx | cu | touched | none | dee | Good crowd. | Soft, peaceful, a small happy breath.
""", end='dance')
node('e_lost', 'lobbydawn', """
pruitt | med | polite | none | dee | I found this under a bed, dear. Is it yours? | Sweet, helpful, sing-song Irish.
toby | cu | sad | none | dee | You said you'd come back. | Hurt, quiet, not angry, which is worse.
dee | cu | guilt | heart | toby | I know. I know. Come here. | Breaking down, relieved, ashamed.
""", end='lost')
node('e_shift', 'lobbydawn', """
dennis | cu | sad | badge | dee | I believe my shift is over, miss. | Quiet, dignified, ready, a little afraid.
dee | cu | tender | none | dennis | Since six o'clock, Dennis. Go on home. | Full of love, tears in her voice, gentle.
dennis | cu | touched | salute | dee | It's been a pleasure to be of service. | Deeply moved, proud, at peace.
""", end='shift')
node('e_out', 'lobbydawn', """
marcus | cu | relief | none | dee | You just... checked them out. | Awed, exhausted, half laughing.
rosalind | cu | smug | none | dee | So what do we do with an empty hotel? | Light again, tired, mischievous.
dee | cu | deadpan | none | door | We leave it a terrible review. | Bone dry, exhausted, smiling at last.
""", end='out')
node('e_new', 'lobbydawn', """
dee | desk | firm | none | front | Rule one. Nobody drinks the water. | Brisk, calm new boss, slightly unhinged.
dennis | med | proud | welcome | front | Welcome to the Belvedere Grand! May I take your bags? | Bursting with joy and pride, best day of his life.
rosalind | cu | delighted | none | front | Bags, dear. He means bags. | Quick reassuring aside, wicked.
""", end='new')
node('e_stars', 'lobbydawn', """
guest | cu | gentle | none | dee | Wonderful service. The staff never seem to sleep. | Polite, impressed, slightly hollow.
dee | desk | eerie2 | none | front | No. They don't. | Calm, tired, too still, a small smile.
""", end='stars')
node('dry', 'lobbydawn', """
dee | desk | firm | handup | queue | Nobody checks out today. Sit down, everybody. We're turning off the water. | Ringing, brave, kind, taking charge of two hundred people.
guest | cu | sad | none | dee | But I'd like a bath. | Lost, polite, plaintive.
dee | cu | gentle | none | guest | I know. Three days. I'll stay with you. | Soft, tired, a nurse's promise.
?kid kid | cu | hopeful | none | dee | Mommy and Daddy too? | Hardly daring to ask.
- | threedays | 5.0
guestw | cu | baffled | none | dee | Excuse me. Why am I in a bathrobe? | A completely ordinary confused man, normal and alive, a bit embarrassed.
?dennis dennisw | med | relief | none | dee | Miss? I've had the strangest week. | Dazed, warm, no wheeze, an old man waking up.
?soup==2 marcus | cu | hopeful | none | dee | Did I play? Was I good? | Croaky, hungover, sincerely worried about the set.
?kid momw | cu | relief | none | kid | Birdie? Baby, have you eaten? | The real mother, hoarse, breaking, everything flooding back.
rosalind | cu | tender | none | dee | Go to bed, Dee. | Low, proud of her, almost a mother herself.
dee | cu | tired | none | front | Checkout's at eleven. | Exhausted, wrecked, a tiny proud smile.
""", end='dry')
node('e_print', 'lobbydawn', """
rosalind | cu | grim | none | dee | What did it say, on page two? | Quiet, giving her the chance to say it first.
dee | cu | guilt | read | page | "Three days without the water. And it wears off." | Reading it out in a dead voice.
?soup==2 rosalind | cu | sad | none | window | Marcus was third in the queue. | Barely holding, looking at the sea.
rosalind | cu | grim | none | dee | You'd read that when you rang the bell. | Not a question, not cruel, just true.
dee | cu | guilt | none | down | I know when I read it. | A whisper with nowhere to go.
""", end='print')
node('brk', 'lobbydawn', """
chef | med | joy | up | queue | BREAKFAST! | One enormous joyful bellow that shakes the room.
- | allturn | 3.2
guest | cu | hopeful | none | chef | Is it... included? | Trembling hope, polite, hollow.
chef | cu | proud | none | guest | Everything is included! | Magnificent, generous, close to tears.
toby | cu | touched | none | chef | He's using salt. | Whispered, choked up, proud of him.
rosalind | cu | dry | none | toby | Don't look back, dear. He'll want feedback. | Brisk, out of the corner of her mouth.
""", end='brk')
node('boat', 'lobbydawn', """
?call==1 dee | cu | firm | none | rosalind | Slowly. Hands where they can see them. | Low, tense, leading them out.
?call==2 dee | cu | uneasy | none | rosalind | Come on. Before anybody asks for a towel. | Urgent, falsely light, glancing behind her.
""", go=[('call==1', 'e_quar'), ('', 'e_chain')])
node('e_quar', 'shore', """
coast | hail | firm | none | front | Go back inside and close the door. This is your only warning. | A flat voice through a loudhailer across water, no friendliness left.
dee | shorecu | terror | up | front | We're not sick! | Shouting across water, hoarse, desperate.
coast | hail | firm | none | front | That's what everybody says, ma'am. | Weary, almost kind, through a loudhailer.
rosalind | shorecu | tired | none | dee | Well. I'll deal. | A long breath out, giving in with style.
""", end='quar')
node('e_chain', 'shore', """
coast | hail | joy | none | front | Good morning! Plenty of room! Bring everybody! | Cheerful, generous, calling across water, no idea at all.
dee | shorecu | scared | none | front | Everybody? | Tiny, horrified.
guest | shorecu | polite | none | front | Is there a buffet? | Hollow, courteous, very interested.
guest | desk | eerie | none | front | Welcome to the Belvedere Grand... Chicago. | Smooth, hollow, professional, a slow smile on the last word.
""", end='chain')
node('plus', 'lobbydawn', """
rosalind | cu | sly | none | marcus | You did promise, dear. | Wicked, enjoying it far too much.
marcus | med | showman | mic | bride | Fine! I do! Give it up... for me! | Full wedding DJ boom, wobbling between terror and showmanship.
bride | cu | delighted | bouquet | marcus | He does his own music! | Thrilled, girlish, bragging to her friends.
groom | cu | joy | point:door | dee | Go! Go, go, go! Thank you! Go! | Hysterical gratitude, already running.
marcus | cu | thinking | none | dee | She's actually kind of nice. | Puzzled, quietly surprised at himself.
""", end='plus')
node('offday', 'lobbydawn', """
dee | med | joy | handup | front | Attention, all staff! Everybody has the day off! | Ringing, giddy, making history.
chef | cu | baffled | none | dee | Off... what? | Deep, suspicious, completely lost.
pruitt | cu | touched | clasp | dee | Oh, my poor feet. | Realising it slowly, melting, near tears.
- | deckchairs | 5.0
presser | chaircu | touched | none | front | So that's what it looks like. | Hushed, reverent, a man seeing the sea for the first time.
""", end='offday')
node('e_home', 'lobbydawn', """
halloranx | med | eerie | none | dee | Evening, Dee. Where's everybody going? | Neighborly, unhurried, hollow.
dee | cu | scared | none | halloranx | Mister Halloran. Please. Open the door. | Pleading quietly, hearing herself.
halloranx | cu | gentle | none | dee | Sorry, sweetheart. The lights were off. | Mild, reasonable, no anger at all.
halloranx | cu | eerie | none | front | I thought nobody was home. | Soft, smiling, final.
""", end='home')
node('e_over', 'lobbydawn', """
pruitt | med | polite | none | front | And where are you off to, Pamela? | Sweet, sing-song, blocking the way.
?soup==0 marcus | cu | panic | tag | pruitt | I'm not even Pamela! | A wail, at the end of his rope.
dee | cu | scared | none | pruitt | Our shift's over. | Thin, hopeful, no conviction.
pruitt | cu | eerie | none | dee | There's a guest still here, dear. There's always a guest still here. | Tender, patient, endless.
""", end='over')
node('e_follow', 'van', """
kid | vankid | thinking | none | rosalind | There's a car behind us. | Interested, looking back, not worried at all.
rosalind | vancu | uneasy | none | window | At this hour? | Light, then not light.
- | behind | 3.6
kid | vankid | gentle | none | front | It's Mommy and Daddy. They always find me. | Contented, sleepy, a fact of life.
""", end='follow')
node('e_split', 'van', """
marcus | vancu | hopeful | none | rosalind | What's in the bag? | Cheerful, making conversation.
rosalind | vancu | smug | none | window | Towels, dear. | Smooth as cream, far too quick.
marcus | vancu | shock | cash | cash | There's a president on this towel. | Slow, baffled, then it lands.
dee | vancu | guilt | none | road | I was going to tell you. | Weak, ashamed, knowing how it sounds.
marcus | vancu | sad | none | front | Stop the van. | Quiet, really hurt, no joke left in him.
""", end='split')
node('e_free', 'van', """
marcus | vancu | uneasy | none | window | There's a light on. Fourth floor. | Hushed, wishing he hadn't looked.
dee | vancu | guilt | none | window | That's four-oh-eight. | Barely a voice.
kid | storytime | tender | book | page | And the rabbit went home. | Reading aloud slowly and carefully to somebody, content, in a silent room.
""", end='free')
node('e_club', 'lobbydawn', """
kid | cu | thinking | none | dee | So there isn't a Kids' Club. | Flat little statement, she has worked it out, disappointed but fair.
dee | desk | tender | none | kid | There is now. | Deciding it as she says it, a slow smile.
mom | cu | delighted | clasp | dee | Oh, marvelous! Is there face painting? | Thrilled all over again, exactly as before.
dee | desk | gentle | none | front | Thursdays. | One calm word, completely at home, slightly unhinged.
""", end='club')
node('e_arm', 'lobbydawn', """
dennis | cu | sad | clasp | marcus | My shift's over, sir. May I shake your hand? | Shy, formal, brave about it.
- | handshake | 3.4
dennis | cu | touched | none | marcus | That's Walter's, sir. | Gentle correction, trying not to laugh or cry.
marcus | cu | tender | none | dennis | I know. He wanted to say goodbye too. | Choked up, completely sincere, absurd and lovely.
""", end='arm')
ENDS = dict(deal=('The spare seat', 'You left them waving. Vane drove. Nobody arrived.'), meal=('Staff meal', 'You loved the soup. You’re on breakfasts now.'), valet=('Valet parking', 'You ran without the keys. Gary found you a space.'), left=('Left luggage', 'Three of you got out. Toby is still being good.'), song=('One last song', 'Marcus finally got a residency.'), room=('Room for one more', 'Everyone got out. So did Dennis.'), vacancy=('No vacancy', 'All four of you got out. Nobody else did.'), month=('Employee of the month', 'Dee never missed another shift.'), dance=('Last dance', 'You sent them all home. Marcus was last in the queue.'), lost=('Lost property', 'Everyone went home. Toby may forgive you.'), shift=('Shift’s over', 'You sent them all home. Even Dennis.'), out=('Checked out', 'You let them finish. Two hundred guests went home.'), new=('Under new management', 'The hotel is yours. The reviews are excellent.'), stars=('Five stars', 'You stayed. You stopped counting the nights.'),
    promo=('Promotion', 'Assistant manager, Belvedere Miami. The water’s lovely.'), captain=('Last one out', 'Everyone you saved got home. They send you a card every Christmas.'), roof=('Roof rack', 'Six seats and a roof. Nobody got left behind.'), paid=('Paid until Sunday', 'Mr. Halloran held the door. His card still came that Christmas.'), bye=('The end', 'Birdie read them the last page herself.'), noon=('Not noon yet', 'Birdie asks every day. You still haven’t told her.'), dry=('Three dry days', 'Two hundred guests got better. The reviews are still terrible.'), print=('The small print', 'They could have got better. You’d read that part.'), brk=('Breakfast included', 'Two hundred guests sat down to eat. Nobody noticed you leave.'), quar=('Do not disturb', 'You told the truth. The boats stayed a mile out, all winter.'), chain=('Now in forty cities', 'He said there was plenty of room. There was.'),
    plus=('Plus one', 'Marcus is married now. She lets him pick the songs.'), offday=('Day off', 'The staff are still on the beach. The guests made their own beds.'), home=('Nobody home', 'You turned out the lights on him. He got the door.'), over=('Overtime', 'You put on the badge. Pamela works weekends now.'), follow=('Are we nearly there yet?', 'They’ve followed the van for six hundred miles. They wave at every stop.'), split=('Splitting the bill', 'You all got out. Marcus walked home.'), free=('Kids stay free', 'Birdie never checked out. She does the reading now.'), club=('Kids’ Club', 'It’s real now. Face painting is on Thursdays.'), arm=('A helping hand', 'Dennis went home. So did most of Walter.'))
CANON = {'marcus2': 'marcus'}; VOICED = {'marcusx': 'marcus', 'vanex': 'vane', 'deex': 'dee', 'marcus2': 'marcus', 'halloranx': 'halloran', 'guestw': 'guest', 'dennisw': 'dennis', 'momw': 'mom'}
def compile_():
    old = {}
    for f in ('old_script.json', 'script_demo.json'): old.update({l['id']: l for l in json.loads((H / 'audio' / f).read_text())['lines']})
    lines, nodes = {}, {}
    for name, n in N.items():
        beats = []; k = 0
        for raw in n['text'].split('\n'):
            if not raw.strip(): continue
            if raw.strip() == 'x': k += 1; continue
            new = raw.startswith('~ '); raw = raw[2:] if new else raw; nm = re.match(r'@(\S+) ', raw); raw = raw[nm.end():] if nm else raw; cond = None; m = re.match(r'\?(\S+) ', raw)
            if m: cond = m[1]; raw = raw[m.end():]
            p = [x.strip() for x in raw.split('|')]
            if p[0] == '-': beats.append(dict(id=f'{name}_{p[1]}', act=p[1], len=float(p[2]), **({'if': cond} if cond else {}))); continue
            who, shot, mood, gest, look, text = p[:6]; k += not nm; bid = nm[1] if nm else f'{name}{k}'
            if text[0] == '=': i = text[1:]; l = old[i]; text, note = l['text'], l['note']; v = i
            else: v = bid + 'r' * new; note = p[6]
            lines[v] = dict(id=v, who=VOICED.get(who, who), text=text, note=note); beats.append(dict(id=bid, say=v, who=CANON.get(who, who), shot=shot, mood=mood, gest=gest, look=look, text=text.replace('Mister', 'Mr.'), **({'if': cond} if cond else {})))
        nodes[name] = dict(set=n['set'], beats=beats, fx=n['fx'], **({'ask': dict(q=n['ask'][0], a=[dict(t=a[0], to=a[1], **({'if': a[2]} if len(a) > 2 else {})) for a in n['ask'][1]])} if n['ask'] else {}), **({'go': n['go']} if n['go'] else {}), **({'end': n['end']} if n['end'] else {}))
    return dict(start='open', nodes=nodes, ends={k: dict(t=a, s=b) for k, (a, b) in ENDS.items()}), lines
if __name__ == '__main__':
    o = H / 'audio' / 'old_script.json'
    if not o.exists(): o.write_text((H / 'audio' / 'script.json').read_text())
    s, l = compile_(); (H / 'story' / 'story.json').write_text(json.dumps(s, indent=1, ensure_ascii=False)); (H / 'audio' / 'script_full.json').write_text(json.dumps(dict(voices=VOICES, lines=list(l.values())), indent=1, ensure_ascii=False)); b = [x for n in s['nodes'].values() for x in n['beats']]; print(len(l), 'lines', len(b), 'beats', sum('act' in x for x in b), 'silent', len(ENDS), 'endings', sum(len(x['text'].split()) for x in l.values()), 'words')
