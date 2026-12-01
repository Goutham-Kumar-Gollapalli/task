export const COUNTRIES = [
  'Argentina',
  'Australia',
  'Austria',
  'Belgium',
  'Brazil',
  'Canada',
  'China',
  'Denmark',
  'France',
  'Germany',
  'India',
  'Indonesia',
  'Ireland',
  'Italy',
  'Japan',
  'Mexico',
  'Netherlands',
  'New Zealand',
  'Norway',
  'Portugal',
  'Singapore',
  'South Africa',
  'Spain',
  'Sweden',
  'Switzerland',
  'United Arab Emirates',
  'United Kingdom',
  'United States',
]

export const COUNTRY_REGISTRATION_HINTS = {
  India: {
    regLabel: 'Business registration number',
    regPlaceholder: '00000000000000',
    regHint: 'Enter your 21-character CIN, LLPIN, or GSTIN issued in India.',
    authorityPlaceholder: 'e.g., Ministry of Corporate Affairs (MCA), GST Council',
  },
  'United Kingdom': {
    regLabel: 'Business registration number',
    regPlaceholder: '01234567',
    regHint: 'Enter your 8-character Companies House registration number.',
    authorityPlaceholder: 'e.g., Companies House',
  },
  'United States': {
    regLabel: 'Business registration number',
    regPlaceholder: '12-3456789',
    regHint: 'Enter your Federal EIN or State registration number.',
    authorityPlaceholder: 'e.g., Secretary of State, IRS',
  },
  Singapore: {
    regLabel: 'Business registration number',
    regPlaceholder: '202012345A',
    regHint: 'Enter your 9 or 10-character ACRA UEN.',
    authorityPlaceholder: 'e.g., ACRA',
  },
  default: {
    regLabel: 'Business registration number',
    regPlaceholder: '00000000000000',
    regHint: 'We need this information to verify that your business is registered.',
    authorityPlaceholder: 'e.g., Companies House, Secretary of State',
  },
}

export const STATES_BY_COUNTRY = {
  India: [
    'Andhra Pradesh',
    'Delhi',
    'Gujarat',
    'Karnataka',
    'Kerala',
    'Maharashtra',
    'Rajasthan',
    'Tamil Nadu',
    'Telangana',
    'Uttar Pradesh',
    'West Bengal',
  ],
  'United States': [
    'California',
    'Delaware',
    'Florida',
    'Illinois',
    'Massachusetts',
    'New York',
    'Texas',
    'Washington',
  ],
  'United Kingdom': ['England', 'Northern Ireland', 'Scotland', 'Wales'],
  Canada: ['Alberta', 'British Columbia', 'Ontario', 'Quebec'],
  Australia: ['New South Wales', 'Queensland', 'Victoria', 'Western Australia'],
  Germany: ['Baden-Württemberg', 'Bavaria', 'Berlin', 'Hamburg', 'Hesse', 'North Rhine-Westphalia'],
  Singapore: ['Central Region', 'East Region', 'North Region', 'North-East Region', 'West Region'],
}

