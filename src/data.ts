export type EnergyKind = 'fuel' | 'drain';

export interface EnergyToken {
  id: string;
  kind: EnergyKind;
  emoji: string;
  name: string;
  power: number; // positive for fuel, negative for drain
  adhdNote: string;
  autismNote: string;
  quips: string;
  color: string;
  defaultActive?: boolean;
}

export const INITIAL_TOKENS: EnergyToken[] = [
  // FUELS (What powers the AuDHD brain)
  {
    id: 'special-interest',
    kind: 'fuel',
    emoji: '🎯',
    name: 'Special Interest Hyperfocus',
    power: 34,
    adhdNote: '+Dopamine rocket fuel!',
    autismNote: '+Deep cozy immersion',
    quips: 'Suddenly knows 400 facts about medieval cheese or CSS grids; forgets to blink.',
    color: '#8b5cf6',
    defaultActive: true,
  },
  {
    id: 'headphones',
    kind: 'fuel',
    emoji: '🎧',
    name: 'Noise-Canceling + Same Song ×47',
    power: 24,
    adhdNote: '+Audio stim bliss',
    autismNote: '+Blocks world chaos',
    quips: 'One song on loop = instant emotional forcefield and brain massage.',
    color: '#06b6d4',
    defaultActive: true,
  },
  {
    id: 'iced-potion',
    kind: 'fuel',
    emoji: '🧋',
    name: 'Iced Coffee / Cozy Beverage',
    power: 18,
    adhdNote: '+Kickstarts executive function',
    autismNote: '+Predictable ritual sip',
    quips: 'Must have the exact right straw, cup, and temperature or it does not count.',
    color: '#f59e0b',
    defaultActive: true,
  },
  {
    id: 'safe-snack',
    kind: 'fuel',
    emoji: '🥨',
    name: 'Safe Crunchy Snack',
    power: 16,
    adhdNote: '+Oral sensory focus',
    autismNote: '+Zero texture surprises',
    quips: 'Eating the same snack for 19 days straight? Peak efficiency.',
    color: '#eab308',
    defaultActive: false,
  },
  {
    id: 'pet-plush',
    kind: 'fuel',
    emoji: '🐾',
    name: 'Pet Cuddles / Soft Blanket',
    power: 20,
    adhdNote: '+Instant serotonin',
    autismNote: '+Deep pressure calm',
    quips: 'Weighted blanket + purring animal restores 3 lost spoons immediately.',
    color: '#10b981',
    defaultActive: true,
  },
  {
    id: 'micro-win',
    kind: 'fuel',
    emoji: '✅',
    name: 'Checking Off 1 Tiny Task',
    power: 15,
    adhdNote: '+Sweet checkmark hit',
    autismNote: '+Clear visible order',
    quips: 'Added "write to-do list" to the to-do list just to cross it off.',
    color: '#22c55e',
    defaultActive: false,
  },
  {
    id: 'night-zoomies',
    kind: 'fuel',
    emoji: '🌙',
    name: '11 PM Sudden Motivation',
    power: 22,
    adhdNote: '+Weirdly unlocks everything',
    autismNote: '+Zero daytime noise',
    quips: 'Silent house at night = brain finally opens 12 productive tabs at once.',
    color: '#6366f1',
    defaultActive: false,
  },
  {
    id: 'info-dump',
    kind: 'fuel',
    emoji: '💬',
    name: 'Safe Info-Dumping With a Friend',
    power: 22,
    adhdNote: '+Fast-talking joy',
    autismNote: '+Unmasked connection',
    quips: 'Parallel play or sharing 15 fun facts with zero judgment = pure recharge.',
    color: '#ec4899',
    defaultActive: false,
  },

  // DRAINS (What drains the battery)
  {
    id: 'big-light',
    kind: 'drain',
    emoji: '💡',
    name: 'The Big Overhead Light',
    power: -22,
    adhdNote: '-Visual distraction',
    autismNote: '-Instant sensory glare',
    quips: 'Why is there a harsh ceiling sun inside the room?! Lamps only, please.',
    color: '#f97316',
    defaultActive: true,
  },
  {
    id: 'plan-change',
    kind: 'drain',
    emoji: '🔄',
    name: 'Surprise Plan Change',
    power: -28,
    adhdNote: '-Panic scramble',
    autismNote: '-Breaks mental script',
    quips: 'Brain spent 4 hours rehearsing Plan A; Plan B requires a full system reboot.',
    color: '#ef4444',
    defaultActive: true,
  },
  {
    id: 'waiting-mode',
    kind: 'drain',
    emoji: '⏳',
    name: 'The 4 PM "Waiting Mode" Trap',
    power: -24,
    adhdNote: '-Time blindness lock',
    autismNote: '-Transition freeze',
    quips: 'Have one 15-minute call at 4 PM? Guess I can do literally nothing from 9 AM onward.',
    color: '#f43f5e',
    defaultActive: true,
  },
  {
    id: 'masking',
    kind: 'drain',
    emoji: '🎭',
    name: 'Heavy Masking All Day',
    power: -34,
    adhdNote: '-Forces stillness & filter',
    autismNote: '-Manual eye-contact math',
    quips: 'Looks totally chill outside; internal cooling fans spinning at 9,000 RPM.',
    color: '#a855f7',
    defaultActive: false,
  },
  {
    id: 'small-talk',
    kind: 'drain',
    emoji: '🗣️',
    name: 'Unscripted Small Talk',
    power: -20,
    adhdNote: '-Boredom + wandering brain',
    autismNote: '-Guessing hidden rules',
    quips: '"How was your weekend?" -> Immediately forgets every memory from the last 72 hours.',
    color: '#fb7185',
    defaultActive: false,
  },
  {
    id: 'itchy-tag',
    kind: 'drain',
    emoji: '🧦',
    name: 'Shirt Tag / Wet Sock / Loud Fridge',
    power: -18,
    adhdNote: '-Hijacks attention',
    autismNote: '-Sensory alarm bells',
    quips: '94% of available RAM is currently fighting one tiny seam on my left pinky toe.',
    color: '#e11d48',
    defaultActive: false,
  },
  {
    id: 'inbox-boss',
    kind: 'drain',
    emoji: '📧',
    name: '14 Emails + "Got a Quick Sec?"',
    power: -26,
    adhdNote: '-Task paralysis wall',
    autismNote: '-Ambiguous demand stress',
    quips: 'The email takes 90 seconds to write. Staring at it takes 3 business days.',
    color: '#dc2626',
    defaultActive: false,
  },
  {
    id: 'noise-soup',
    kind: 'drain',
    emoji: '🔊',
    name: '3 Chats + Music + Vacuum At Once',
    power: -26,
    adhdNote: '-Overstimulated ping-pong',
    autismNote: '-Auditory filter crash',
    quips: 'All sounds arrive at equal volume. Brain buffering... please hold.',
    color: '#be123c',
    defaultActive: false,
  },
];

