export const ASSETS = {
  heroTree: '/src/assets/images/christmas_hero_tree_1798181824535.jpg',
  goldOrnament: '/src/assets/images/christmas_gold_ornament_1798181825792.jpg',
  envelopeSeal: '/src/assets/images/christmas_envelope_seal_1798181825968.jpg',
  giftBoxes: '/src/assets/images/christmas_gift_boxes_1798181825041.jpg',
  cardBackdrop: '/src/assets/images/christmas_card_backdrop_1798181825897.jpg',
} as const;

export const SPECIAL_LETTER_TITLE = 'To Someone Who Made My Year Special ❤️';

export const SPECIAL_LETTER_PARAGRAPHS: string[] = [
  'Merry Christmas, Tamunoala. ❤️🎄',
  "I honestly don't want this to be just another Christmas message that you read, smile at, and move on from. I want you to take a moment and understand just how much I appreciate having you in my life.",
  "Looking back at this year, one thing I genuinely feel grateful for is the time we've spent together. Through our conversations, the laughter, the ideas, the experiences, the little moments, and even the times when things weren't exactly perfect, I'm grateful for the journey we've shared.",
  "Sometimes we get so caught up in everything happening around us that we forget to appreciate the people who have become meaningful parts of our everyday lives. I don't want to make that mistake with you.",
  "I cherish you, and I genuinely appreciate the connection and partnership we've built. I appreciate your presence, your contributions, the moments we've shared, and the fact that our paths have crossed in a way that has made this year more meaningful.",
  "We've had our different moments. Not every day has been perfect, and perhaps we haven't always understood each other in every situation. But I believe that meaningful connections aren't measured only by the easy days. Sometimes, the fact that two people continue to appreciate what they share, despite life's imperfections, is something worth valuing.",
  "I want you to know that I don't take you for granted. Your presence matters, and I hope you never underestimate how much I appreciate you.",
  "As we celebrate Christmas, my sincere prayer for you is that happiness finds you in places you least expect. May your heart experience peace, may your efforts produce beautiful results, and may every good thing you've been hoping and working for gradually become your reality.",
  'I wish you excellent health, genuine happiness, financial blessings, personal growth, new opportunities, success in everything you set your mind to, and the strength to overcome anything that stands in your way.',
  'I hope the coming year gives you more reasons to laugh, more beautiful memories to create, more dreams to accomplish, and more moments that remind you how wonderful life can be.',
  'And beyond all the Christmas celebrations, gifts, and excitement, I want to say something simple:',
  'Thank you.',
  "Thank you for the time we've shared. Thank you for the experiences, the conversations, and the memories. Thank you for being part of my year and for being someone I genuinely cherish.",
  "I don't know everything the coming year has planned for us, but I sincerely hope it brings beautiful things, greater understanding, meaningful growth, and many more reasons to appreciate the journey.",
  'You are appreciated more than a simple Christmas message can fully express.',
];

export const SPECIAL_LETTER_CLOSING_BOLD = 'Merry Christmas, my special person. ❤️';
export const SPECIAL_LETTER_SIGNATURE = 'With genuine appreciation and lots of love.';

export const SPECIAL_FINAL_SURPRISE_TITLE = 'One Last Thing to Remember';

export const SPECIAL_FINAL_SURPRISE_PARAGRAPHS: string[] = [
  "If there's anything I want you to remember as this year comes to an end, it's that you matter.",
  "Never doubt that your presence can make a difference in someone's life. Never underestimate your worth, your potential, or the beautiful things you carry within you.",
  'Whatever the coming year brings, I hope you keep smiling, keep growing, keep becoming everything you dream of being, and never stop believing that beautiful things are possible.',
  "I'm genuinely grateful that I got to share a part of this journey with you.",
  "Here's to you, to the memories we've made, and to all the beautiful possibilities ahead.",
  'Merry Christmas once again. ❤️🎄',
];

export interface OrdinaryWishVariation {
  id: string;
  tagline: string;
  paragraphs: string[];
  closing: string;
  blessings: string[];
}

