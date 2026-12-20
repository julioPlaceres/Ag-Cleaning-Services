import { DEFAULT_PRICING_CONFIG } from '../utils/pricing';

export const BUSINESS_INFO = {
  name: 'AG Organizing & Cleaning Services LLC',
  shortName: 'AG Organizing & Cleaning',
  phone: '315-380-6543',
  phoneHref: 'tel:+13153806543',
  email: 'hello@agcleaningny.com',
  region: 'Syracuse & Upstate New York',
  hours: [
    { days: 'Mon – Wed', time: '9:00 AM – 5:00 PM' },
    { days: 'Thu – Fri', time: '9:30 AM – 8:00 PM' },
    { days: 'Saturday', time: '10:00 AM – 6:00 PM' },
    { days: 'Sunday', time: 'Closed' },
  ],
  socials: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    tiktok: 'https://tiktok.com',
  },
};

export const HERO_IMAGE_PATH = '/src/assets/images/hero_clean_home_1797300940027.jpg';

export const SEED_LOCATIONS = [
  {
    id: 'loc-liverpool',
    name: 'Liverpool',
    county: 'Onondaga County',
    zip: '13088 / 13090',
    lat: 43.1065,
    lng: -76.2177,
    notes: 'Residential recurring cleaning, deep cleans, and lakeside homes near Onondaga Lake Park.',
  },
  {
    id: 'loc-cazenovia',
    name: 'Cazenovia',
    county: 'Madison County',
    zip: '13035',
    lat: 42.9301,
    lng: -75.8527,
    notes: 'Full-home organizing, deep seasonal resets, and short-term rental turnovers.',
  },
  {
    id: 'loc-central-square',
    name: 'Central Square',
    county: 'Oswego County',
    zip: '13036',
    lat: 43.2856,
    lng: -76.1466,
    notes: 'Move-in/out cleanings, family home maintenance, and post-remodel detailing.',
  },
  {
    id: 'loc-camillus',
    name: 'Camillus',
    county: 'Onondaga County',
    zip: '13031',
    lat: 43.0392,
    lng: -76.3049,
    notes: 'Weekly & bi-weekly residential care plus small office commercial cleaning.',
  },
  {
    id: 'loc-brewerton',
    name: 'Brewerton',
    county: 'Onondaga / Oswego',
    zip: '13029',
    lat: 43.2378,
    lng: -76.1408,
    notes: 'Oneida Lake waterfront homes, Airbnb guest turnovers, and deep kitchen refreshes.',
  },
  {
    id: 'loc-fairmount',
    name: 'Fairmount',
    county: 'Onondaga County',
    zip: '13219',
    lat: 43.0462,
    lng: -76.2452,
    notes: 'De-clutter & organizing sessions, pantry resets, and recurring home cleaning.',
  },
  {
    id: 'loc-manlius',
    name: 'Manlius',
    county: 'Onondaga County',
    zip: '13104',
    lat: 43.0012,
    lng: -75.9774,
    notes: 'Detailed deep cleanings, multi-bedroom family homes, and custom room organization.',
  },
  {
    id: 'loc-cicero',
    name: 'Cicero',
    county: 'Onondaga County',
    zip: '13039',
    lat: 43.1781,
    lng: -76.1185,
    notes: 'New-build after-construction detailing, regular upkeep, and commercial suites.',
  },
  {
    id: 'loc-clay',
    name: 'Clay',
    county: 'Onondaga County',
    zip: '13041',
    lat: 43.1753,
    lng: -76.1785,
    notes: 'Suburban residential cleaning, basement organization, and move-out checklists.',
  },
];

export const SEED_GALLERY = [
  {
    id: 'gal-1',
    url: '/src/assets/images/gallery_kitchen_sparkle_1797300941501.jpg',
    caption: 'Deep kitchen sanitization and marble island polish — Manlius, NY',
    category: 'Deep Cleaning',
    createdAt: '2026-11-18T14:00:00.000Z',
  },
  {
    id: 'gal-2',
    url: '/src/assets/images/gallery_pantry_organized_1797300943442.jpg',
    caption: 'Complete walk-in pantry de-clutter, labeling, and basket system — Liverpool, NY',
    category: 'De-Clutter & Organizing',
    createdAt: '2026-11-24T11:30:00.000Z',
  },
  {
    id: 'gal-3',
    url: '/src/assets/images/gallery_bathroom_fresh_1797300940318.jpg',
    caption: 'Spotless glass shower detailing and spa-style bathroom reset — Fairmount, NY',
    category: 'Regular Cleaning',
    createdAt: '2026-12-01T16:20:00.000Z',
  },
  {
    id: 'gal-4',
    url: '/src/assets/images/gallery_airbnb_bedroom_1797300942125.jpg',
    caption: 'Five-star Airbnb guest turnover with crisp linen staging — Cazenovia, NY',
    category: 'Airbnb',
    createdAt: '2026-12-05T10:15:00.000Z',
  },
  {
    id: 'gal-5',
    url: '/src/assets/images/gallery_office_commercial_1797300944112.jpg',
    caption: 'After-hours commercial conference suite & glass care — Downtown Syracuse, NY',
    category: 'Commercial Cleaning',
    createdAt: '2026-12-09T19:00:00.000Z',
  },
];

