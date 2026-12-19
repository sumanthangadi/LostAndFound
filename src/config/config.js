
export const STORAGE_KEYS = {
  items: 'items',
  currentUser: 'currentUser',
  users: 'users',
  seenMatches: 'seenMatches',
};

export const DEMO_USERS = ['Sumanth', 'Anjali'];

export const IMAGE_CONFIG = {
  maxUploadBytes: 5 * 1024 * 1024,
  maxWidth: 800,
  jpegQuality: 0.7,
  acceptedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
};

export const CATEGORIES = [
  'Electronics',
  'Wallet & Cards',
  'Bags & Luggage',
  'Keys',
  'Bottles & Flasks',
  'Eyewear',
  'Watches & Jewelry',
  'Clothing & Accessories',
  'Documents & ID',
  'Books & Stationery',
  'Umbrella',
  'Other',
];

export const COLORS = [
  'Black',
  'White',
  'Gray',
  'Blue',
  'Red',
  'Green',
  'Yellow',
  'Brown',
  'Beige',
  'Pink',
  'Purple',
  'Orange',
  'Silver',
  'Gold',
  'Multicolor',
];


export const WEIGHTS = {
  category: 25,
  keywords: 30,
  color: 15,
  brand: 10,
  location: {
    total: 10,
    city: 3,
    venue: 4,
    spot: 3,
  },
  date: 10,
};

export const PARTIAL_SCORES = {
  neutralCreditRatio: 0.5,
  spotBlank: 1.5,
  venuePartial: 2,
  venueHighSimilarityThreshold: 0.8,
  venuePartialSimilarityThreshold: 0.5,
  titleTokenWeight: 2,
  descriptionTokenWeight: 1,
  dateDecayDays: 14,
};

export const KEYWORD_BLEND = {
  overlap: 0.6,
  jaccard: 0.4,
};

export const KEYWORD_ITEM_TYPE_FLOOR = 0.6;

export const MATCH_THRESHOLDS = {
  strong: 75,
  possible: 50,
  weak: 40,
  minDisplay: 40,
};

export const MATCH_LABELS = {
  strong: { label: 'Strong match', key: 'strong' },
  possible: { label: 'Possible match', key: 'possible' },
  weak: { label: 'Weak', key: 'weak' },
};

export const TOAST_DURATION_MS = 4200;

export const STOPWORDS = new Set([
  'the',
  'a',
  'an',
  'and',
  'or',
  'but',
  'if',
  'in',
  'on',
  'at',
  'to',
  'for',
  'of',
  'with',
  'by',
  'from',
  'as',
  'is',
  'was',
  'are',
  'were',
  'be',
  'been',
  'it',
  'its',
  'this',
  'that',
  'these',
  'those',
  'my',
  'your',
  'our',
  'his',
  'her',
  'their',
  'i',
  'me',
  'we',
  'you',
  'near',
  'around',
  'next',
  'beside',
  'behind',
  'opposite',
  'outside',
  'inside',
  'front',
  'back',
  'under',
  'over',
  'between',
  'across',
  'lost',
  'found',
  'misplaced',
  'dropped',
  'left',
  'missing',
  'picked',
  'item',
  'something',
  'please',
  'contact',
  'help',
  'very',
  'just',
  'about',
  'some',
  'has',
  'have',
  'had',
  'got',
  'who',
  'whose',
  'which',
  'there',
  'here',
  'small',
  'tiny',
  'big',
  'large',
  'little',
  'one',
  'right',
  'table',
  'slightly',
  'looks',
  'like',
]);


