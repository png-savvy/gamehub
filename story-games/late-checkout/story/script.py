"""Late Checkout, the whole night. python script.py writes story.json (the graph) and ../audio/script.json (what is said, and how).
A line: who | shot | mood | gestures | looks at | words | acting note.  '=id' in place of words reuses a line already recorded.
A shot without words: '-' | shot name | seconds. '?cond' in front of either means it only happens then.
THE RULE OF THE NIGHT: they keep doing their jobs, and stay polite while you let them. It is in the water; it does not pass by biting."""
import json, re; from pathlib import Path
H = Path(__file__).resolve().parent.parent
VOICES = json.loads((H / 'audio' / 'script.json').read_text())['voices']; F = ' Natural film acting, not an announcer.'
VOICES.update(rosalind='A sharp, glamorous woman of seventy-one, old New York accent, dry smoky low voice, amused by everything.' + F, toby='A nervous nineteen-year-old American boy, light cracking tenor voice, talks fast, sweet and guilty.' + F, pruitt='A plump motherly Irish housekeeper in her sixties, female, sing-song soft voice, far too calm.' + F, chef='A huge Italian chef in his fifties, male, very deep booming bass voice, warm and proud with an Italian accent, a rumble of menace.' + F, vane='A wealthy hotel owner in his fifties, male, smooth upper-class English baritone, bored, cold and charming.' + F, guest='A middle-aged man speaking in a dry, hollow, very polite whispery American voice, slow and slightly wrong.' + F, bride='A young American woman, high sweet breathy voice with a frozen smile in it, sugary and dangerous.' + F, groom='A terrified young American man in his twenties, shaky mid-range voice, trying to stay quiet.' + F)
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
dee | med | firm | point:right | marcus | There's a van. Mister Vane keeps the keys in his suite, fourth floor. We take the lift. | Practical, making a plan, brisk and low.
marcus | cu | scared | clutch | dee | You want to go further into the hotel? On purpose? | Incredulous, voice climbing, scared and comic.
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
?rule dee | cu | firm | none | marcus | Halloran said let them do their jobs. In a lift, that's standing still and saying nothing. | Quick, quiet, thinking on her feet, a plan forming.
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
""", go='wed', fx=dict(toby=1))
node('tie', 'corridor4', """
- | tied | 2.6
toby | tied | sad | none | marcus | Is this really necessary? | Small, hurt, resigned.
marcus | cu | guilt | none | toby | It's a very nice trolley, kid. | Awkward, guilty, trying to be comforting.
?dennis dennis | cu | polite | none | toby | Mind your fingers, young sir. | Kind, attentive, a proud old bellhop.
?!dennis rosalind | cu | dry | none | toby | Look at that. First class. | Dry, trying to cheer him up.
""", go='wed', fx=dict(toby=1, tied=1))
node('leave', 'corridor4', """
toby | cu | sad | none | dee | You're coming back, though. Right? Dee? | Trying to be brave, voice breaking at the end.
- | shutdoor | 2.4
rosalind | cu | grim | none | dee | You didn't answer him. | Quiet, disappointed, no joke in it.
dee | cu | guilt | none | down | I know. | Barely a breath, ashamed.
""", go='wed', fx=dict(toby=0))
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
""", ask=('Dinner is served.', [('Eat it. He worked hard.', 'eat'), ('Ask for it to go.', 'togo'), ('Let Marcus try it first.', 'taste')]))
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
vane | van | bored | drink | dee | Damn. That was my last imported bottle. What was this one? | Swallowing, idle, then a flicker of worry.
dee | vancu | deadpan | read | vane | It says Belvedere Spa. | Reading a label, flat, cold.
vanex | van | eerie | drive | dee | Where to... madam? | Hollow, polite, empty, slow smile.
""", end='deal')
# ------------------------------------------------------------------ nearly six
node('last', 'lobbydawn', """
dee | cu | tired | none | rosalind | It's nearly six. The tide's going out. | Exhausted, hopeful, quiet.
- | queue | 4.4
rosalind | cu | uneasy | none | queue | So is everybody else, by the look of it. | Dry, very low, afraid.
?hal halloran | cu | haunted | none | dee | They've been queuing since four. There's nobody at the desk. | Hushed, tired, still holding a post.
?!hal dee | cu | realise | none | queue | They've got their bags. They're queuing. There's nobody at the desk. | Slow realisation, hushed.
?later pruitt | cu | eerie | none | dee | It's later, dear. | Sweet, close, terrible.
?groom groom | cu | joy | point:door | dee | I got the van started! I was in a hurry! | Wild, breathless, shouting from a doorway.
""", ask=('Two hundred guests. One front door.', [('Run for the van.', 'go'), ('Open the desk. Ring the bell.', 'desk'), ('Stay. Somebody has to run this place.', 'stay')]))
node('go', 'lobbydawn', '- | rundoor | 2.8', go=[('soup==1', 'e_meal'), ('!keys && !groom', 'e_valet'), ('!toby', 'e_left'), ('soup==2', 'e_song'), ('dennis', 'e_room'), ('', 'e_vacancy')])
node('desk', 'lobbydawn', """
- | bell | 2.6
dee | desk | polite | none | queue | Good morning. Checkout is now open. Who's first, please? | Clear, warm, professional, shaking, brave.
""", go=[('soup==1', 'e_month'), ('', 'out')])
node('out', 'lobbydawn', """
guest | cu | relief | none | dee | At last. | A long, soft, human sigh of relief.
guest | cu | gentle | keys | dee | It was a lovely stay. Apart from the dying. | Polite, sincere, peaceful, faintly funny.
- | seawalk | 5.0
""", go=[('soup==2', 'e_dance'), ('!toby', 'e_lost'), ('dennis', 'e_shift'), ('', 'e_out')])
node('stay', 'lobbydawn', """
dee | desk | thinking | none | queue | Somebody's going to come looking. Somebody should be here. | Slowly deciding, calm, a little frightening.
""", go=[('dennis', 'e_new'), ('', 'e_stars')])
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
ENDS = dict(deal=('The spare seat', 'You left them waving. Vane drove. Nobody arrived.'), meal=('Staff meal', 'You loved the soup. You’re on breakfasts now.'), valet=('Valet parking', 'You ran without the keys. Gary found you a space.'), left=('Left luggage', 'Three of you got out. Toby is still being good.'), song=('One last song', 'Marcus finally got a residency.'), room=('Room for one more', 'Everyone got out. So did Dennis.'), vacancy=('No vacancy', 'All four of you got out. Nobody else did.'), month=('Employee of the month', 'Dee never missed another shift.'), dance=('Last dance', 'You sent them all home. Marcus was last in the queue.'), lost=('Lost property', 'Everyone went home. Toby may forgive you.'), shift=('Shift’s over', 'You sent them all home. Even Dennis.'), out=('Checked out', 'You let them finish. Two hundred guests went home.'), new=('Under new management', 'The hotel is yours. The reviews are excellent.'), stars=('Five stars', 'You stayed. You stopped counting the nights.'))
CANON = {'marcus2': 'marcus'}; VOICED = {'marcusx': 'marcus', 'vanex': 'vane', 'deex': 'dee', 'marcus2': 'marcus'}
def compile_():
    old = {}
    for f in ('old_script.json', 'script_demo.json'): old.update({l['id']: l for l in json.loads((H / 'audio' / f).read_text())['lines']})
    lines, nodes = {}, {}
    for name, n in N.items():
        beats = []; k = 0
        for raw in n['text'].split('\n'):
            if not raw.strip(): continue
            cond = None; m = re.match(r'\?(\S+) ', raw)
            if m: cond = m[1]; raw = raw[m.end():]
            p = [x.strip() for x in raw.split('|')]
            if p[0] == '-': beats.append(dict(id=f'{name}_{p[1]}', act=p[1], len=float(p[2]), **({'if': cond} if cond else {}))); continue
            who, shot, mood, gest, look, text = p[:6]; k += 1
            if text[0] == '=': i = text[1:]; l = old[i]; text, note = l['text'], l['note']; v = i
            else: i = v = f'{name}{k}'; note = p[6]
            lines[v] = dict(id=v, who=VOICED.get(who, who), text=text, note=note); beats.append(dict(id=f'{name}{k}', say=v, who=CANON.get(who, who), shot=shot, mood=mood, gest=gest, look=look, text=text.replace('Mister', 'Mr.'), **({'if': cond} if cond else {})))
        nodes[name] = dict(set=n['set'], beats=beats, fx=n['fx'], **({'ask': dict(q=n['ask'][0], a=[dict(t=a[0], to=a[1], **({'if': a[2]} if len(a) > 2 else {})) for a in n['ask'][1]])} if n['ask'] else {}), **({'go': n['go']} if n['go'] else {}), **({'end': n['end']} if n['end'] else {}))
    return dict(start='open', nodes=nodes, ends={k: dict(t=a, s=b) for k, (a, b) in ENDS.items()}), lines
if __name__ == '__main__':
    o = H / 'audio' / 'old_script.json'
    if not o.exists(): o.write_text((H / 'audio' / 'script.json').read_text())
    s, l = compile_(); (H / 'story' / 'story.json').write_text(json.dumps(s, indent=1, ensure_ascii=False)); (H / 'audio' / 'script_full.json').write_text(json.dumps(dict(voices=VOICES, lines=list(l.values())), indent=1, ensure_ascii=False)); b = [x for n in s['nodes'].values() for x in n['beats']]; print(len(l), 'lines', len(b), 'beats', sum('act' in x for x in b), 'silent', len(ENDS), 'endings', sum(len(x['text'].split()) for x in l.values()), 'words')