export const SEED_REVIEWS = [
  {
    id: 'rev-1',
    author: 'Rachel Kowalski',
    location: 'Liverpool, NY',
    rating: 5,
    service: 'De-Clutter & Deep Cleaning',
    comment:
      'AG transformed our chaotic pantry and kitchen in a single afternoon. Walking in after work to that fresh, clean scent made our whole week feel lighter.',
    date: '2026-11-28',
  },
  {
    id: 'rev-2',
    author: 'Marcus & Hannah Delgado',
    location: 'Manlius, NY',
    rating: 5,
    service: 'Regular Cleaning',
    comment:
      'Reliable, thorough, and genuinely warm people. They treat our home with real care—even our glass shower doors and baseboards stay spotless every visit.',
    date: '2026-11-19',
  },
  {
    id: 'rev-3',
    author: 'Devon Patel',
    location: 'Cazenovia, NY',
    rating: 5,
    service: 'Airbnb',
    comment:
      'Our lake-area Airbnb stays booked back-to-back because of AG. Linens are crisp, laundry is always finished on time, and guests consistently mention cleanliness.',
    date: '2026-12-02',
  },
  {
    id: 'rev-4',
    author: 'Tessa Okafor',
    location: 'Camillus, NY',
    rating: 5,
    service: 'After Construction Cleaning',
    comment:
      'After our kitchen remodel, fine dust was everywhere. Their post-construction crew cleared every vent, window track, and cabinet shelf without a single scratch.',
    date: '2026-10-30',
  },
  {
    id: 'rev-5',
    author: 'Gregory Nolan',
    location: 'Cicero, NY',
    rating: 5,
    service: 'Commercial Cleaning',
    comment:
      'Our physical therapy suite looks fresh every Monday morning. Transparent pricing from the calculator and responsive communication with the owner.',
    date: '2026-12-06',
  },
];

export const SEED_CUSTOMERS = [
  {
    id: 'demo-customer-1',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@example.com',
    address: '214 Willow Brook Ln, Liverpool, NY 13088',
    role: 'customer',
    createdAt: '2026-10-12T15:00:00.000Z',
  },
  {
    id: 'demo-customer-2',
    name: 'David Morales',
    email: 'david.morales@example.com',
    address: '89 Seneca St, Manlius, NY 13104',
    role: 'customer',
    createdAt: '2026-11-03T12:15:00.000Z',
  },
  {
    id: 'demo-customer-3',
    name: 'Claire Bennett',
    email: 'claire.bennett@example.com',
    address: '440 West Genesee St, Camillus, NY 13031',
    role: 'customer',
    createdAt: '2026-11-21T09:45:00.000Z',
  },
];

export const SEED_OWNER = {
  id: 'demo-owner-1',
  name: 'Ana Gonzalez (Owner)',
  email: 'owner@agcleaningny.com',
  address: 'Syracuse, NY 13202',
  role: 'owner',
};

export const SEED_QUOTES = [
  {
    id: 'quote-1001',
    userId: 'demo-customer-1',
    customerName: 'Sarah Jenkins',
    customerEmail: 'sarah.jenkins@example.com',
    customerAddress: '214 Willow Brook Ln, Liverpool, NY 13088',
    serviceId: 'deep',
    serviceName: 'Deep Cleaning',
    total: 418,
    summaryText: '2,000 sq ft · 2 Bathrooms · 1 Half Bathrooms · 3 Bedrooms · 1 Kitchens',
    breakdown: [
      { label: 'Deep Cleaning Base', amount: 175 },
      { label: 'Area Adjustment (2,000 sq ft)', amount: 70 },
      { label: '2 × Bathrooms', amount: 70 },
      { label: '1 × Half Bathrooms', amount: 18 },
      { label: '3 × Bedrooms', amount: 72 },
      { label: '1 × Kitchens', amount: 45 },
    ],
    status: 'draft',
    createdAt: '2026-12-10T14:22:00.000Z',
  },
  {
    id: 'quote-1002',
    userId: 'demo-customer-1',
    customerName: 'Sarah Jenkins',
    customerEmail: 'sarah.jenkins@example.com',
    customerAddress: '214 Willow Brook Ln, Liverpool, NY 13088',
    serviceId: 'regular',
    serviceName: 'Regular Cleaning',
    total: 267,
    summaryText: '1,500 sq ft · 2 Bathrooms · 1 Half Bathrooms · 3 Bedrooms · 1 Kitchens',
    breakdown: [
      { label: 'Regular Cleaning Base', amount: 110 },
      { label: 'Area Adjustment (1,500 sq ft)', amount: 25 },
      { label: '2 × Bathrooms', amount: 44 },
      { label: '1 × Half Bathrooms', amount: 12 },
      { label: '3 × Bedrooms', amount: 48 },
      { label: '1 × Kitchens', amount: 28 },
    ],
    status: 'submitted',
    createdAt: '2026-12-12T10:05:00.000Z',
  },
  {
    id: 'quote-1003',
    userId: 'demo-customer-2',
    customerName: 'David Morales',
    customerEmail: 'david.morales@example.com',
    customerAddress: '89 Seneca St, Manlius, NY 13104',
    serviceId: 'moveInOut',
    serviceName: 'Move In/Out Cleaning',
    total: 424,
    summaryText: '2,000 sq ft · 8 Windows · Add-ons: Inside Appliances',
    breakdown: [
      { label: 'Move In/Out Cleaning Base', amount: 220 },
      { label: 'Area Adjustment (2,000 sq ft)', amount: 80 },
      { label: '8 × Windows', amount: 64 },
      { label: 'Add-on: Inside Appliances', amount: 50 },
    ],
    status: 'submitted',
    createdAt: '2026-12-13T16:40:00.000Z',
  },
];

export const SEED_PRICING_CONFIG = DEFAULT_PRICING_CONFIG;