export interface DayMoodPreset {
  id: string;
  label: string;
  emoji: string;
  description: string;
  activeIds: string[];
}

export const DAY_PRESETS: DayMoodPreset[] = [
  {
    id: 'cozy-spark',
    label: '✨ Cozy Hyperfocus',
    emoji: '🧙‍♀️',
    description: 'Headphones on, safe snack ready, big light OFF—peak neurospice magic!',
    activeIds: ['special-interest', 'headphones', 'iced-potion', 'pet-plush', 'safe-snack'],
  },
  {
    id: 'tug-of-war',
    label: '🌪️ Classic AuDHD Day',
    emoji: '⚖️',
    description: 'Half fueled by hyperfocus & iced coffee, half drained by Waiting Mode & the Big Light.',
    activeIds: ['special-interest', 'headphones', 'iced-potion', 'pet-plush', 'big-light', 'plan-change', 'waiting-mode'],
  },
  {
    id: 'masking-burnout',
    label: '🥔 Zero-Spoon Potato Mode',
    emoji: '🫠',
    description: 'Masking + surprise plan changes + noisy room = emergency blanket cocoon required.',
    activeIds: ['pet-plush', 'big-light', 'plan-change', 'masking', 'small-talk', 'noise-soup'],
  },
  {
    id: 'goblin-2am',
    label: '🌙 2 AM Goblin Mode',
    emoji: '🦉',
    description: 'House is silent, no emails allowed, time to build something absurdly cool until 3 AM.',
    activeIds: ['special-interest', 'headphones', 'night-zoomies', 'micro-win', 'info-dump'],
  },
];

