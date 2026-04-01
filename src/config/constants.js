// ═══════════════════════════════════════════════════════════════
// Lepus Harmony — Constants & Configuration
// ═══════════════════════════════════════════════════════════════

module.exports = {
  // ─── Breed List (O'zbekistondagi mashhur zotlar) ─────────────
  BREEDS: [
    'Kaliforniya',
    'Yangi Zelandiya (Oq)',
    'Yangi Zelandiya (Qora)',
    'Flandr (Belgiya dev)',
    'Shinshilla',
    'Rex',
    'Angora',
    'Butterfly',
    'Sovet Shinshilla',
    'Oq dev (White Giant)',
    'Kulrang dev (Grey Giant)',
    'Fransuz Lop',
    'Holland Lop',
    'Aralash (Mix)',
    'Boshqa',
  ],

  // ─── Regions (Viloyatlar) ────────────────────────────────────
  REGIONS: [
    'Toshkent shahri',
    'Toshkent viloyati',
    'Andijon',
    'Buxoro',
    'Farg\'ona',
    'Jizzax',
    'Xorazm',
    'Namangan',
    'Navoiy',
    'Qashqadaryo',
    'Samarqand',
    'Sirdaryo',
    'Surxondaryo',
    'Qoraqalpog\'iston',
  ],

  // ─── Gender ──────────────────────────────────────────────────
  GENDERS: {
    male: '♂️ Erkak',
    female: '♀️ Urg\'ochi',
  },

  // ─── Subscription Tiers ──────────────────────────────────────
  SUBSCRIPTION_TIERS: {
    free: {
      name: 'Bepul',
      maxListings: 3,
      boostsPerMonth: 0,
      priceUZS: 0,
    },
    starter: {
      name: 'Starter',
      maxListings: 10,
      boostsPerMonth: 2,
      priceUZS: 29_000,
    },
    pro: {
      name: 'Pro Breeder',
      maxListings: 50,
      boostsPerMonth: 10,
      priceUZS: 79_000,
    },
    elite: {
      name: 'Elite',
      maxListings: 999,
      boostsPerMonth: 999,
      priceUZS: 149_000,
    },
  },

  // ─── Boost Pricing ──────────────────────────────────────────
  BOOST_PRICE_UZS: 5_000,
  BOOST_DURATION_HOURS: 24,

  // ─── Listing Statuses ───────────────────────────────────────
  LISTING_STATUS: {
    ACTIVE: 'active',
    PENDING: 'pending',
    SOLD: 'sold',
    DELETED: 'deleted',
  },

  // ─── Transaction Statuses ───────────────────────────────────
  TX_STATUS: {
    PENDING: 'pending',
    FROZEN: 'frozen',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
    DISPUTED: 'disputed',
  },

  // ─── Pagination ─────────────────────────────────────────────
  ITEMS_PER_PAGE: 5,

  // ─── Max Buttons Rule ───────────────────────────────────────
  MAX_INLINE_BUTTONS_PER_ROW: 3,

  // ─── Emoji Map ──────────────────────────────────────────────
  EMOJI: {
    rabbit: '🐇',
    carrot: '🥕',
    house: '🏠',
    chart: '📊',
    settings: '⚙️',
    star: '⭐',
    money: '💰',
    check: '✅',
    cross: '❌',
    back: '⬅️',
    forward: '➡️',
    pin: '📍',
    clock: '🕐',
    weight: '⚖️',
    camera: '📸',
    fire: '🔥',
    crown: '👑',
    shield: '🛡️',
    megaphone: '📢',
    handshake: '🤝',
    package: '📦',
    warning: '⚠️',
    sparkle: '✨',
    trophy: '🏆',
    phone: '📞',
    link: '🔗',
    heart: '❤️',
    info: 'ℹ️',
    rocket: '🚀',
  },

  // ─── Scene IDs ──────────────────────────────────────────────
  SCENES: {
    START: 'start-scene',
    MARKETPLACE: 'marketplace-scene',
    SELL: 'sell-scene',
    SETTINGS: 'settings-scene',
    MY_LISTINGS: 'my-listings-scene',
    ANALYTICS: 'analytics-scene',
    DETAIL: 'detail-scene',
    PROFILE: 'profile-scene',
  },
};
