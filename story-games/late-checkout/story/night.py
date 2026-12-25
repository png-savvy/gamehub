# The night itself. Read into script.py. docs/STORY.md says why each thing happens.
# ================================================================== 11.40 pm. The front desk: what is wrong, what you need, and by when.
node('open', 'lobby', """
- | est | 4.5
vane | advert | gentle | none | front | Welcome to the Belvedere Grand. Come for the sea. Stay for the water. | A recorded hotel advert through a tinny loudspeaker, velvety, pleased with itself, slow.
coast | radio | dry | none | front | Coastguard to the Belvedere Grand. Is anybody still at that desk? | Through a crackling radio, brisk, not expecting an answer.
dee | med | tired | phone | down | This is Dee, on the front desk. There's four of us left. Everybody else is sick. | Tired, careful, relieved to hear a voice.
coast | radio | worried | none | front | Sick how? | Through a crackling radio, suddenly paying attention.
- | fl_ribbon | 3.4
dee | fl_beds | grim | none | front | The spa opened on Tuesday. On Wednesday they all had cold hands. On Thursday they kept saying the same things. | Low, telling it in order, each sentence a little slower.
dee | fl_work | grim | none | front | And this morning they got up and went to work. All two hundred. They carry the bags. They make the beds. They never stop. | Hushed, listing it, frightened by it.
marcus | cu | baffled | none | dee | So they're helpful. What's wrong with helpful? | Reasonable, puzzled, half a laugh.
dee | fl_bag | haunted | none | front | Mister Pike told one of them no. He said he'd carry his own bag. An hour later it came back, and it carried Mister Pike. | Quiet, careful, a long pause before the last sentence.
coast | radio | firm | none | front | Listen to me. The tide's over your road until six. At six, you drive out, and we'll be waiting. | Through a crackling radio, calm and clear, giving orders.
coast | radio | grim | none | front | But we'll feel everybody's hands. If one of you is cold, nobody in that car gets through. | Through a crackling radio, not enjoying saying it.
dee | cu | worried | phone | down | And the two hundred? | Quiet, afraid of the answer.
coast | radio | grim | none | front | At first light we burn it. Unless you can prove what this is. A health inspector went in on Tuesday. He told us he'd written it all down. | Through a crackling radio, heavy, then a little hope.
dee | cu | realise | phone | marcus | Room 412. | Quick, already looking up at the ceiling.
marcus | med | upset | shrug | dee | I'm not even a guest! I'm the DJ! For a wedding that got cancelled!
rosalind | med | smug | cards | marcus | Sit down, sweetheart. You're losing at cards to a woman of seventy-one. | Lazy, charming, dealing.
rosalind | cu | smug | glass | toby | And Toby, darling. More ice. | Lazy, charming, holding out an empty glass without looking.
toby | cu | baffled | wring | rosalind | That's your fourth bucket tonight, ma'am. | Polite, puzzled, a little out of breath from fetching.
- | bang | 2.75
halloran | glass | terror | bang | dee | Please! Please, open the door! Oh God, it's right behind me!
marcus | two:dee | scared | point:door | dee | Don't. Dee, don't. What if his hands are cold? | Low urgent whisper, gripping the desk.
dee | cu | sad | heart | door | That's Mister Halloran. He sends me a card every Christmas.
""", ask=('Mr. Halloran is begging to come in. He could be sick.', [('Pull him inside, quick.', 'in'), ('Make him show you his hands first.', 'hands'), ('Lights off. Nobody’s home.', 'dark')]), at=('11.40 pm, Friday', 'The front desk', ''))
node('in', 'lobby', """
dee | cu | firm | point:door | marcus | Get him inside. Now! And lock it behind him!
- | gotin | 4.0
marcus | cu | shock | none | down | It broke the radio. That was the only radio. | Stunned, holding two pieces of it.
halloran | med | relief | heart | dee | Bless you, Dee. That was Gary, from parking. He wanted to park my car. I said I'd park it myself. | An old man, shaking, out of breath, still polite.
halloran | cu | haunted | none | marcus | He'll come back for me. They always come back. | Quiet, sure of it.
rosalind | med | tender | glass | halloran | You're frozen, darling. Here. Have mine. | Warm, kind, handing over her own glass without a thought.
- | drinkglass | 2.8
halloran | cu | firm | none | dee | You go on up. I'll mind the door, Dee. Somebody should. | Quiet, brave, an old man deciding to be useful.
""", go='plan', fx=dict(hal=1))
node('hands', 'lobby', """
dee | cu | firm | palm | door | Show me your hands, Mister Halloran. Flat on the glass. | Firm, hating it.
halloran | glass | terror | arm | dee | They're cold! Of course they're cold, Dee, it's snowing! | Desperate, both palms up, crying nearly.
- | taken | 3.2
marcus | cu | shock | none | door | He was just cold. He was only cold. | Very quiet, sick about it.
toby | cu | shock | point:door | door | That was Gary, from parking. He asked for the car keys. Mister Halloran must have told him no. | Breathless whisper, cannot believe what he just saw.
dee | cu | guilt | none | down | He had to stand there and prove it to me. | Small, ashamed.
""", go='plan', fx=dict(hal=2))
node('dark', 'lobbydark', """
- | lightsout | 1.6
halloran | glass | hope | bang | dee | Dee? Dee, sweetheart! I can see you!
- | taken | 3.2
marcus | cu | scared | clutch | door | Is he... is he gone?
toby | cu | shock | none | door | That was Gary, from parking. He asked for the car keys. Mister Halloran must have told him no. | Breathless whisper, cannot believe what he just saw.
rosalind | cu | grim | none | dee | He saw us, dear. He looked right at us, and we turned out the light. | Quiet, not cruel, making sure it is said.
dee | cu | guilt | none | down | Turn the lights back on.
""", go='plan', fx=dict(hal=3))
# ================================================================== Midnight. The plan, on Mr. Vane's own model of the hotel.
node('plan', 'lobby', """
dee | map_plan | firm | none | marcus | The inspector's in 412, up on the fourth floor. We get his report, we come back here, and at six we drive out. | Practical, brisk and low, making the plan as she goes.
marcus | cu | scared | clutch | dee | So the plan to get out... is to go further in?
dee | med | firm | palm | marcus | Hands first. Everybody. Let me feel them. | Firm, a little embarrassed, holding out her own.
marcus | cu | scared | none | dee | Mine are cold because I'm terrified! | Whispered, indignant.
toby | cu | guilt | hidearm | dee | Not that one. It's a burn. It's just a kitchen burn. | Too quick, hiding a bandaged hand.
rosalind | cu | dry | glass | dee | I'm holding a glass of ice, dear. What did you expect? | Dry, amused, showing the glass.
dee | cu | thinking | none | down | So nobody knows. Great. | Flat, tired, honest.
dee | med | firm | hugcase | marcus | And this case comes with us. Six bottles. The taps have run brown since Tuesday. This is the last good water in the building. | Practical, lifting a heavy suitcase onto the desk.
- | passage | 3.6
""", go='hall', at=('12.00', 'The front desk', 'Get the inspector’s report from room 412. Be out by six, with warm hands'))
# ================================================================== 12.05. Dennis. The first yes or no, and what each of them costs.
node('hall', 'corridor', """
vane | tannoy | gentle | none | front | Good evening. This is Mister Vane. There are guests at the front desk who haven't been looked after. Do see to them. | Through a wall loudspeaker, velvety, bored, faintly amused.
marcus | cu | baffled | none | dee | Who's Mister Vane? | Whispering up at the loudspeaker.
dee | cu | uneasy | none | marcus | He owns the place. And he just told them where we are. | Quiet, the floor going out from under her.
- | squeak | 3.4
dennis | med | polite | bow | dee | Good evening. May I take your bags?
dee | cu | gentle | palm | dennis | Dennis. Honey. Your shift ended at six.
dennis | cu | sad | wring | dee | I know, miss. I don't feel very well.
dennis | cu | hungry | reach | marcus | That case looks heavy, sir. | Soft, longing, looking only at the suitcase.
marcus | two:dee | scared | clutch | dee | That's the water. That's all the water. | Tiny urgent whisper.
""", ask=('Dennis wants the case. It’s the last clean water you have.', [('Let him carry it away.', 'give'), ('“No, thank you, Dennis.”', 'keep')]), at=('12.05 am', 'The back corridor', ''))
node('give', 'corridor', """
- | givecase | 1.8
dennis | med | touched | hugcase | marcus | For me? Oh. Oh, thank you, sir. Thank you.
dennis | cu | polite | hugcase | marcus | I'll put it down in the cellar, sir, where it's cool. | Proud, delighted, already going.
marcus | cu | worried | none | dee | And that's it? He just goes away happy? | Hopeful, not trusting it.
rosalind | cu | dry | none | marcus | Of course he does, darling. He's got our water. | Dry, a little grim.
""", go='lift', fx=dict(bag=0))
node('keep', 'corridor', """
dee | cu | polite | palm | dennis | No, thank you, Dennis. We can manage. | Bright, professional, a hotel smile, sure it will work.
dennis | cu | sad | none | dee | Everybody says that, miss. | Very quiet, wounded, something closing in his face.
dennis | cu | tender | none | marcus | You'll be tired later, sir. I'll come back, and I'll carry you. | Kind, soft, a promise.
marcus | cu | scared | none | dee | Me? Why me? | A squeak.
dee | cu | realise | none | marcus | That's what he said to Mister Pike. | Hushed, going cold.
""", go='lift', fx=dict(od=1))
# ================================================================== The lift. Four get in. Three smell alive.
node('lift', 'lift', """
- | tolift | 3.4
- | liftopen | 3.6
toby | cu | scared | none | lift | They're all facing the wall.
rosalind | cu | uneasy | none | lift | All but one.
guest | liftman | eerie | none | dee | Going up? There's room for four.
""", go='ride')
node('ride', 'cabin', """
- | cabin | 3.0
guest | cabincu | eerie | none | dee | Three of you smell... alive. | Sniffing slowly, dreamy, dangerous, very quiet, a long pause before the last word.
marcus | cabincu | scared | none | dee | Three? There's four of us. | Tiny whisper without moving his lips, counting in his head.
rosalind | cabincu | dry | none | front | So he can't count, dear. Face the wall. | A dry murmur, a little too quick.
""", go='room')
# ================================================================== 12.50. Room 412. One of the four of you has it.
node('room', 'bedroom', """
- | map_lift | 3.0
- | sheet | 3.4
dee | med | uneasy | none | bed | That's him. That's the inspector. | Hushed, recognising him.
toby | cu | shock | none | bed | Somebody's tucked him in. Really, really tight. | Whispering, horrified, slow.
- | cash | 2.8
dee | cu | realise | read | cash | "For your silence. A. Vane." I know this envelope. I carried it up to him on Wednesday. | Reading aloud, puzzled, then the floor goes out from under her.
rosalind | cu | grim | none | dee | And did you ask what was in it? | Quiet, not cruel, waiting for the answer.
dee | cu | guilt | none | down | No. I was just doing my job. | Small, hearing how it sounds as she says it.
marcus | cu | thinking | none | cash | It's all still in here. He never took it. | Slow, working it out.
rosalind | cu | grim | none | marcus | So Vane had him put to bed. | Flat, certain.
- | samples | 3.6
toby | cu | realise | read | front | "Front desk. Four people." That's us. He took a swab off all of us, on Wednesday. | Reading a label, voice rising.
dee | cu | shock | none | front | Three clear. And one black. | Barely a voice.
marcus | cu | scared | none | dee | So one of us has it. Which one? | Very quiet, stepping back from the others.
dee | cu | grim | none | marcus | He didn't write a name. | Flat, looking from face to face.
- | steps | 2.4
""", ask=('Somebody’s coming. There’s time to grab one thing.', [('His report. It could save the two hundred.', 'page'), ('His last test. It could tell you who’s sick.', 'kit')]), at=('12.50 am', 'Room 412', 'Find the inspector’s report'))
node('page', 'bedroom', """
dee | cu | focused | read | page | "It is in the water. Every tap in the building, since Tuesday." | Reading aloud under her breath, fast.
dee | cu | uneasy | read | page | "First the hands go cold. Then they repeat themselves. On the third day, they go to work." | Reading aloud, each sentence slower than the last.
dee | cu | realise | read | toby | "You catch it by drinking. Not by touch. Not by bite." | Reading aloud, relieved, puzzled by the last word.
toby | cu | relief | hidearm | dee | Not by bite? It really says that? | Far too relieved, clutching his bandaged hand.
dee | cu | worried | read | page | "Page one of two." So where's page two? | Turning the paper over, nothing there.
""", go='knock', fx=dict(page=1, read=1))
node('kit', 'bedroom', """
dee | cu | focused | read | front | "One drop of blood. If it turns black, they're sick." There's one test left. | Reading aloud under her breath, fast.
marcus | cu | panic | point:toby | dee | So test the kid! He's been hiding that hand all night! | Too loud, scared, pointing.
toby | cu | guilt | hidearm | dee | It's a bite. Okay? Chef bit me this morning. I said the soup needed salt. | Rushed, ashamed, near tears.
dee | cu | firm | none | marcus | We get one try. So we wait until we're sure. | Steady, putting the test away.
rosalind | cu | grim | none | bed | And his report's still under there, dear. For the two hundred. | Quiet, looking at the bed.
""", go='knock', fx=dict(kit=1))
node('knock', 'bedroom', """
- | knock | 2.6
pruitt | doorway | eerie | none | dee | Housekeeping! Mister Vane says I'm to clear out everything of his. Papers and all. | Sing-song, sweet, motherly, far too calm.
?page pruitt | doorway | eerie | none | dee | Is that one of his, dear? In your hand? | Sweet, patient, looking at the paper.
?kit pruitt | doorway | eerie | none | dee | Is that one of his, dear? In your pocket? | Sweet, patient, looking at her pocket.
""", ask=('She’s been told to take whatever you found.', [('Hand it over.', 'hand'), ('“Not now. Come back later.”', 'later')]))
node('hand', 'bedroom', """
dee | cu | polite | palm | door | Of course, Mrs. Pruitt. Here you are. | Bright, professional, dying inside.
pruitt | med | touched | clasp | dee | Oh, what lovely manners.
- | binned | 2.6
marcus | cu | upset | shrug | dee | We came all the way up here for that! | Outraged whisper, arms out.
dee | cu | guilt | none | down | I know. It just came out. Eleven years, and it just comes out. | Small, angry with herself.
""", go='kid', fx=dict(page=0, kit=0))
node('later', 'bedroom', """
dee | cu | firm | palm | door | Not now, Mrs. Pruitt. Come back later. | Polite, firm, heart hammering.
pruitt | doorway | eerie2 | none | toby | Of course, dear. Later. And I'll do that boy while I'm at it. He's got a stain on him. | Sing-song, sweet, looking at Toby as if he were a carpet.
toby | cu | scared | none | dee | She means the apron. Right? She means the apron? | High, cracking, hopeful.
rosalind | cu | grim | none | dee | You heard what they do, Dee. They come back. | Quiet, dry, meaning it.
""", go='kid', fx=dict(op=1))
# ================================================================== 1.45. The little girl who will not drink it.
node('kid', 'nursery', """
- | underdoor | 3.6
- | nursery | 4.4
kid | cu | deadpan | book | dee | Shh. You'll make him lose his place.
dad | bedside | gentle | book | front | And the rabbit went home. And the rabbit went home.
kid | cu | deadpan | none | dee | It's been that page since yesterday. And their hands are cold. | Matter-of-fact, not scared, reporting it.
mom | med | gentle | glass | kid | Drink your water, Birdie, and say goodnight to the staff.
kid | cu | deadpan | none | dee | I don't. It tastes like pennies. I pour it in the plant. | A whisper, a secret, matter-of-fact.
?read dee | cu | realise | none | marcus | It's true. It's the water. She didn't drink it, and she's fine. | Hushed, certain now.
?!read dee | cu | realise | none | marcus | It's the water. They drank it, and she didn't. It's in the water! | Hushed, the whole thing falling into place.
mom | cu | eerie | glass | kid | All of it this time, darling. Mommy's watching. | Bright, stretched too thin, not blinking.
""", ask=('If Birdie stays, she’ll have to drink it.', [('Pick her up, and run.', 'snatch'), ('“The Kids’ Club is open!”', 'club'), ('Leave her with her parents.', 'leavekid')]), at=('1.45 am', 'Room 408', 'There’s a light on. That’s the family with the little girl'))
node('snatch', 'nursery', """
- | grabkid | 2.6
kid | cu | baffled | none | dee | I haven't got my shoes!
mom | med | offended | none | dee | That is our daughter.
dad | bedside | menace | book | front | We'll come and get her. | Soft, slow, tender, terrible.
""", go='drinks', fx=dict(kid=2))
node('club', 'nursery', """
dee | med | polite | welcome | mom | Good evening! The Kids' Club is open. It's drop-off only.
mom | cu | delighted | clasp | dee | Oh, how marvelous. Is there face painting?
dee | cu | polite | none | mom | There's everything. Pick-up is at six. | Bright, professional, making it up.
dad | bedside | gentle | book | dee | Six o'clock. We're never late. | Soft, slow, a promise.
kid | cu | baffled | none | marcus | Is there really a Kids' Club?
marcus | cu | deadpan | none | kid | Kid, you're looking at it.
""", go='drinks', fx=dict(kid=1))
node('leavekid', 'nursery', """
kid | cu | sad | glass | dee | Okay. Night night.
- | nightlight | 2.8
marcus | cu | guilt | none | dee | She's going to drink it. We just told her where it is, and we left. | Hushed, sick about it.
dee | cu | guilt | none | down | They're her parents. They asked us to go. | Small, hearing how it sounds.
""", go='drinks', fx=dict(left=1))
# ================================================================== 2.15. It is in the water. So who has been drinking it?
node('drinks', 'corridor', """
- | map_dine2 | 3.0
marcus | med | upset | shrug | dee | So who's been drinking the water? Come on. One of us has. | Low, scared, looking from face to face.
dee | cu | thinking | none | marcus | Not me. I've lived on cans from the machine since Tuesday. | Honest, tired, counting back.
marcus | cu | dry | none | dee | Beer. Only beer. Don't judge me. | Defensive, a bit proud.
toby | cu | guilt | wring | dee | Energy drinks. I've had, like, eleven. | Jittery, sheepish.
rosalind | cu | smug | glass | dee | Gin, darling. On the rocks. | Lazy, charming, the ice clinking.
marcus | cu | baffled | none | dee | Then it can't be any of us! | Exasperated, whispering.
?read toby | cu | scared | hidearm | dee | I have to tell you something. It isn't a burn. It's a bite. It was Chef, this morning. | Small, brave, terrified of the answer.
?read dee | cu | gentle | none | toby | Not by bite, Toby. It says so. | Gentle, steady.
?!read marcus | cu | worried | none | toby | He got bitten, though. Nobody else here got bitten. | Low, not quite looking at Toby.
?kid kid | cu | deadpan | none | rosalind | Your hands are cold. Like Mommy's.
?kid rosalind | cu | tender | glass | kid | It's the glass, sweetheart. | Soft, quick, a small smile.
vane | tannoy | gentle | none | front | To my four guests outside the kitchen. I have page two of the inspector's report. One of you is named on it. | Through a wall loudspeaker, velvety, enjoying himself.
vane | tannoy | gentle | none | front | I'm down in the spa. Do come and talk about it. | Through a wall loudspeaker, bored, charming.
dee | cu | firm | none | marcus | Page two. That's who's sick, and maybe how you stop it. We need that page. | Low, quick, decided.
toby | cu | uneasy | none | dee | The only way down to the spa is through the kitchen. Through Chef. | Swallowing hard.
""", go=[('kit', 'test'), ('', 'dinner')], at=('2.30 am', 'The back corridor', 'It’s in the water. So who has been drinking it?'))
# ================================================================== 3.15. Dinner. One of you has to eat it.
node('dinner', 'dining', """
- | dining | 3.8
chef | med | grand | welcome | dee | Sit! Sit! You are late, and my soup does not wait.
dee | cu | polite | none | chef | We're only passing through, Chef. We're going down to the spa. | Bright, careful.
chef | cu | proud | bucket | dee | Three days I boil it down! Water from our beautiful new spa! One of you eats. Then you may pass. | Booming, warm, proud, not a request.
- | allstand | 3.4
marcus | cu | scared | none | dee | They're all standing up. Dee, they're blocking the door. | Tiny rising whisper.
dee | cu | grim | none | marcus | Whoever eats that will have cold hands by six. They won't get through the roadblock. | Hushed, quick, laying it out.
?!ros rosalind | cu | dry | none | dee | I'll have it, darling. I'm old. I've eaten worse. | Dry, light, a shade too easy.
?ros rosalind | cu | dry | none | dee | Give it to me, darling. It can't make me any sicker. | Dry, brave.
""", ask=('One of you has to eat the soup, and get sick. Who?', [('Rosalind. She offered.', 'eat_r'), ('Marcus. He’s starving.', 'eat_m'), ('Toby. He owes Chef an apology.', 'eat_t'), ('You. Dee eats it herself.', 'eat_d')]), at=('3.15 am', 'The dining room', 'Vane has page two, down in the spa. The kitchen is the only way'))
node('eat_r', 'dining', """
rosalind | med | dry | tray | chef | Well, it's hot. I'll say that for it. | Between spoonfuls, unbothered.
- | spoon_r | 2.8
?!ros marcus | cu | baffled | none | dee | She didn't even blink. | Whispering, uneasy.
chef | cu | touched | clasp | rosalind | Signora has had this before! | Booming, delighted, fond.
?!ros rosalind | cu | uneasy | none | dee | He says that to all the girls. | Quick, dry, not quite meeting her eyes.
""", go='tospa', fx=dict(fed=1))
node('eat_m', 'dining', """
marcus | cu | upset | none | rosalind | Why me? | Plaintive.
rosalind | cu | dry | none | marcus | You're the biggest, dear. It'll take the longest.
- | spoon1 | 3.0
marcus | cu | bliss | none | front | Why is it so good? Why is it so good?
marcus | cu | sad | palm | dee | My hands are cold, Dee. That was quick. That was really quick. | Small, trying to smile.
""", go='tospa', fx=dict(mcold=1))
node('eat_t', 'dining', """
toby | cu | scared | none | chef | Chef? About this morning. I shouldn't have said salt. | Tiny, brave, voice cracking.
chef | cu | menace | none | toby | Then taste it again. | Very quiet, very deep.
- | spoon_t | 3.0
toby | cu | sad | palm | dee | It's really good. My hands are cold. Is that it? Is that me done? | Trying not to cry.
rosalind | cu | grim | none | dee | He's nineteen, Dee. | Very quiet, all the purr gone.
""", go='tospa', fx=dict(tcold=1))
node('eat_d', 'dining', """
dee | med | firm | none | chef | I'll do it. It's my desk. They're my guests. | Steady, frightened, deciding.
- | spoon_d | 3.0
dee | cu | bliss | none | front | Oh, that's... that's actually wonderful.
dee | cu | sad | palm | down | My hands are cold.
marcus | cu | shock | none | dee | You were supposed to be the one who gets us out. | Barely a voice.
""", go='tospa', fx=dict(dcold=1))
# ================================================================== 4.15. Vane.
node('tospa', 'corridor', """
- | map_spa | 3.0
- | steamwalk | 3.6
dee | cu | uneasy | none | rosalind | Can you smell that? It smells like pennies. | Hushed, stopping.
""", go='spa', at=('4.15 am', 'The basement', ''))
node('spa', 'spa', """
- | spa | 3.8
vane | med | bored | drink | dee | Dee. You've left the front desk unattended.
dee | cu | angry | none | vane | You had him put to bed. The inspector. | Low, shaking, finally saying it.
vane | cu | bored | none | dee | He wouldn't take the money. So I told housekeeping he'd spilt something. | Mild, faintly regretful, as if about a stain.
dee | cu | angry | none | vane | There are two hundred people up there! | Raw, loud for the first time tonight.
vane | cu | smug | none | dee | Two hundred staff, and not one has asked to be paid. The bottles went out on Thursday. Forty cities. Miami first. | Smooth, warming to it, proud.
vane | med | smug | read | dee | Page two. It says who. It says how long it lasts. | Lazy, holding a sheet of paper over the pool.
?have vane | cu | sly | reach | dee | I'll read you the name. You give me what you took from 412. | Charming, a shopkeeper.
?!have&&!used vane | cu | sly | none | dee | And you've nothing left to give me. You handed it to the cleaner. You do say yes beautifully. I could use that. | Charming, amused, meaning it kindly.
?used vane | cu | sly | none | dee | And you've nothing left to give me. You used it on your friends. That's cold, Dee. I could use that. | Charming, amused, meaning it kindly.
""", ask=('Vane has page two. One of your names is on it.', [('Trade him what you took, for the name.', 'trade', 'have'), ('Marcus, take it off him!', 'grab'), ('“Keep it. We’re leaving.”', 'walk'), ('“What’s the job?”', 'job', '!have')]), at=('4.30 am', 'The spa', 'Find out what page two says'))
node('trade', 'spa', """
- | swap | 2.8
vane | cu | bored | read | rosalind | "Rosalind Marsh." There. | Reading it out like a bill.
rosalind | cu | sad | none | dee | Well. That's my name. | Quiet, dry, the bottom falling out of it.
vane | med | smug | none | dee | And this goes in the pool. Do mind the stairs. You've kept some people waiting. | Lazy, letting go of the paper.
- | inkrun | 2.6
rosalind | cu | sad | glass | dee | It was in the ice, darling. I never drank the water. It was in the ice. | Very quiet, looking into her glass.
?hal==1 dee | cu | shock | none | rosalind | You gave Mister Halloran your glass. | Horrified whisper.
?hal==1 rosalind | cu | guilt | none | down | I know. I've been thinking of it all night. | Broken, tiny.
dee | cu | sad | hush | rosalind | How long have you known? | Gentle.
rosalind | cu | sad | none | dee | Since the lift. I was hoping I was only old. | A small laugh that doesn't work.
""", go='back', fx=dict(page=0, kit=0, ros=1, traded=1))
node('grab', 'spa', """
rosalind | cu | firm | point:right | marcus | Now, honey!
- | tackle | 3.6
vane | pool | panic | none | front | Not the water! Not in the... not the water!
marcus | pool | shock | none | dee | I swallowed some. Dee. I swallowed some. | Coughing, eyes huge.
- | reachin | 3.0
dee | cu | focused | read | page | "Three days without the water, and it wears off." It wears off! They're not dying. They're only sick! | Reading wet paper, faster and faster, joy breaking through.
marcus | med | scared | none | dee | And the name? Dee, whose name is it? | Dripping, teeth chattering.
dee | cu | sad | read | page | It's run. The ink's all run. | Flat, turning the page to the light.
pruitt | doorway | eerie | none | vane | Mister Vane. You've spilt something. | Sing-song, sweet, patient.
vane | pool | terror | none | front | No. No, Mrs. Pruitt. Go away. I said no! | The charm all gone.
""", go='back', fx=dict(know=1, mcold=1, vane=0))
node('walk', 'spa', """
dee | cu | firm | none | vane | Keep it. We're leaving. | Steady, turning away.
?!ros vane | cu | bored | drink | dee | Then you'll never know which one of you it is. | Mild, sipping.
?ros vane | cu | bored | drink | dee | Then you'll never know how it ends. | Mild, sipping.
marcus | cu | upset | none | dee | That's it? We came all the way down here for that? | Outraged whisper.
?page dee | cu | firm | none | marcus | We've still got page one. It's more than anybody else has got. | Low, holding on to it.
?!page dee | cu | grim | none | marcus | I'm not giving that man one more thing. | Low, final.
vane | med | smug | none | dee | Do mind the stairs, Dee. You've kept some people waiting. | Lazy, enjoying it.
""", go='back')
node('job', 'spa', """
dee | cu | thinking | none | vane | What's the job? | Quiet, ashamed to be asking.
vane | med | smug | reach | dee | Miami. The front desk. There's a boat, and it has one seat. | Smooth, generous.
marcus | cu | shock | none | dee | Dee? You're not. Dee. | Tiny, not believing it.
dee | cu | guilt | none | down | What happens to them? | Barely a voice.
vane | cu | bored | none | dee | They'll be looked after. | Mild, final.
dee | cu | haunted | none | down | Okay. | One small word.
""", go='miami', fx=dict(dead=1))
node('miami', 'lobbydawn', """
- | may | 4.0
dee | med | polite | welcome | visitor | Good morning! Welcome to the Belvedere Miami. | Bright, perfect, empty.
visitor | med | delighted | none | dee | We've come for the spa. Is the water really that good? | A cheerful ordinary holidaymaker.
dee | cu | polite | none | visitor | Nobody's ever complained. | Bright, perfect, empty.
visitor | cu | baffled | none | dee | And what's in it? | Idle, friendly.
dee | cu | haunted | none | front | I don't ask. I just do my job. | The smile holding, nothing behind it.
- | glassin | 4.0
""", end='promo', at=('The first of May', 'Belvedere Miami', ''))
# ================================================================== 5.10. The back stairs. Everybody you said no to.
node('back', 'corridor', """
- | map_back | 3.0
- | backstairs | 3.6
""", go=[('od', 'st_d'), ('op&&have', 'st_p'), ('op', 'st_t'), ('', 'cold')], fx=dict(late=1), at=('5.10 am', 'The back stairs', 'Get back up to the front desk'))
node('st_d', 'corridor', """
dennis | med | tender | reach | marcus | You look tired, sir. I said I'd come back. | Kind, soft, certain.
- | carried | 3.4
marcus | upside | panic | none | dee | He's got me! Dee, he's really strong! Give him the case! | Upside down, winded, terrified.
dennis | cu | polite | none | dee | One or the other, miss. I don't mind which. | Patient, elderly English manners.
?know dee | cu | thinking | none | marcus | Three days, and it wears off. But we can't sit out three days with nothing to drink. | Low, fast, torn.
""", ask=('You told Dennis no. He’ll carry the water, or he’ll carry Marcus.', [('Give him the water.', 'd_bag'), ('Keep the water. He takes Marcus.', 'd_marcus')]))
node('d_bag', 'corridor', """
- | givecase | 1.8
dennis | med | touched | hugcase | dee | Thank you, miss. That's all I wanted. | Lit up, grateful.
marcus | cu | relief | clutch | dee | You gave up the water for me. | Shaky, moved, trying to make it a joke and failing.
dee | cu | dry | none | marcus | Don't make me regret it. | Dry, fond, tired.
""", go=[('op&&have', 'st_p'), ('op', 'st_t'), ('', 'cold')], fx=dict(bag=0, od=0))
node('d_marcus', 'corridor', """
marcus | cu | shock | none | dee | Dee? Dee, you're supposed to say something! | Voice breaking, being carried away.
- | led | 3.6
?know dee | cu | sad | none | front | Three days, Marcus! It wears off! I'm coming back for you! | Shouted down a stairwell, cracking.
?!know dee | cu | guilt | none | down | I'm sorry. I'm so sorry. | Barely a voice.
rosalind | cu | grim | none | dee | He heard you, dear. | Quiet.
""", go=[('op&&have', 'st_p'), ('op', 'st_t'), ('', 'cold')], fx=dict(marcus=0, mc=1, od=0))
node('st_p', 'corridor', """
pruitt | doorway | eerie2 | none | dee | It's later, dear.
pruitt | med | eerie | clasp | dee | I'll have what you took from 412. Or I'll have the boy. I can't go back with nothing. | Sing-song, sweet, reasonable.
toby | cu | scared | none | dee | Dee? | One small word.
?page&&know dee | cu | thinking | read | page | This is the only proof there is. Without it, they burn two hundred people. | Low, fast, torn.
?page&&!know dee | cu | thinking | read | page | This is the only proof of what's in that water. | Low, fast, torn.
?kit dee | cu | thinking | none | down | This is the only way to know who's sick. | Low, fast, torn.
""", ask=('You told Mrs. Pruitt “later.” It’s later.', [('Give her what you took from 412.', 'p_give'), ('Keep it. She takes Toby.', 'p_toby')]))
node('p_give', 'corridor', """
- | binned2 | 2.6
pruitt | med | touched | clasp | dee | There's a good girl. I'll have it all burned by morning. | Fond, sing-song.
toby | cu | touched | none | dee | You could have let her take me. | Hushed, amazed.
dee | cu | gentle | none | toby | No. I couldn't. | Gentle, sure.
""", go='cold', fx=dict(page=0, kit=0, op=0))
node('p_toby', 'corridor', """
toby | cu | sad | none | dee | You're coming back, though. Right? Dee?
- | led | 3.6
rosalind | cu | grim | none | dee | You didn't answer him.
?know dee | cu | firm | none | front | Three days. Three days, and I'll get him back. | Shaking, making herself believe it.
?!know dee | cu | guilt | none | down | I know.
""", go='cold', fx=dict(toby=0, tc=1, op=0))
node('st_t', 'corridor', """
pruitt | doorway | eerie2 | none | dee | It's later, dear.
pruitt | med | eerie | clasp | dee | I'll have what you took from 412. | Sing-song, sweet, holding out her hand.
?used dee | cu | scared | palm | pruitt | I haven't got it. We used it. It's gone. | Quick, frightened, seeing it coming.
?traded dee | cu | scared | palm | pruitt | I haven't got it. I gave it to Mister Vane. | Quick, frightened, seeing it coming.
pruitt | cu | eerie2 | none | toby | Then I'll do the boy, dear. I can't go back with nothing. | Sweet, sorry, unstoppable.
toby | cu | sad | none | dee | You're coming back, though. Right? Dee?
- | led | 3.6
?traded dee | cu | guilt | none | down | I traded him. I traded him for a name. | Barely a voice.
?used rosalind | cu | grim | none | dee | You didn't answer him.
?used dee | cu | guilt | none | down | I know.
""", go='cold', fx=dict(toby=0, tc=1, op=0))
# ================================================================== 5.30. Who?
node('cold', 'corridor', '', go=[('ros', 'up'), ('dcold', 'c_dee'), ('fed', 'c_fed'), ('kit', 'test'), ('', 'who')])
node('c_dee', 'corridor', """
dee | med | sad | palm | rosalind | Look at them. They're like ice. I can't drive you out. | Quiet, holding up her own hands.
rosalind | cu | tender | reach | dee | Give me one, dear. There. Same as mine. | Very gentle, taking her hand.
dee | cu | realise | none | rosalind | It was you. | A breath.
rosalind | cu | sad | none | dee | It was in the ice, darling. I didn't like to say. But I won't have you sitting there on your own. | Warm, ashamed, dry.
""", go='up', at=('5.30 am', 'The back stairs', ''), fx=dict(ros=1))
node('c_fed', 'corridor', """
rosalind | med | eerie | cards | front | Sit down, sweetheart. You're losing at cards to a woman of seventy-one.
dee | cu | worried | none | rosalind | You said that already. Hours ago.
rosalindx | cu | eerie | cards | front | Sit down, sweetheart. You're losing at cards to a woman of seventy-one.
dee | cu | realise | none | rosalind | It was you. It was always you. That's why you offered. | Hushed, heartbroken.
rosalindx | cu | gentle | none | front | More ice, darling. | Sweet, hollow, a long way off.
dee | cu | sad | none | down | It was in the ice. And we gave her another three helpings. | Barely a voice.
""", go='up', at=('5.30 am', 'The back stairs', ''), fx=dict(ros=3))
node('test', 'corridor', """
dee | med | firm | sample | front | One test. One drop of blood. We'd better pick the right person. | Low, steady, holding up a small glass tube.
?!late rosalind | cu | dry | glass | dee | I'd save it, dear. Vane might want it. | Light, a little too quick.
""", ask=('One test. Who takes it?', [('Rosalind.', 't_ros'), ('Marcus.', 't_marcus', 'marcus&&!mcold'), ('Toby.', 't_toby', 'toby&&!tcold'), ('Save it for later.', 'save')]))
node('save', 'corridor', """
dee | cu | firm | none | front | Not yet. Not until we're sure. | Steady, putting it away.
""", go=[('late', 'who'), ('', 'dinner')])
node('t_ros', 'corridor', """
rosalind | cu | sad | palm | dee | You're a good card player after all. | Quiet, holding out a hand.
- | testblack | 3.0
""", go='reveal', fx=dict(kit=0, used=1))
node('t_marcus', 'corridor', """
marcus | cu | scared | palm | dee | Ow! Well? What is it? What color is it? | Fast, terrified.
- | testclear | 3.0
dee | cu | relief | none | marcus | Clear. You're fine. | Letting out a breath.
?toby marcus | cu | grim | none | toby | So it's one of you two. | Slow, turning round.
?!toby marcus | cu | grim | none | rosalind | So it's... Rosalind? | Slow, turning round.
""", go=[('late', 'who'), ('', 'dinner')], fx=dict(kit=0, used=1, cm=1))
node('t_toby', 'corridor', """
toby | cu | scared | palm | dee | It's going to be black. I know it's going to be black. | Eyes shut tight.
- | testclear | 3.0
dee | cu | relief | none | toby | It's clear, Toby. It was only ever a bite. | Gentle, relieved.
toby | cu | relief | none | dee | I'm okay? I'm okay! | Half laughing, half crying.
""", go=[('late', 'who'), ('', 'dinner')], fx=dict(kit=0, used=1, ct=1))
node('who', 'corridor', """
dee | med | firm | none | front | He tested us on Wednesday. So one of us was sick before tonight. And they still haven't said so. | Low, steady, looking from face to face.
?marcus&&!mcold&&!cm marcus | cu | upset | palm | dee | Don't look at me! I've had beer! I've only had beer! | Too loud, scared.
?mcold&&marcus marcus | cu | sad | none | dee | Mine are cold because of tonight. You saw it happen. | Quiet, honest.
?tcold&&toby toby | cu | sad | palm | dee | Mine are from the soup. They were warm before. I swear they were warm. | Quiet, shaky.
?toby&&!tcold&&!ct toby | cu | guilt | hidearm | dee | It's me, isn't it? It's got to be me.
rosalind | cu | smug | cards | marcus | Sit down, sweetheart. You're losing at cards to a woman of seventy-one.
dee | cu | worried | none | rosalind | You said that already. Hours ago.
rosalind | cu | uneasy | glass | dee | Did I?
""", ask=('If a sick person gets in the van, nobody gets through. Who is it?', [('It’s Rosalind.', 'reveal'), ('It’s Toby. He was bitten.', 'blame_t', 'toby&&!tcold&&!ct'), ('It’s Marcus. He’s shaking.', 'blame_m', 'marcus&&!mcold&&!cm'), ('Nobody. We all go together.', 'none')]), at=('5.35 am', 'The back stairs', 'One of you is sick. Work out who'))
node('reveal', 'corridor', """
dee | cu | gentle | reach | rosalind | Rosalind. Give me your hand.
- | coldhand | 3.0
rosalind | cu | sad | glass | dee | Like ice, aren't they? That's where it was, darling. It was in the ice.
?marcus marcus | cu | realise | none | rosalind | Gin. On the rocks. Oh, no. | Slow, dreadful.
?hal==1 dee | cu | shock | none | rosalind | You gave Mister Halloran your glass. | Horrified whisper.
?hal==1 rosalind | cu | guilt | none | down | I know. I've been thinking of it all night. | Broken, tiny.
rosalind | cu | sad | none | dee | I've known since the lift. I was hoping I was only old. | A small laugh that doesn't work.
rosalind | cu | firm | none | dee | I'm not getting in that van. But you've two hundred people up there, and nobody on the desk. | Pulling herself together, chin up, deciding.
""", go=[('late', 'up'), ('', 'dinner')], fx=dict(ros=1))
node('blame_t', 'corridor', """
dee | cu | guilt | palm | toby | You can't get in the van, Toby. I'm sorry.
toby | cu | sad | none | dee | No. I get it. I'd probably leave me too.
rosalind | cu | grim | none | dee | Dee. Don't.
toby | cu | sad | none | dee | Will you tell my mom I washed my hands?
- | stayed | 3.6
""", go='up', fx=dict(toby=0, tc=2))
node('blame_m', 'corridor', """
dee | cu | guilt | palm | marcus | You can't get in the van, Marcus. I'm sorry. | Quiet, not able to look at him.
marcus | cu | shock | palm | dee | I'm shaking because I'm scared! Everybody's scared! | Cracking, holding out both hands.
rosalind | cu | grim | none | dee | Dee. Don't.
marcus | cu | sad | none | dee | I'd have waited for you. | Very quiet.
- | stayed_m | 3.6
""", go='up', fx=dict(marcus=0, mc=2))
node('none', 'corridor', """
dee | cu | firm | none | front | We came down here together. We leave together.
rosalind | cu | touched | none | dee | That's very kind of you, Dee.
rosalind | cu | eerie | none | front | That's very kind of you, Dee.
dee | cu | uneasy | none | rosalind | You're welcome. Again. | Slow, not liking it.
""", go='up')
node('up', 'corridor', """
- | map_up | 2.6
?!marcus&&!toby - | lobbylight | 3.4
?marcus&&!toby - | lobbylight_m | 3.4
?!marcus&&toby - | lobbylight_t | 3.4
?marcus&&toby - | lobbylight_mt | 3.4
""", go=[('kid==1', 'six'), ('kid==2', 'six'), ('', 'last')])
# ================================================================== 5.50. They have come for Birdie.
node('six', 'lobbydawn', """
- | parents | 3.8
?kid==1 mom | med | polite | clasp | dee | We're here for our daughter.
?kid==1 dad | med | gentle | book | dee | We didn't want to be late.
?kid==2 mom | med | offended | none | dee | You took our daughter. | Quiet, dreadful, still smiling.
?kid==2 dad | med | menace | book | dee | We said we'd come and get her. | Soft, slow, terrible.
kid | cu | sad | none | mom | Mommy?
mom | cu | eerie | glass | kid | You haven't had your water, darling. | Bright, stretched too thin, holding out a cloudy glass.
- | allturn | 3.0
dee | cu | scared | hush | kid | They've all stopped to look. All two hundred. | Barely moving her lips.
""", ask=('Birdie’s parents want her back, and they want her to drink her water.', [('Let her finish the story for them.', 'bye', 'kid==1'), ('Give her a bottle of the clean water.', 'clean', 'bag'), ('Give her back.', 'giveback'), ('“No. She’s staying with us.”', 'refuse')]), at=('5.50 am', 'The front desk', ''))
node('bye', 'lobbydawn', """
dee | cu | gentle | none | kid | You're right on time. She's just finishing the story. | Bright, soft, an idea arriving.
kid | cu | gentle | book | dad | You're still on the same page, Daddy.
dad | cu | gentle | book | kid | And the rabbit went home.
kid | cu | gentle | book | dad | It says "the end," Daddy. You can stop now.
dad | cu | relief | none | front | The end.
mom | med | gentle | none | dad | Look at the time. We should all be in bed.
- | sitdown | 3.4
dee | cu | touched | none | front | They finished. They finished, and they stopped.
""", go='last', fx=dict(kid=3))
node('clean', 'lobbydawn', """
dee | cu | thinking | none | front | They only want her to drink some water. They never said whose. | Hushed, quick, working it out.
- | cleanglass | 3.4
kid | cu | relief | glass | mom | It doesn't taste of anything! | Surprised, delighted.
mom | med | gentle | clasp | kid | All of it. There's my good girl. | Warm, satisfied, something in her letting go.
dad | cu | relief | none | front | The end.
- | sitdown | 3.4
""", go='last', fx=dict(kid=3))
node('giveback', 'lobbydawn', """
dee | cu | guilt | none | kid | Go on, honey. Go with your mom. | Barely holding it.
kid | cu | sad | none | dee | But I'll have to drink it. | Small, clear, not a complaint.
mom | med | delighted | clasp | kid | There's my girl. All of it this time. | Bright, stretched too thin.
- | takenback | 3.4
""", go='last', fx=dict(kid=4))
node('refuse', 'lobbydawn', """
dee | cu | firm | palm | mom | No. She's staying with us.
mom | med | fury | none | dee | That is our daughter.
- | crowdin | 4.0
kid | cu | deadpan | none | dee | You're not supposed to say no to them. | Small, matter-of-fact, sorry for her.
mom | cu | tender | glass | dee | You're overwrought. You all need an early night. | Bright, tender, unstoppable.
- | allhands | 5.0
""", go='latemon', fx=dict(dead=2))
node('latemon', 'nursery', """
- | tuckedin | 5.0
dad | bedside | gentle | book | front | And the rabbit went home. And the rabbit went home.
kid | cu | deadpan | none | dee | You don't have to listen. You only have to stay. | Kind, matter-of-fact, giving advice.
mom | med | gentle | glass | front | Drink your water, darlings. All of you. | Bright, loving, hollow.
- | lampout | 4.0
""", end='late', at=('That night, and every night', 'Room 408', ''))
# ================================================================== 5.55. The front desk. Everything you kept, and everybody you lost.
node('last', 'lobbydawn', """
- | queue | 4.0
dee | med | haunted | none | front | They've got their bags. They're queuing. They all want to go home. | Hushed, the size of it landing.
?mc==1 marcus | upside | upset | none | dee | Dee? He won't put me down. | Upside down over a shoulder, exhausted.
?tc==1 toby | cu | sad | none | dee | She scrubbed me, Dee. I'm so clean it hurts. | Small, pink, wrapped in towels.
?left kid | cu | sad | glass | dee | I drank it all, like Mommy said. | Tiny, obedient, hoping it was right.
?mcold&&marcus marcus | cu | sad | palm | dee | I'm not getting in, am I? Feel that. Go on. Feel it. | Quiet, brave, holding out a hand.
?tcold&&toby toby | cu | sad | none | dee | I'll stay. I'd only get you all stopped. | Small, brave.
?ros==1 rosalind | med | firm | cards | dee | I'll take the desk, darling. I always wanted a full house. | Dry, chin up, shuffling.
?ros==3 rosalindx | med | eerie | cards | front | Who's first, please? | Sweet, hollow, behind the front desk.
?dcold dee | cu | sad | palm | down | And I'm the one with cold hands. | Quiet, almost amused.
?page&&know dee | cu | firm | read | marcus | I've got page one. I know what page two said. That's enough to stop them burning it. | Low, fierce, certain.
?page&&!know dee | cu | worried | read | down | This proves it's the water. It doesn't say if they get better. | Low, worried, turning the page over.
?!page&&know dee | cu | worried | none | down | It wears off. I know it does. But I can't prove it. There's nothing left on paper. | Low, desperate.
?!page&&!know dee | cu | grim | none | down | I've got nothing to show them. They'll burn it. | Flat, sick.
?know&&hal==1 dee | cu | thinking | none | down | If we still had the radio, I could tell them to wait three days. | Low, frustrated.
?know&&hal!=1&&bag dee | cu | thinking | none | front | Three days. We've still got the radio, and we've still got the water. | Slow, an idea arriving.
?know&&hal!=1&&!bag dee | cu | thinking | none | front | Three days. We've got the radio. We haven't got anything to drink. | Slow, doubtful.
""", ask=('Six o’clock. The road is open.', [('Drive out.', 'go', '!dcold'), ('Give them the keys, and stay behind.', 'send', 'dcold&&driver'), ('Sit down with Rosalind, and wait.', 'wait', 'dcold&&!driver'), ('Take everybody with you. All two hundred.', 'desk'), ('Lock the doors and stay, until it wears off.', 'stay', 'know&&hal!=1')]), at=('5.55 am, Saturday', 'The front desk', 'The road opens at six. They burn the hotel at first light'))
# ------------------------------------------------------------------ driving out: past Mr. Halloran, however you left him
node('go', 'lobbydawn', """
?!mout&&!tout - | rundoor | 2.8
?mout&&!tout - | rundoor_m | 2.8
?!mout&&tout - | rundoor_t | 2.8
?mout&&tout - | rundoor_mt | 2.8
""", go=[('hal==1', 'paid'), ('hal==2', 'check'), ('stayer', 'waited'), ('', 'locked')])
node('paid', 'lobbydawn', """
guest | garydoor | eerie | reach | halloran | May I park your car, sir? | Polite, hollow, patient. He has been waiting all night.
halloran | med | firm | none | dee | He's come back for me. I said he would. | Calm, an old man who has decided.
dee | cu | firm | none | halloran | Get in the van, Mister Halloran. | Urgent, pleading.
halloran | cu | sad | palm | dee | My hands never did warm up, Dee. It was a kind thought, that drink. | Gentle, no blame in it.
halloran | cu | tender | none | dee | Twenty-two Christmases you've held that door for me. Let me get this one.
- | holddoor | 4.2
""", go='away', fx=dict(hal=4))
node('check', 'lobbydawn', """
halloranx | med | eerie | none | dee | Morning, Dee. I've got the door.
halloranx | cu | sad | palm | dee | Gary's put me on it all night. And I heard your radio, through the glass. So I'll have to see everybody's hands, sweetheart. You'd ask. | Shivering, kind, hurt, blocking the way.
""", go=[('ros', 'pass'), ('', 'caught')])
node('pass', 'lobbydawn', """
- | handsout | 3.2
halloranx | cu | gentle | none | dee | All warm. Mind the step. | Shivering, kind, a doorman.
dee | cu | guilt | none | halloran | You were only cold, Mister Halloran. I'm sorry. | Barely a voice.
halloranx | cu | gentle | palm | dee | I'm not going anywhere now. Not with these. Merry Christmas, Dee. | Gentle, shivering, showing blue hands.
""", go='away')
node('caught', 'lobbydawn', """
- | handsout | 3.2
halloranx | cu | sad | none | rosalind | Not this one, Dee. This one's as cold as me. | Shivering, sorry, holding a hand.
rosalind | cu | sad | none | dee | It was in the ice, darling. I kept meaning to say. | Very quiet, not looking up.
dee | cu | shock | none | rosalind | You'd have got us all stopped. | Hurt, not angry.
rosalind | cu | sad | none | dee | I know. I didn't want to be on my own. Go on, now. Go. | Small, plain, the first thing she has said all night without a joke.
""", go=[('tc==2', 'back_t'), ('mc==2', 'back_m'), ('', 'away')], fx=dict(ros=2))
node('back_t', 'lobbydawn', """
dee | cu | shock | none | front | It was never Toby. Toby! Toby, run! | A gasp, then a shout.
- | runs_t | 3.4
toby | cu | relief | none | dee | You came back for me. | Out of breath, astonished.
""", go='away', fx=dict(toby=1, tc=0))
node('back_m', 'lobbydawn', """
dee | cu | shock | none | front | It was never Marcus. Marcus! Marcus, run! | A gasp, then a shout.
- | runs_m | 3.4
marcus | cu | relief | none | dee | I told you! Beer! I only had beer! | Out of breath, nearly crying.
""", go='away', fx=dict(marcus=1, mc=0))
node('waited', 'lobbydawn', """
halloranx | cu | sad | none | dee | The lights were off, Dee. I thought nobody was home. | Shivering, hurt, holding the front door shut.
halloranx | cu | sad | palm | dee | Gary put me on this door. I'm not to open it until somebody takes over. I've been out here all night. | Shivering, exhausted, quite reasonable.
?ros==1 rosalind | cu | tender | none | halloran | I'll take over, dear. Come and sit down. Do you play cards? | Warm, dry, taking his arm.
?ros==3 rosalindx | cu | gentle | cards | halloran | Sit down, sweetheart. You're losing at cards to a woman of seventy-one.
?!ros&&mcold&&marcus marcus | cu | sad | none | halloran | I'll do it, man. I'm staying anyway. | Quiet, kind.
?!ros&&!m_waits toby | cu | sad | none | halloran | I'll do it, sir. I'm staying anyway. | Quiet, kind.
- | dooropens | 3.0
""", go='away')
node('locked', 'lobbydawn', """
halloranx | cu | sad | none | dee | The lights were off, Dee. I thought nobody was home. | Shivering, hurt, holding the front door shut.
halloranx | cu | sad | palm | dee | Gary put me on this door. I'm not to open it until somebody takes over. I've been out here all night. | Shivering, exhausted, quite reasonable.
dee | cu | scared | none | front | He won't let go. If one of us doesn't take that door, none of us gets out of it. | Hushed, looking back at the crowd.
""", ask=('You left Mr. Halloran out there. Somebody has to take his place.', [('Rosalind stays.', 'w_ros'), ('Toby stays.', 'w_toby', 'toby'), ('Marcus stays.', 'w_marcus', 'marcus'), ('Nobody. Push past him.', 'push')]))
node('w_ros', 'lobbydawn', """
rosalind | cu | tender | none | dee | That's all right, dear. I wasn't going to get far, with these. | Warm, holding up her hands.
dee | cu | realise | none | rosalind | They're like ice. It was you. | A breath.
rosalind | cu | dry | none | halloran | Do you play cards, Mister Halloran? | Light, brave.
- | dooropens | 3.0
""", go='away', fx=dict(ros=2))
node('w_toby', 'lobbydawn', """
toby | cu | sad | none | dee | Okay. I'll do the door. You'll send somebody, though? | Small, brave, trusting.
- | dooropens | 3.0
""", go='away', fx=dict(toby=0, tc=3))
node('w_marcus', 'lobbydawn', """
marcus | cu | sad | none | dee | Fine. I'll do the door. I was never even a guest. | Shaky, brave, nearly a joke.
- | dooropens | 3.0
""", go='away', fx=dict(marcus=0, mc=3))
node('push', 'lobbydawn', """
dee | cu | firm | none | halloran | Let go of the door, Mister Halloran. | Hard, frightened.
halloranx | cu | sad | none | dee | No, sweetheart. | Very gentle.
- | crowdin | 4.0
""", go='homeout', fx=dict(dead=3))
node('homeout', 'lobbydark', """
- | shutout | 4.0
dee | glass | terror | bang | front | They're coming! They're coming to burn it! We're still in here! | Screaming, both hands on the glass.
halloranx | cu | eerie | none | front | Lights off, sweetheart. Nobody's home. | Kind, hollow, looking in at her.
- | takenout | 4.0
- | cardmat | 4.0
""", end='home', at=('First light', 'The front door', ''))
# ================================================================== 6.05. The road.
node('away', 'van', '', go=[('!ros&&wrong', 'gate'), ('!ros', 'drive'), ('page&&know', 'cure'), ('alone', 'alone'), ('page', 'burn'), ('', 'open_')])
node('drive', 'van', """
?mout marcus | van | joy | up | dee | We did it! We're out! We're actually out!
dee | vancu | relief | none | front | It's over. We're out. It's over.
rosalind | vancu | eerie | none | front | Sit down, sweetheart. You're losing at cards to a woman of seventy-one.
dee | vancu | realise | none | rosalind | Rosalind?
rosalind | vancu | tender | reach | dee | You look tired, sweetheart. Let me drive.
dee | vancu | terror | none | rosalind | No! | One word, far too late.
- | swerve | 3.0
""", go='arrive', at=('6.05 am', 'The road', ''), fx=dict(dead=4))
node('arrive', 'vanout', """
- | arrive | 5.0
guest | med | polite | bow | dee | Welcome back, madam. We kept your key. | Hollow, courteous, holding the door of the van.
rosalindx | arrivecu | eerie | none | front | I only popped out for some ice. | Bright, sweet, hollow.
- | firstlight | 5.0
""", end='drive', at=('6.40 am', 'The Belvedere Grand', ''))
node('gate', 'van', """
coast | torch | firm | none | front | Stop the van! Put your hands out where we can feel them!
dee | vancu | relief | palm | front | It's all right. We left the sick one behind. | Breathless, sure of it.
coast | torch | grim | none | front | This one's cold. The old lady. | Flat, stepping back.
dee | vancu | shock | none | rosalind | Rosalind? | A breath.
rosalind | vancu | sad | none | dee | It was in the ice. I kept meaning to say. | Quiet, ashamed.
?tc==2 dee | vancu | guilt | none | front | We left Toby behind for that. | Barely a voice.
?mc==2 dee | vancu | guilt | none | front | We left Marcus behind for that. | Barely a voice.
coast | torch | grim | none | front | I'm sorry, ma'am. Nobody in that car gets through. | Hating it, final.
""", go='tide', at=('6.10 am', 'The roadblock', ''), fx=dict(dead=5))
node('tide', 'vanout', """
- | tidein | 5.0
rosalind | vancu | gentle | cards | dee | Well. I'll deal. | Dry, tender, nothing else to be done.
- | cardsfloat | 5.0
""", end='gate', at=('7.30 am', 'Halfway home', ''))
node('cure', 'van', """
coast | torch | firm | none | front | Hands. Out of the window. All of them. | Firm, tense, behind a bright light.
- | handsfelt | 3.2
?!alone coast | torch | relief | none | front | Warm. They're all warm! Have you got it? | Letting out a breath.
?alone coast | torch | worried | none | front | Warm. Just you? Have you got it? | Letting out a breath, then looking past her.
dee | vancu | firm | read | front | It's in the water. Page one says so, and he signed it. Three days without it, and it wears off. | Clear, fast, making somebody listen.
coast | torch | grim | none | front | This is only page one. How do I know the rest is true? | Wanting to believe it.
dee | vancu | firm | none | front | Because I read it. I carried an envelope up those stairs for the man who killed him, and I never asked. I'm asking now. Give them three days. | Shaking, certain, the bravest thing she has ever said.
coast | torch | firm | none | front | Nobody burns anything! You hear me? Turn off their water!
- | threedays | 5.0
guestw | med | baffled | none | front | Excuse me. Why am I in a bathrobe?
?!marcus marcus | awake | baffled | none | dee | Three days, she said. I counted. You came back. | Croaky, blinking, amazed.
?mcold&&marcus marcus | awake | baffled | none | dee | My hands are warm. Dee! Feel them! They're warm! | Croaky, blinking, delighted.
?!toby toby | awake | touched | none | dee | You came back. | Croaky, small, amazed.
rosalind | awake | dry | none | dee | Three days, and nobody's brought me a drink. I must be alive.
""", go='fin_cure', at=('6.15 am', 'The roadblock', ''), fx=dict(world=1))
node('fin_cure', 'home', """
- | snowlight | 4.0
halloran | card | gentle | none | front | Merry Christmas, Dee. Come in out of the cold, whenever you like. | Warm old voice, reading his own card.
?kid&&!left kid | card | delighted | none | front | Daddy reads all the pages now. He does the voices.
?left kid | card | deadpan | none | front | Dear hotel lady. I'm better now. Why did you leave me there?
- | warmdoor | 6.4
rosalind | med | smug | cards | dee | Both hands warm as toast, darling. Now sit down. You're about to lose at cards. | Lazy, charming, delighted to be alive.
toby | med | delighted | tray | dee | I made soup. It's got salt in it. | Proud, shy.
marcus | cu | dry | none | toby | What kind of water? | Quick, suspicious, fond.
dee | cu | delighted | none | front | Sit down, everybody. | Warm, laughing, home.
- | tablefull | 6.0
""", end='cure', at=('Christmas Eve, a year later', 'Dee’s house', ''))
node('burn', 'van', """
coast | torch | firm | none | front | Hands. Out of the window. All of them. | Firm, tense, behind a bright light.
- | handsfelt | 3.2
coast | torch | relief | none | front | Warm. They're all warm! Have you got it? | Letting out a breath.
dee | vancu | firm | read | front | It's the water. It's in the bottles too. He's sent them to forty cities. | Fast, holding out the page.
coast | torch | firm | none | front | Then we'll stop every one of them. And the people inside? Do they get better? | Quick, writing it down, then the real question.
dee | vancu | sad | read | front | It says page one of two. I never got page two. | Quiet, seeing where this goes.
coast | torch | grim | none | front | Then I can't wait, ma'am. Don't look back. | Heavy, kind.
- | burning | 5.0
?!toby dee | vancu | guilt | none | front | Toby's in there. | Barely a voice.
?!marcus dee | vancu | guilt | none | front | Marcus is in there. | Barely a voice.
?mcold&&marcus dee | vancu | guilt | none | front | Marcus is in there. | Barely a voice.
dee | vancu | haunted | none | front | They're not even running. They're queuing. | Hollow, watching a mirror.
""", go='fin_burn', at=('6.15 am', 'The roadblock', ''), fx=dict(world=2))
node('fin_burn', 'home', """
dee | cu | haunted | read | page | They found it in Vane's coat. Page two. | Flat, sitting very still.
dee | cu | sad | read | page | "Three days without the water, and it wears off." | Reading aloud, each word costing something.
dee | cu | sad | none | front | They only needed three days.
- | ashes | 6.4
""", end='burn', at=('A week later', 'The causeway', ''))
node('open_', 'van', """
coast | torch | firm | none | front | Hands. Out of the window. All of them. | Firm, tense, behind a bright light.
- | handsfelt | 3.2
coast | torch | relief | none | front | Warm. They're all warm! Have you got it? | Letting out a breath.
dee | vancu | sad | none | front | No. I had it in my hand, and I gave it away. | Small, ashamed.
?know dee | vancu | firm | none | front | But it wears off! I read it! Three days! | Urgent, knowing how it sounds.
?!know dee | vancu | firm | none | front | But it's the water! You have to believe me, it's in the water! | Urgent, knowing how it sounds.
coast | torch | grim | none | front | Everybody tells me something, ma'am. I needed it in writing. | Sorry, tired, final.
- | burning | 5.0
?!toby dee | vancu | guilt | none | front | Toby's in there. | Barely a voice.
?tcold&&toby dee | vancu | guilt | none | front | Toby's in there. | Barely a voice.
?!marcus dee | vancu | guilt | none | front | Marcus is in there. | Barely a voice.
?mcold&&marcus dee | vancu | guilt | none | front | Marcus is in there. | Barely a voice.
""", go='fin_open', at=('6.15 am', 'The roadblock', ''), fx=dict(world=3))
node('fin_open', 'home', """
- | parcel | 4.0
dee | cu | uneasy | read | page | "Belvedere Spring Water. Now in forty cities." | Reading a label aloud, going cold.
coast | wireless | gentle | none | front | And this morning, hundreds of people have turned up early for work. Isn't that nice? | A cheerful radio newsreader.
- | tap | 3.6
dee | cu | haunted | glass | down | It tastes like pennies. | One quiet line, already too late.
- | glassin | 4.0
""", end='open', at=('Three weeks later', 'Dee’s house', ''))
node('alone', 'van', """
coast | torch | firm | none | front | Hands. Out of the window. All of them. | Firm, tense, behind a bright light.
dee | vancu | haunted | palm | front | It's just me. | Flat, very small.
coast | torch | sad | none | front | You said there were four of you. | Quiet, not wanting to ask.
dee | vancu | sad | none | front | There were. | Two words, holding on.
- | burning | 5.0
""", go='fin_alone', at=('6.15 am', 'The roadblock', ''), fx=dict(world=4))
node('fin_alone', 'home', """
- | tablefour | 5.0
dee | med | sad | cards | front | Sit down, sweetheart. You're losing at cards. | Dealing to nobody, trying to do Rosalind's voice, failing.
- | fourhands | 6.0
""", end='alone', at=('Christmas Eve, a year later', 'Dee’s house', ''))
# ------------------------------------------------------------------ Dee cannot go
node('send', 'lobbydawn', """
dee | med | firm | keys | front | Here are the keys. When they ask, put your hands out, and don't look back. | Steady, a manager to the end.
?mout marcus | cu | sad | keys | dee | I'm not even supposed to be here. I'm the DJ. | Crying, trying to joke.
?!mout toby | cu | sad | keys | dee | I've only got a learner's permit. | Crying, trying to joke.
?page dee | cu | firm | read | front | And give them this. Make them read it. Don't let them say no to you. | Fierce, pressing a paper into somebody's hand.
?hal==3 halloranx | cu | sad | none | dee | Nobody's home, Dee? | Hollow, hurt, at the glass.
?hal==3 dee | cu | tender | none | halloran | I'm home, Mister Halloran. Come in and sit down. | Gentle, opening the door at last.
- | vanleaves | 4.0
""", go='keeper')
node('wait', 'lobbydawn', """
dee | med | tired | none | rosalind | There's nobody left who can drive. | Quiet, sitting down at last.
rosalind | cu | tender | cards | dee | Then there's no hurry. | Warm, dry, shuffling.
?hal==3 halloranx | cu | sad | none | dee | Nobody's home, Dee? | Hollow, hurt, at the glass.
?hal==3 dee | cu | tender | none | halloran | I'm home, Mister Halloran. Come in and sit down. | Gentle, opening the door at last.
""", go='keeper')
node('keeper', 'lobbydawn', """
- | firstglow | 4.0
dee | med | gentle | bell | front | Good morning, everybody. Checkout's a little delayed. Please, take a seat. | Warm, professional, kind, to two hundred people.
guest | cu | relief | none | dee | Of course, madam. We can wait. | Hollow, polite, content.
rosalind | med | tender | cards | dee | Sit down, sweetheart. You're losing at cards to a woman of seventy-one.
dee | cu | tender | cards | rosalind | You said that already. | Smiling, crying a little.
rosalind | cu | tender | none | dee | Did I? Well. Your turn, dear. | Very gentle.
- | glowgrows | 6.0
""", end='keeper', at=('First light', 'The front desk', ''), fx=dict(dead=6))
# ------------------------------------------------------------------ taking all of them
node('desk', 'lobbydawn', """
dee | cu | firm | none | front | I'm not leaving two hundred people to burn. | Low, shaking, sure.
- | bell | 2.4
dee | med | polite | bell | front | Good morning. Checkout is now open. Who's first, please?
guest | cu | relief | none | front | At last.
- | leaving | 5.0
coast | torch | panic | none | front | Stop! Stay where you are! All of you! | Shouting, overwhelmed, far too many of them.
guest | coatman | polite | reach | front | You look cold, sir. May I take your coat? | Hollow, courteous, kind.
?!marcus dee | cu | relief | none | front | I got everybody out. I got every single one of them out. | Out of breath, certain it was right.
?marcus marcus | cu | uneasy | none | dee | Dee? They're not stopping. They're walking right past him. | Slow, looking back up the road.
""", go='cities', fx=dict(dead=7))
node('cities', 'home', """
- | xmas | 4.0
coast | wireless | grim | none | front | This is the last broadcast from this station. If somebody offers to help you tonight, let them. | A tired radio announcer, very calm.
coast | wireless | grim | none | front | Do not refuse them. Do not drink the water. And do not open the door. | A tired radio announcer, very calm.
- | homeknock | 3.4
guest | athome | polite | none | front | Housekeeping.
dee | cu | haunted | none | front | Come in.
""", end='cities', at=('A week later', 'A long way from the sea', ''))
# ------------------------------------------------------------------ staying: three days, with or without anything to drink
node('stay', 'lobbydawn', """
dee | med | firm | phone | front | Front desk to coastguard. Don't burn anything. It wears off in three days, and we're staying to prove it. | Clear, shaking, not asking.
coast | radio | upset | none | front | Ma'am, get out of there! I've got orders! | Through a crackling radio, alarmed.
dee | cu | firm | phone | front | No. | One word. The first time she has ever said it like that.
dee | med | firm | phone | front | Watch the top window. I'll light it every night. If it goes dark, you do what you like. | Steady, final.
dee | med | polite | bell | front | Good morning, everybody. Checkout is on Tuesday. Please, take a seat. | Bright, warm, professional, to two hundred people.
- | tapoff | 3.0
""", go=[('bag', 'dry'), ('', 'thirst')])
node('thirst', 'lobbydark', """
- | drytaps | 4.4
dee | med | tired | none | front | Two days. One more. It's only one more. | Cracked lips, a whisper.
dennis | med | tender | tray | dee | You look thirsty, miss. I fetched it up from the cellar. | Kind, proud, holding out one full glass.
dee | cu | worried | none | dennis | Is it ours? Is it from the case? | Desperate, wanting it to be.
dennis | cu | gentle | none | dee | I couldn't say, miss. They all look the same. | Honest, kind.
- | oneglass | 4.0
dee | cu | haunted | glass | front | Thank you, Dennis. That's very kind of you. | Soft, giving in.
- | windowdark | 6.0
""", end='thirst', at=('Sunday night', 'The front desk', ''), fx=dict(dead=8))
node('dry', 'lobbydawn', """
- | lampnight | 4.4
dee | med | tired | none | front | Two days. One more. It's only one more. | Cracked lips, a whisper.
- | lastbottle | 3.4
- | threedays | 5.0
guestw | med | baffled | none | front | Excuse me. Why am I in a bathrobe?
dennisw | cu | baffled | none | dee | Miss? I've had the strangest week.
marcus | awake | baffled | none | dee | Three days, she said. I counted. You stayed. | Croaky, blinking, amazed.
?!toby toby | awake | touched | none | dee | You stayed. | Croaky, small, amazed.
?kid momw | cu | baffled | none | front | Birdie? Baby, have you eaten?
?left momw | cu | baffled | none | front | Birdie? Wake up, baby. Baby, your hands are warm. | A mother waking from something, then flooded with love.
rosalind | cu | dry | cards | dee | Sit down, sweetheart. You're losing at... have I said that already?
- | warmhand | 3.0
dee | cu | relief | none | rosalind | They're warm. You're warm. | Barely a voice, laughing or crying.
""", go='monday2', at=('Monday night', 'The front desk', ''), fx=dict(world=1))
node('monday2', 'lobbydawn', """
- | sunday | 4.0
halloran | med | baffled | none | dee | I had the oddest dream, Dee. I dreamed you left me outside. | Puzzled, kind, rubbing his hands warm.
dee | cu | guilt | none | halloran | I'll make you some coffee, Mister Halloran. | Quiet, not able to look at him.
rosalind | med | dry | none | dee | Checking out, madam? Was everything to your satisfaction? | Dry, playing receptionist, enjoying it.
dee | cu | firm | none | rosalind | No. | One word, calm, meaning it.
rosalind | cu | touched | none | dee | Good girl. | Quiet, proud.
- | walkout | 5.4
""", end='dry', at=('Tuesday, 11.00 am', 'The front desk', ''))
ENDS = dict(
    cure=('Table for four', 'You kept page one, you read page two, and you made somebody listen. They all woke up.'),
    dry=('Late checkout', 'You kept the water, you turned off the taps, and you stayed. Two hundred people woke up.'),
    thirst=('Last orders', 'You knew it wore off in three days. You had nothing to drink for two of them.'),
    burn=('Page two', 'You stopped the bottles, and nobody else got sick. But you never found out it wears off.'),
    open=('Now in forty cities', 'You got out with nothing in writing. So nobody believed you about the water.'),
    alone=('Table for one', 'You got out. You’re the only one who did.'),
    drive=('One of us', 'You knew one of you was sick, and you let them all in the van.'),
    gate=('The wrong one', 'You left the wrong person behind. The sick one was sitting next to you.'),
    keeper=('The last night shift', 'You ate the soup so that nobody else had to. You were on the desk when they burned it.'),
    cities=('Everybody checked out', 'You couldn’t leave two hundred people to burn. So now it’s everywhere.'),
    promo=('Promotion', 'You said yes to all of them. Then you said yes to him.'),
    home=('Nobody home', 'You turned out the lights on Mr. Halloran, and nobody would take his place.'),
    late=('Bedtime', 'You told her parents no, in front of two hundred people who can’t bear the word.'))
