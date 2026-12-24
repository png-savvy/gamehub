// Who the player was: read by story/profile.mjs, which explains the four scales and how all of this is used.
// tags: what giving an answer says about you, by the place the answer leads to.
export const tags = {
  in: 'heart trust', sleeve: 'wary', dark: 'steel', case: 'heart', run: 'wary', job: 'trust bold', ride: 'bold', stairs: 'careful', buttons: 'sly',
  money: 'honest', report: 'careful', secret: 'sly!', later: 'sly', under: 'careful', clean: 'trust bold', close: 'trust heart', tie: 'careful wary', leave: 'steel!',
  take: 'heart bold', walter: 'honest', snatch: 'heart bold', club: 'sly', leavekid: 'steel', wed: 'trust', laundry: 'careful', pent: 'sly',
  badges: 'sly', dayoff: 'bold', towels: 'careful', truth: 'honest', lie: 'sly!', hangup: 'wary', song: 'heart', object: 'honest bold', suite: 'sly',
  eat: 'trust bold', togo: 'careful sly', taste: 'steel wary', salt: 'honest', serve: 'sly', deal: 'steel', grab: 'bold', pay: 'honest', bags: 'trust', soupv: 'steel sly', bill: 'bold sly',
  sip: 'sly! steel', warn: 'honest! heart', go: 'steel', desk: 'heart bold', stay: 'trust', dry: 'careful', brk: 'sly', boat: 'honest trust', plus: 'bold', offday: 'heart',
  captain: 'heart!', roof: 'sly', paid: 'steel', bye: 'honest heart', asleep: 'sly',
};
// The annual appraisal.
export const cards = {
  'heart bold': ['Above and Beyond', 'Would hold the door for a guest who was on fire. Health and Safety would like a word.'],
  'heart careful': ['Guest Relations', 'Everybody felt looked after, including the ones who were trying to eat you.'],
  'heart honest': ['Complaints Desk', 'Tells people the truth, kindly. Two of them cried. One of them tipped.'],
  'heart sly': ['Concierge', 'Says “of course, madam,” and quietly saves her life.'],
  'heart trust': ['Open House', 'Lets everybody in. That’s also how the last lot got in.'],
  'heart wary': ['Lifeguard', 'Likes people. Counts them. Checks their arms.'],
  'steel bold': ['Head of Operations', 'The corridor was full of guests. It isn’t now.'],
  'steel careful': ['Health and Safety', 'No spills, no witnesses, all the doors shut. A model evening.'],
  'steel honest': ['Human Resources', 'Says “we’re letting you go,” and then lets go.'],
  'steel sly': ['Future Owner', 'Saw two hundred infected guests and thought about the margins.'],
  'steel trust': ['Middle Management', 'Gave somebody else the job, and went to stand somewhere safe.'],
  'steel wary': ['Door Policy', 'If their name’s not down, they’re staying out there with it.'],
  'bold honest': ['Mystery Shopper', 'Would march into the kitchen and say the soup is bad. Would be right.'],
  'bold sly': ['Entertainment', 'Made the whole night up as you went along, and nobody asked to see your badge.'],
  'bold trust': ['Team Building', 'Would fall backwards and expect a bellhop to catch you. One might.'],
  'bold wary': ['Security', 'Hits first. Apologises to the luggage.'],
  'careful honest': ['Night Auditor', 'Every key signed for. Every missing guest listed, in order, neatly.'],
  'careful sly': ['Housekeeping', 'In and out of every room, and nobody can remember your face.'],
  'careful trust': ['Front Desk', 'Patient, polite and always willing to face the wall. The guests adored you.'],
  'careful wary': ['Pest Control', 'Looks under the bed first. There’s always something under the bed.'],
  'honest trust': ['Trainee of the Month', 'Says exactly what you think to anybody, including the thing in the lift.'],
  'honest wary': ['Food Critic', 'Asks what’s in it before picking up the spoon. This is why you’re still here.'],
  'sly trust': ['Wedding Planner', 'Promised everybody something different, and somehow they all danced.'],
  'sly wary': ['Paid in Cash', 'False name, no luggage, left by the window. You belong here.'],
};
// Said to the player whose choices come closest to the character's own. By the name they go by, and the picture in img/staff/.
export const cast = {
  rosalind: { name: 'Rosalind', is: 'sly heart', says: ['You lie like a lady, darling. Sit down. I’ll deal.', 'I’ve had three husbands. You’d have talked your way past all of them.'] },
  marcus: { name: 'Marcus', is: 'bold honest', says: ['You just say it! To their face! Who does that?', 'You know you can walk places, right? Slowly? Away from the thing?'] },
  toby: { name: 'Toby', is: 'trust honest', says: ['You’re really nice. It’s going to be a problem.', 'I’d follow you anywhere. I’d just like it not to be the basement.'] },
  dennis: { name: 'Dennis', is: 'heart trust', says: ['What lovely manners, miss. May I carry something? Anything?', 'If you ever need an arm, miss, I know where there’s a spare.'] },
  halloran: { name: 'Mr. Halloran', is: 'heart careful', says: ['You’re a careful soul, Dee. You’d have made a wonderful doorman.', 'You look after people, sweetheart. I’ll put it in the card.'] },
  vane: { name: 'Mr. Vane', is: 'steel sly', says: ['You put the hotel first. Do ask me for a raise. I could use a laugh.', 'Ruthless, discreet and on time. I’d promote you if I weren’t leaving.'] },
  chef: { name: 'Chef', is: 'steel bold', says: ['You do not ask the soup if it is ready! You tell the soup! Good!', 'Strong stomach. No tears. You start in my kitchen on Monday.'] },
  pruitt: { name: 'Mrs. Pruitt', is: 'careful wary', says: ['You look before you sit down, dear. Hardly anybody does.', 'Tidy mind. Clean hands. You’d be amazed what I find under people.'] },
  bride: { name: 'The bride', is: 'wary bold', says: ['Somebody who doesn’t believe a word of it. Where were you on Wednesday?', 'You’d have thrown the bouquet at him. Hard.'] },
};
export const words = { tie: 'the master key', late: ['Left Early', 'You were hardly here. The towels say otherwise.'] };