export const CITIES_BY_STATE = {
  Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi'],
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
  Delhi: ['New Delhi', 'Dwarka', 'Rohini'],
  Telangana: ['Hyderabad', 'Warangal', 'Nizamabad'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara'],
  California: ['San Francisco', 'Los Angeles', 'San Diego', 'San Jose'],
  'New York': ['New York City', 'Buffalo', 'Albany'],
  Delaware: ['Wilmington', 'Dover', 'Newark'],
  Texas: ['Austin', 'Dallas', 'Houston'],
  England: ['London', 'Manchester', 'Birmingham', 'Bristol'],
  Scotland: ['Edinburgh', 'Glasgow'],
  Ontario: ['Toronto', 'Ottawa', 'Mississauga'],
}

export const ENTITY_TYPES = [
  'Private Limited Company (Pvt Ltd)',
  'Limited Liability Partnership (LLP)',
  'Public Limited Company',
  'Sole Proprietorship',
  'Partnership Firm',
  'Limited Liability Company (LLC)',
  'Corporation (C-Corp / S-Corp)',
  'Non-Profit / Trust',
]

export const OWNERSHIP_STRUCTURES = [
  'Single Founder / Sole Owner (100%)',
  'Two or More Co-Founders',
  'Corporate / Holding Company Owned',
  'Private Equity / Venture Backed',
  'Publicly Traded Entity',
]

export const IDENTITY_DOCUMENT_TYPES = [
  'Passport',
  'National ID Card',
  'Driver Licence',
  'Aadhaar / PAN Verification Card',
]

export const BUSINESS_CATEGORIES = [
  'Boutique Hotel & Hospitality',
  'Heritage House & Villa',
  'Architecture & Interior Studio',
  'Artisan Craft & Design House',
  'Wellness & Retreat Space',
  'Food, Bakery & Culinary Venue',
  'Technology & Consulting Services',
  'Retail & Showroom',
]

export const OFFERING_OPTIONS = [
  'Private Accommodation',
  'Event & Gathering Hosting',
  'Guided Experiences',
  'Bespoke Design Services',
  'Workspace & Studio Access',
  'Wellness & Spa Treatments',
  'Catering & Dining',
  'Concierge Support',
]

export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'SGD', 'AED', 'AUD', 'CAD']

export const DOCUMENT_CATEGORIES = [
  { value: 'REGISTRATION_CERTIFICATE', label: 'Certificate of Incorporation / Business Registration' },
  { value: 'IDENTITY_FRONT', label: 'Representative Identity Document (Front)' },
  { value: 'IDENTITY_BACK', label: 'Representative Identity Document (Back)' },
  { value: 'PROOF_OF_ADDRESS', label: 'Proof of Business Address (Utility Bill / Lease)' },
  { value: 'TAX_CERTIFICATE', label: 'Tax / GST / VAT Registration Certificate' },
  { value: 'LICENCE_CERTIFICATE', label: 'Trade Licence / Permit' },
  { value: 'COVER_IMAGE', label: 'Cover Photo (Part 2)' },
  { value: 'GALLERY_IMAGE', label: 'Gallery Photo (Part 2)' },
  { value: 'OTHER', label: 'Other Supporting Document' },
]

export const STEP_DEFINITIONS = [
  {
    id: 'about-you',
    partId: 'verify',
    label: 'About you',
    path: '/about-you',
    required: true,
    estimatedMinutes: '5 minutes',
  },
  {
    id: 'business-details',
    partId: 'verify',
    label: 'Business details',
    path: '/business-details',
    required: true,
    estimatedMinutes: '10 minutes',
  },
  {
    id: 'business-ownership',
    partId: 'verify',
    label: 'Business ownership',
    path: '/business-ownership',
    required: true,
    estimatedMinutes: '8 minutes',
  },
  {
    id: 'business-representative',
    partId: 'verify',
    label: 'Business representative',
    path: '/business-representative',
    required: true,
    estimatedMinutes: '6 minutes',
  },
  {
    id: 'additional-verification',
    partId: 'verify',
    label: 'Additional verification',
    path: '/additional-verification',
    required: true,
    estimatedMinutes: '7 minutes',
  },
  {
    id: 'listing-details',
    partId: 'present',
    label: 'Listing details',
    path: '/listing-details',
    required: false,
    estimatedMinutes: '5 minutes',
  },
  {
    id: 'account-details',
    partId: 'present',
    label: 'Account details',
    path: '/account-details',
    required: false,
    estimatedMinutes: '5 minutes',
  },
  {
    id: 'stand-out',
    partId: 'present',
    label: 'Make your listing stand out',
    path: '/stand-out',
    required: false,
    estimatedMinutes: '5 minutes',
  },
  {
    id: 'finish',
    partId: 'present',
    label: 'Finish up and publish',
    path: '/finish',
    required: true,
    estimatedMinutes: '3 minutes',
  },
]