# What you are carrying, who you have lost and who is coming back: shown beside every question. (when, kind, what)
HAVE = [
    ('bag', 'got', 'The last clean water'), ('page', 'got', 'Page one: it’s in the water'), ('kit', 'got', 'One blood test'), ('know', 'got', 'It wears off in three days'),
    ('mcold&&marcus', 'sick', 'Marcus has cold hands'), ('tcold&&toby', 'sick', 'Toby has cold hands'), ('dcold', 'sick', 'Dee has cold hands'), ('ros==1', 'sick', 'Rosalind is the sick one'),
    ('od', 'owed', 'Dennis is coming back for Marcus'), ('op', 'owed', 'Mrs. Pruitt is coming back for Toby'), ('kid==1', 'owed', 'Birdie’s parents come at six'), ('kid==2', 'owed', 'Birdie’s parents are coming for her')]
# What became of everybody, for the last page. The first one that fits is the one that happened: (when, 1 lived / 0 lost, what).
FATES = [
    ('halloran', 'Mr. Halloran', [('world==1&&hal==4', 1, 'Held the door for you. He woke up three days later.'), ('world==1', 1, 'You left him outside. He woke up, and he still sends a card.'), ('hal==4', 0, 'Held the door so you could go.'), ('hal==1', 0, 'You let him in, and Rosalind gave him her glass.'), ('hal==2', 0, 'You made him prove it. That was all the time he had.'), ('', 0, 'You turned out the lights on him.')]),
    ('rosalind', 'Rosalind', [('world==1', 1, 'It was in the ice. Three days, and her hands were warm.'), ('fed', 0, 'She offered to eat the soup. She was already sick.'), ('ros', 0, 'It was in the ice. She stayed behind.'), ('', 0, 'It was in the ice. You never worked it out.')]),
    ('marcus', 'Marcus', [('world==1&&mc==1', 1, 'Dennis carried him off. You came back for him.'), ('world==1', 1, 'Home. Still checks what’s in the glass.'), ('mc==1', 0, 'You kept the water, and Dennis took him instead.'), ('mc==2', 0, 'You left him behind. It was never him.'), ('mc==3', 0, 'Took Mr. Halloran’s place at the door.'), ('mcold', 0, 'Got cold hands doing what you asked.'), ('dead', 0, 'He said it was a bad idea. Every time.'), ('', 1, 'Got out. He only drinks beer.')]),
    ('toby', 'Toby', [('world==1&&tc==1', 1, 'Mrs. Pruitt took him. You came back for him.'), ('world==1', 1, 'A real cook now. He puts salt in everything.'), ('tc==1', 0, 'You said “later,” and she came back for him.'), ('tc==2', 0, 'You left him behind. It was never him.'), ('tc==3', 0, 'Took Mr. Halloran’s place at the door.'), ('tcold', 0, 'Ate the soup because you told him to.'), ('dead', 0, 'Trusted you all the way.'), ('', 1, 'Got out. He was only ever bitten.')]),
    ('kid', 'Birdie', [('world==1&&left', 1, 'You left her with a glass of water. She remembers you.'), ('world==1', 1, 'Home, with both of them. He does the voices.'), ('left', 0, 'You left her with a glass of water.'), ('kid==4', 0, 'You gave her back.'), ('kid&&dead', 0, 'You took her with you.'), ('kid', 1, 'Lives with you now. She keeps their picture up.')]),
    ('vane', 'Mr. Vane', [('dead==1', 1, 'Promoted you.'), ('!vane&&world==1', 1, 'Woke up in his own hotel, and then in prison.'), ('!vane', 0, 'He spilt something. Mrs. Pruitt put him to bed.'), ('world==2', 0, 'Arrested, with page two in his pocket.'), ('', 1, 'Got away. He’s opening in Miami.')]),
    ('guest', 'Two hundred guests', [('world==1', 1, 'Sick, not dead. You found that out in time.'), ('dead==1', 0, 'You left without them.'), ('dead==7', 0, 'You took them all home.'), ('', 0, 'Burned with the hotel. They’d have been well by Tuesday.')])]