export interface CurvePoint {
  hour: string;
  typical: number;
  audhd: number;
  label: string;
  note: string;
}

export const DAILY_CURVE: CurvePoint[] = [
  {
    hour: '8 AM',
    typical: 72,
    audhd: 18,
    label: 'Morning Boot-Up',
    note: 'Alarm rings. Brain refuses to start until potion + vertical posture are achieved.',
  },
  {
    hour: '10 AM',
    typical: 85,
    audhd: 64,
    label: 'Coffee + Micro-Win',
    note: 'Iced coffee hits + checked off 1 tiny box -> brief burst of unstoppable power!',
  },
  {
    hour: '1 PM',
    typical: 74,
    audhd: 22,
    label: 'Waiting Mode / Lunch',
    note: 'Remembered a 4 PM call. Entire afternoon frozen in place until the call happens.',
  },
  {
    hour: '4 PM',
    typical: 66,
    audhd: 38,
    label: 'Post-Masking Dip',
    note: 'Call finished! Brain needs 45 minutes of floor time and zero human voices.',
  },
  {
    hour: '8 PM',
    typical: 48,
    audhd: 78,
    label: 'Cozy Hyperfocus Hour',
    note: 'Big lights OFF, headphones ON, snacks secured -> suddenly operating at 120% capacity!',
  },
  {
    hour: '11 PM',
    typical: 25,
    audhd: 92,
    label: 'Random Midnight Zoomies',
    note: 'Why sleep when I can learn Blender, reorganize cables, and text 4 fun facts?',
  },
  {
    hour: '1 AM',
    typical: 12,
    audhd: 8,
    label: 'Instant Shutdown',
    note: 'Battery went from 92% straight to 8% with zero warning. Goodnight!',
  },
];

export interface TugOfWarItem {
  topic: string;
  adhdVoice: string;
  autismVoice: string;
  peaceTreaty: string;
}

export const TUG_OF_WAR_ITEMS: TugOfWarItem[] = [
  {
    topic: 'Daily Routine',
    adhdVoice: '"Let’s throw away the schedule and follow a shiny new quest today!"',
    autismVoice: '"If breakfast is 12 minutes late, the universe is slightly broken."',
    peaceTreaty: 'Keep anchor rituals (same mug, cozy morning playlist) + leave flexible play blocks!',
  },
  {
    topic: 'Hobbies & Focus',
    adhdVoice: '"Ooh! A brand-new hobby! Buy all the supplies IMMEDIATELY!"',
    autismVoice: '"Wait, I actually want to do ONLY our favorite special interest for 6 years."',
    peaceTreaty: 'Rotating "special interest shelf" so new sparks and deep comforts coexist peacefully.',
  },
  {
    topic: 'Social Plans',
    adhdVoice: '"Sure, I’ll spontaneously say YES to Friday night!"',
    autismVoice: '"Why did Past Me betray Future Me like this??"',
    peaceTreaty: 'Low-demand hangouts (parallel play, short timebox, comfy clothes, easy exit).',
  },
  {
    topic: 'Sensory World',
    adhdVoice: '"Needs music + fidget + crunchy snack or I will evaporate."',
    autismVoice: '"One flickering bulb or loud blender and I am leaving my body."',
    peaceTreaty: 'Control the inputs: good headphones + soft lamps + fidget toy = both sides cheer!',
  },
];
