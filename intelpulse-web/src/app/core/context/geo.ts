/**
 * Sample seasons and geography for the context bar pickers (prototype only).
 * Build phase: comes from master data (screen 58) and LGD codes, filtered by the user's assigned area.
 */
export interface SeasonOption {
  label: string;
  /** Crop calendar note shown under the label. */
  note: string;
  current?: boolean;
}

export const SEASONS: SeasonOption[] = [
  { label: 'Kharif 2026', note: 'Jun – Jan', current: true },
  { label: 'Rabi 2025–26', note: 'Oct – Mar' },
  { label: 'Kharif 2025', note: 'Jun – Jan' },
  { label: 'Rabi 2024–25', note: 'Oct – Mar' },
  { label: 'Kharif 2024', note: 'Jun – Jan' },
];

/** state → district → blocks */
export const GEO: Record<string, Record<string, string[]>> = {
  Odisha: {
    Kalahandi: ['Bhawanipatna', 'Dharamgarh', 'Junagarh', 'Kesinga', 'Golamunda', 'Narla', 'Lanjigarh', 'Thuamul Rampur', 'Kalampur', 'Koksara', 'Jaipatna', 'Madanpur Rampur', 'Karlamunda'],
    Balangir: ['Balangir', 'Patnagarh', 'Titlagarh', 'Saintala', 'Loisingha', 'Puintala', 'Bangomunda', 'Muribahal'],
    Nuapada: ['Nuapada', 'Khariar', 'Komna', 'Sinapali', 'Boden'],
    Rayagada: ['Rayagada', 'Gunupur', 'Bissam Cuttack', 'Muniguda', 'Kashipur', 'Kolnara'],
  },
  Karnataka: {
    Kalaburagi: ['Kalaburagi', 'Aland', 'Afzalpur', 'Chincholi', 'Sedam', 'Jevargi', 'Chittapur'],
    Bidar: ['Bidar', 'Basavakalyan', 'Bhalki', 'Aurad', 'Humnabad'],
    Vijayapura: ['Vijayapura', 'Indi', 'Sindagi', 'Muddebihal', 'Basavana Bagewadi'],
  },
  'Uttar Pradesh': {
    Lalitpur: ['Lalitpur', 'Talbehat', 'Mahroni', 'Birdha', 'Bar', 'Madawara'],
    Jhansi: ['Babina', 'Bangra', 'Moth', 'Gursarai', 'Mauranipur', 'Chirgaon'],
    Banda: ['Banda', 'Atarra', 'Naraini', 'Baberu', 'Tindwari'],
  },
};

/** Default area for the prototype (the sample data is written for it). */
export const DEFAULT_AREA = { state: 'Odisha', district: 'Kalahandi' } as const;

export const ALL_INDIA = 'All India';