export const ORDINARY_WISH_VARIATIONS: OrdinaryWishVariation[] = [
  {
    id: 'golden-season',
    tagline: 'A season of warmth, grace, and new beginnings',
    paragraphs: [
      'As the lights come up on another Christmas, I wanted to send a heartfelt wish your way — not just for a joyful holiday, but for a year that truly honors everything you have worked for.',
      'May your home be filled with genuine laughter and deep peace, and may you be surrounded by people who remind you how valued you are. I pray for excellent health for you and your family, steady financial blessings, and breakthroughs in your career and every business endeavor you pursue.',
      'May the coming year open unexpected doors, deepen your personal growth, and bring you love and meaningful relationships that last far beyond the season.',
    ],
    closing: 'Wishing you a radiant Christmas and a truly extraordinary New Year.',
    blessings: [
      'Happiness & Peace',
      'Excellent Health',
      'Financial Blessings',
      'Career & Business Success',
      'Family Joy',
      'New Opportunities',
    ],
  },
  {
    id: 'quiet-wonder',
    tagline: 'For brighter mornings and abundant peace',
    paragraphs: [
      'Christmas is a gentle reminder to pause, look back with gratitude, and celebrate the people who make the year brighter simply by being in it.',
      'This season, I wish you quiet peace in every corner of your heart, abundant strength and excellent health, and family happiness that turns ordinary days into lasting memories. May your efforts multiply into financial abundance, flourishing ventures, and rewarding milestones in your career.',
      'May the New Year meet you with fresh opportunities, meaningful love, steady personal growth, and countless reasons to smile.',
    ],
    closing: 'Here is to a beautiful Christmas and your brightest year yet.',
    blessings: [
      'Lasting Peace',
      'Thriving Health',
      'Abundant Harvest',
      'Meaningful Relationships',
      'Personal Growth',
      'A Wonderful New Year',
    ],
  },
  {
    id: 'emerald-promise',
    tagline: 'Celebrating your journey and everything ahead',
    paragraphs: [
      'Sending you my warmest Christmas greetings and sincere appreciation as this year draws to a close. Whatever this year brought, I hope today gives you space to rest, celebrate, and feel genuinely cherished.',
      'My wish for you is effortless joy, vibrant health, and rich blessings in your finances, your work, and your family life. May new opportunities find you ready, may every honest plan prosper, and may you keep growing into the very best version of yourself.',
      'May you carry love, kindness, and genuine connection into every room you enter throughout the coming year.',
    ],
    closing: 'Warmest wishes for a joyful Christmas and a prosperous New Year.',
    blessings: [
      'Genuine Joy',
      'Vibrant Health',
      'Open Doors',
      'Financial Grace',
      'Family Warmth',
      'Deep Connection',
    ],
  },
  {
    id: 'starlight-blessings',
    tagline: 'Warm light for your home and every dream ahead',
    paragraphs: [
      'May this Christmas wrap you in comfort, fill your table with laughter, and quiet every worry of the year gone by.',
      'I am wishing you strong health, overflowing happiness, and real peace of mind. May your career and business ventures flourish beyond expectation, bringing financial blessings and freedom. May your family thrive together in harmony, surrounded by love and meaningful friendships.',
      'As the calendar turns, may bold new opportunities, steady personal growth, and joyful surprises guide every step of your New Year.',
    ],
    closing: 'Merry Christmas to you and yours — may the year ahead shine softly and brightly.',
    blessings: [
      'Comfort & Peace',
      'Strong Health',
      'Business Flourishing',
      'Family Harmony',
      'Love & Friendship',
      'Bright New Beginnings',
    ],
  },
];

export interface GiftItem {
  id: string;
  label: string;
  boxTone: 'emerald' | 'ivory' | 'crimson';
  ribbonColor: string;
  title: string;
  message: string;
  blessing: string;
}

