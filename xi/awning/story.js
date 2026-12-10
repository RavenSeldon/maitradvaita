// Original fictional encounter. Choices stay in this page's memory; no personal disclosures are requested.
export const AWNING = Object.freeze({ x: 1660, y: 3220, reach: 225 });
export const STORIES = Object.freeze([
  { id: 'rice', label: '“My jollof became a load-bearing wall.”', reply: 'Rae laughs into their sleeve. “Ambitious. Dinner and affordable housing.”', recall: '“For the record, I’d still trust you with rice. Supervised.”', echo: 'The jollof will remain a cautionary tale, not a second course.' },
  { id: 'salt', label: '“Salt instead of sugar. My cookies could de-ice a bridge.”', reply: '“Finally,” Rae says. “A useful contribution to winter infrastructure.” Their shoulders shake; you start laughing too.', recall: '“I’m checking the sugar before either of us touches it,” Rae says, nudging the little bowl between you.', echo: 'There will be no salted cookies. You have both put that in writing, on a napkin.' },
  { id: 'soup', label: '“I set the tea towel on fire. The soup stayed cold.”', reply: '“So you achieved two temperatures at once.” Rae gives this the serious consideration it does not deserve. “A chef ahead of their time.”', recall: 'Rae moves the candle away from the napkins. They catch your look. “Precaution. Not judgement.”', echo: 'Someone else can handle the tea towels. This has been agreed.' },
]);
export const TONES = Object.freeze([
  { id: 'tease', label: '“And you? I refuse to be the only disaster here.”', reply: '“Tiramisu,” Rae admits. “The coffee went everywhere except the dessert. I called it deconstructed. My friends called a cab.”', invitation: 'Rae shifts their bag from the dry chair. “Coffee? No dessert. You’ll be safe.”', echo: 'Rae tries to take another sip while you finish the story. A tactical error; you both know it.' },
  { id: 'tender', label: '“For what it’s worth, you’re doing very well with the rain.”', reply: 'That earns a quieter smile. “Thanks. I needed to be good at one thing today.” They tip the awning’s loose edge away from your shoulder.', invitation: 'Rae shifts their bag from the dry chair. “We don’t have to make this evening useful. Company, or a little quiet?”', echo: 'Their shoulders settle. You notice your own have done the same.' },
  { id: 'spark', label: '“You’re making a convincing case for staying.”', reply: 'Rae meets your eyes, then smiles. “Good. I was trying to be subtle.” A beat. “How embarrassing for me.”', invitation: 'Rae shifts their bag from the dry chair, then looks back at you. “One more coffee before this stops being an accident?”', echo: 'The café window catches Rae’s smile. This time, you hold their gaze.' },
]);
export const PLANS = Object.freeze([
  { id: 'coffee', label: '“Another coffee? I have a pasta story that gets worse.”', title: 'One more story.', reply: '“Absolutely. I’ll order. You prepare your defence.” Rae holds the café door; the smell of coffee and warm cinnamon slips into the rain.', last: 'The second cups arrive. Neither of you checks the time.' },
  { id: 'quiet', label: '“A little quiet, together, would be lovely.”', title: 'Nothing to prove.', reply: '“I’d like that.” Rae settles into the chair beside you. Your coats touch; neither of you moves away.', last: 'Rain taps the awning. For once, the silence does not need rescuing.' },
  { id: 'dinner', label: '“Dinner sometime? Somewhere with an actual chef.”', title: 'Leave the cooking to someone else.', reply: '“Yes.” Rae says it warmly, easily. “And then a walk, if you feel like it.” You agree on a little place neither of you has tried. Nobody has to make a promise bigger than dinner.', last: 'The rain eases. The invitation stays.' },
]);
export const freshStory = () => ({ stage: 0, story: null, tone: null, plan: null });
export function choose(s, id) {
  const list = [STORIES, TONES, PLANS][s.stage];
  if (!list?.some(o => o.id === id)) return s;
  return { ...s, [ ['story', 'tone', 'plan'][s.stage] ]: id, stage: s.stage + 1 };
}
export function sceneFor(s) {
  const story = STORIES.find(o => o.id === s.story), tone = TONES.find(o => o.id === s.tone), plan = PLANS.find(o => o.id === s.plan);
  if (s.stage === 0) return { kicker: '01 / THE DOWNPOUR', title: 'The rain has terrible timing.', paragraphs: [
    'Two strangers duck under the same Vancouver café awning. The city dissolves into wet headlights. One of you almost loses a shoe.',
    '“Rae,” they say, making room. “I work across the street. Recently banned from bringing dessert to the staff dinner.” A glance at your soaked sleeve. “Tell me you’ve had a worse evening.”',
  ], options: STORIES };
  if (s.stage === 1) return { kicker: '02 / A LITTLE HEAT', title: 'Some disasters improve with company.', paragraphs: [story.reply, 'The café window warms the side of their face. Rae offers you the driest corner without making a production of it. Your sleeve almost brushes theirs.'], options: TONES };
  if (s.stage === 2) return { kicker: '03 / YOUR PACE', title: 'The café is still open.', paragraphs: [tone.reply, story.recall, tone.invitation], options: PLANS };
  return { kicker: 'WHAT THE EVENING KEEPS', title: plan.title, paragraphs: [plan.reply, tone.echo, story.echo, plan.last], options: [] };
}
