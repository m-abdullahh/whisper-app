export const theme = {
  colors: {
    background: '#111111',
    surface: '#1C1C1E',
    elevated: '#2C2C2E',
    elevatedSoft: '#242426',
    userBubble: '#3A3A3C',
    border: '#3A3A3C',
    text: '#EBEBEB',
    secondaryText: '#8E8E93',
    mutedText: '#48484A',
    accent: '#FF385C',
    danger: '#FF453A',
  },
  radius: {
    sm: 8,
    md: 14,
    lg: 20,
    xl: 28,
    pill: 999,
  },
};

export const onboardingSlides = [
  {
    title: ['One person.', 'Every day.'],
    body: 'We pair you with one stranger. Not fifty. One. You have 24 hours.',
  },
  {
    title: ['No names.', 'No photos.'],
    body: 'Just words. Your identity stays hidden until you both choose more.',
  },
  {
    title: ['At midnight,', 'you decide.'],
    body: "Extend the story or let it disappear. Either choice stays private unless it's mutual.",
    allowSkip: true,
  },
  {
    title: ['Ready to', 'start?'],
    body: 'A little mystery, a little honesty, and one encounter at a time.',
    allowSkip: true,
  },
] as const;

export const interestTags = [
  'Books',
  'Music',
  'Travel',
  'Coffee',
  'Art',
  'Cinema',
  'Cooking',
  'Gaming',
  'Poetry',
  'Philosophy',
  'Sports',
  'Nature',
  'Tech',
  'Writing',
  'Film',
];

export const encounterTags = ['books', 'travel'];
export const defaultEncounter = {
  poeticName: 'Quiet Storm',
  city: 'Lahore',
  sharedInterests: ['books', 'travel'],
} as const;

export const intentCards = [
  { title: 'Conversation', body: 'I just want to talk.' },
  { title: 'Friendship', body: 'Looking for something real.' },
  { title: 'Open to anything', body: 'Let the connection decide.' },
] as const;

export const starterMessages = [
  { id: '1', author: 'them', text: 'I think rainy cities make people more honest.' },
  { id: '2', author: 'me', text: "That feels suspiciously true. What's your evidence?" },
  { id: '3', author: 'them', text: 'People stay in. They have time to think instead of perform.' },
  { id: '4', author: 'me', text: 'Okay, that line was annoyingly good.' },
  { id: '5', author: 'them', text: "What's been on your mind lately?" },
  { id: '6', author: 'me', text: 'How much of adulthood is just learning which silences are comfortable.' },
] as const;

export const settingsSections = [
  {
    title: 'ACCOUNT',
    rows: [
      { label: 'Edit profile', value: '>' },
      { label: 'Change password', value: '>' },
      { label: 'Export data', value: '>' },
    ],
  },
  {
    title: 'MATCHING',
    rows: [
      { label: 'Pause account', value: 'Off' },
      { label: 'Age range', value: '22-35' },
      { label: 'Location', value: 'Same city' },
      { label: 'Intent', value: 'Open to anything' },
    ],
  },
  {
    title: 'NOTIFICATIONS',
    rows: [
      { label: 'Encounter assigned', value: 'On' },
      { label: 'New message', value: 'On' },
      { label: 'Midnight reminder', value: '10:00 PM' },
    ],
  },
  {
    title: 'PRIVACY',
    rows: [
      { label: 'Block list', value: '>' },
      { label: 'Report history', value: '>' },
    ],
  },
];