export const CHRISTMAS_GIFTS: GiftItem[] = [
  {
    id: 'peace',
    label: 'Gift of Peace',
    boxTone: 'emerald',
    ribbonColor: '#D9B56F',
    title: 'Quiet Peace of Mind',
    message:
      'May every loud worry grow soft this season. May you sleep deeply, breathe freely, and find calm even in busy moments.',
    blessing: 'For your heart and home',
  },
  {
    id: 'abundance',
    label: 'Gift of Abundance',
    boxTone: 'crimson',
    ribbonColor: '#F0D9A8',
    title: 'Overflowing Blessings',
    message:
      'May every seed of effort you planted this year bear rich fruit. Wishing you financial ease, fruitful ideas, and steady progress.',
    blessing: 'For your work and future',
  },
  {
    id: 'health',
    label: 'Gift of Vitality',
    boxTone: 'ivory',
    ribbonColor: '#961D26',
    title: 'Strength & Health',
    message:
      'May you be granted lasting energy, radiant health, and the resilience to enjoy every single blessing coming your way.',
    blessing: 'For your body and spirit',
  },
  {
    id: 'love',
    label: 'Gift of Love',
    boxTone: 'emerald',
    ribbonColor: '#E6C687',
    title: 'Meaningful Connection',
    message:
      'May you always feel seen, heard, and cherished by the people who matter most — and never forget the light you bring into their lives.',
    blessing: 'For every bond you hold',
  },
  {
    id: 'doors',
    label: 'Gift of Opportunity',
    boxTone: 'ivory',
    ribbonColor: '#D9B56F',
    title: 'Unexpected Open Doors',
    message:
      'May the coming year surprise you with aligned opportunities, timely introductions, and doors that open without force.',
    blessing: 'For your next chapter',
  },
  {
    id: 'joy',
    label: 'Gift of Joy',
    boxTone: 'crimson',
    ribbonColor: '#D9B56F',
    title: 'Unforgettable Laughter',
    message:
      'May your calendar fill with warm evenings, spontaneous smiles, celebrated milestones, and stories you love retelling.',
    blessing: 'For every day ahead',
  },
];

export interface OrnamentWish {
  id: string;
  label: string;
  color: 'gold' | 'crimson' | 'emerald' | 'ivory';
  quote: string;
  heightOffset: string;
}

export const INTERACTIVE_ORNAMENTS: OrnamentWish[] = [
  {
    id: 'o1',
    label: 'Grace',
    color: 'gold',
    quote: 'You do not have to carry everything alone; grace meets you in the quiet moments.',
    heightOffset: 'mt-0',
  },
  {
    id: 'o2',
    label: 'Wonder',
    color: 'crimson',
    quote: 'Keep room for wonder — some of your finest memories have not happened yet.',
    heightOffset: 'mt-5',
  },
  {
    id: 'o3',
    label: 'Gratitude',
    color: 'emerald',
    quote: 'Look back gently: you grew stronger this year in ways you have barely noticed.',
    heightOffset: 'mt-2',
  },
  {
    id: 'o4',
    label: 'Hope',
    color: 'ivory',
    quote: 'Whatever felt unfinished this year is simply leaving space for something better.',
    heightOffset: 'mt-6',
  },
  {
    id: 'o5',
    label: 'Warmth',
    color: 'gold',
    quote: 'Your kindness travels farther than you know and lingers longer than you realize.',
    heightOffset: 'mt-1',
  },
];

export interface CardStyleOption {
  id: 'classic' | 'blessings' | 'gratitude';
  label: string;
  headline: string;
  body: string;
}

export const CARD_STYLES: CardStyleOption[] = [
  {
    id: 'classic',
    label: 'Classic Wish',
    headline: 'Merry Christmas',
    body: 'May your holidays shine with warmth, laughter, and the quiet comfort of being deeply appreciated.',
  },
  {
    id: 'blessings',
    label: 'Blessings',
    headline: 'Season of Blessings',
    body: 'Wishing you vibrant health, overflowing peace, open doors, and abundant joy in the year ahead.',
  },
  {
    id: 'gratitude',
    label: 'Gratitude',
    headline: 'With Appreciation',
    body: 'Thank you for making this year brighter. Wishing you love, strength, and wonderful memories ahead.',
  },
];