export const SYNONYMS = {
  // Audio / earbuds
  earbud: 'earbuds',
  earbuds: 'earbuds',
  airpod: 'earbuds',
  airpods: 'earbuds',
  earphone: 'earbuds',
  earphones: 'earbuds',
  earpod: 'earbuds',
  earpods: 'earbuds',
  bud: 'earbuds',
  buds: 'earbuds',
  headphone: 'earbuds',
  headphones: 'earbuds',
  headset: 'earbuds',
  tws: 'earbuds',
  neckband: 'earbuds',

  // Phone
  phone: 'phone',
  mobile: 'phone',
  smartphone: 'phone',
  iphone: 'phone',
  cellphone: 'phone',
  cell: 'phone',
  handset: 'phone',

  // Wallet
  wallet: 'wallet',
  purse: 'wallet',
  billfold: 'wallet',
  clutch: 'wallet',
  cardholder: 'wallet',

  // Bag
  bag: 'bag',
  backpack: 'bag',
  rucksack: 'bag',
  handbag: 'bag',
  satchel: 'bag',
  tote: 'bag',
  knapsack: 'bag',
  duffel: 'bag',
  duffle: 'bag',
  slingbag: 'bag',
  pouch: 'bag',

  // Bottle
  bottle: 'bottle',
  flask: 'bottle',
  tumbler: 'bottle',
  sipper: 'bottle',
  thermos: 'bottle',
  hydroflask: 'bottle',

  // Keys
  key: 'keys',
  keys: 'keys',
  keychain: 'keys',
  keyring: 'keys',
  fob: 'keys',

  // Laptop
  laptop: 'laptop',
  macbook: 'laptop',
  notebook: 'laptop',
  chromebook: 'laptop',
  ultrabook: 'laptop',

  // Tablet
  tablet: 'tablet',
  ipad: 'tablet',

  // Glasses
  glass: 'glasses',
  glasses: 'glasses',
  spectacle: 'glasses',
  spectacles: 'glasses',
  eyeglass: 'glasses',
  eyeglasses: 'glasses',
  spec: 'glasses',
  specs: 'glasses',
  sunglass: 'glasses',
  sunglasses: 'glasses',
  shades: 'glasses',

  // ID / Cards
  id: 'idcard',
  idcard: 'idcard',
  card: 'idcard',
  aadhaar: 'idcard',
  aadhar: 'idcard',
  licence: 'idcard',
  license: 'idcard',
  passport: 'idcard',
  badge: 'idcard',
  pan: 'idcard',

  // Umbrella
  umbrella: 'umbrella',
  brolly: 'umbrella',
  parasol: 'umbrella',

  // Watch
  watch: 'watch',
  smartwatch: 'watch',
  wristwatch: 'watch',
  timepiece: 'watch',
  iwatch: 'watch',

  // Colors
  grey: 'gray',
  gray: 'gray',
  charcoal: 'gray',
  ash: 'gray',
  slate: 'gray',
  navy: 'blue',
  cobalt: 'blue',
  azure: 'blue',
  denim: 'blue',
  teal: 'blue',
  maroon: 'red',
  crimson: 'red',
  scarlet: 'red',
  burgundy: 'red',
  olive: 'green',
  emerald: 'green',
  mint: 'green',
  cream: 'beige',
  tan: 'brown',
  khaki: 'beige',
  ivory: 'white',
  silver: 'silver',
  metallic: 'silver',
  golden: 'gold',
  gold: 'gold',
  violet: 'purple',
  lavender: 'purple',
  magenta: 'pink',
  rose: 'pink',
  amber: 'yellow',
  mustard: 'yellow',
  jet: 'black',
  ebony: 'black',
  obsidian: 'black',
  matteblack: 'black',
};

/**
 * Brand hints: maps product/model keywords -> canonical brand.
 * Allows "Apple earbuds" to match "AirPods" even if one brand field is blank.
 */
export const BRAND_HINTS = {
  airpod: 'apple',
  airpods: 'apple',
  iphone: 'apple',
  macbook: 'apple',
  ipad: 'apple',
  iwatch: 'apple',
  apple: 'apple',
  magsafe: 'apple',

  galaxy: 'samsung',
  samsung: 'samsung',

  pixel: 'google',
  google: 'google',

  oneplus: 'oneplus',
  nord: 'oneplus',

  boat: 'boat',
  airdopes: 'boat',

  sony: 'sony',
  walkman: 'sony',

  jbl: 'jbl',
  bose: 'bose',
  sennheiser: 'sennheiser',
  realme: 'realme',
  redmi: 'xiaomi',
  xiaomi: 'xiaomi',
  mi: 'xiaomi',
  poco: 'xiaomi',

  dell: 'dell',
  inspiron: 'dell',
  xps: 'dell',

  lenovo: 'lenovo',
  thinkpad: 'lenovo',
  ideapad: 'lenovo',

  hp: 'hp',
  pavilion: 'hp',

  asus: 'asus',
  zenbook: 'asus',

  milton: 'milton',
  hydroflask: 'hydro flask',
  stanley: 'stanley',
  cello: 'cello',

  rayban: 'ray-ban',
  lenskart: 'lenskart',
  fastrack: 'fastrack',
  titan: 'titan',
  casio: 'casio',
  fossil: 'fossil',
  noise: 'noise',
  fireboltt: 'fire-boltt',

  wildcraft: 'wildcraft',
  american: 'american tourister',
  skybags: 'skybags',
  nike: 'nike',
  adidas: 'adidas',
  puma: 'puma',
  levis: 'levis',
  fossilwallet: 'fossil',
  tommy: 'tommy hilfiger',
  gucci: 'gucci',
  zara: 'zara',
};


export const VENUE_ALIASES = {
  pesu: 'pes university',
  pes: 'pes university',
  'pes university': 'pes university',
  'pes uni': 'pes university',
  'pes ring road': 'pes university',
  'pes rr': 'pes university',
  'pes rr campus': 'pes university',

  'rvce': 'rv college of engineering',
  'rv college': 'rv college of engineering',
  'rv college of engineering': 'rv college of engineering',

  'iisc': 'indian institute of science',
  'indian institute of science': 'indian institute of science',

  'mg road metro': 'mg road metro station',
  'mg road metro station': 'mg road metro station',
  'mg road station': 'mg road metro station',
  'mg road': 'mg road metro station',

  'cubbon': 'cubbon park',
  'cubbon park': 'cubbon park',

  'indiranagar metro': 'indiranagar metro station',
  'indiranagar metro station': 'indiranagar metro station',

  'phoenix mall': 'phoenix marketcity',
  'phoenix marketcity': 'phoenix marketcity',
  'phoenix market city': 'phoenix marketcity',

  'iitb': 'iit bombay',
  'iit bombay': 'iit bombay',
  'iit powai': 'iit bombay',

  'bandra station': 'bandra railway station',
  'bandra railway station': 'bandra railway station',
  'bandra local': 'bandra railway station',

  'csmt': 'chhatrapati shivaji terminus',
  'cst': 'chhatrapati shivaji terminus',
  'chhatrapati shivaji terminus': 'chhatrapati shivaji terminus',

  'hitech city': 'hitech city metro station',
  'hitech city metro': 'hitech city metro station',
  'hitech city metro station': 'hitech city metro station',

  'iiith': 'iiit hyderabad',
  'iiit hyderabad': 'iiit hyderabad',
  'iiit h': 'iiit hyderabad',

  'inorbit': 'inorbit mall',
  'inorbit mall': 'inorbit mall',
};

/**
 * Plain text category labels used when an item has no photo.
 */
export const CATEGORY_ICONS = {
  Electronics: 'ELEC',
  'Wallet & Cards': 'CARD',
  'Bags & Luggage': 'BAG',
  Keys: 'KEY',
  'Bottles & Flasks': 'BTL',
  Eyewear: 'SPEC',
  'Watches & Jewelry': 'TIME',
  'Clothing & Accessories': 'WEAR',
  'Documents & ID': 'DOC',
  'Books & Stationery': 'BOOK',
  Umbrella: 'UMB',
  Other: 'ITEM',
};
