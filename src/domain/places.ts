import type { LandscapeId, RegionId, WorldId } from './types'

/**
 * Places the scripted engine can suggest. Costs are rough planning ranges in US dollars,
 * meant to be replaced by a maintained table before launch (see docs/REVIEW_LOG.md).
 */
export interface Place {
  id: string
  name: string
  area: string
  region: RegionId
  lat: number
  lon: number
  /** IANA time zone, for local sunset times. */
  timeZone: string
  worlds: readonly WorldId[]
  landscapes: readonly LandscapeId[]
  /** Family-size stay for one night, low to high. */
  lodgingPerNight: readonly [number, number]
  /** Local price level for services (photographers, food): 1 is a typical US price. */
  costIndex: number
  /** One line on why it fits. */
  note: string
  /** Shown only when children are coming. */
  kidNote?: string
}

export const PLACES: readonly Place[] = [
  // Storm Lighthouse
  { id: 'split-rock', timeZone: 'America/Chicago', name: 'Split Rock Lighthouse', area: 'North Shore, Minnesota', region: 'us-midwest', lat: 47.2, lon: -91.37, worlds: ['storm-lighthouse'], landscapes: ['cliffs-water'], lodgingPerNight: [200, 450], costIndex: 1, note: 'A lighthouse on a cliff over Lake Superior' },
  { id: 'portland-head', timeZone: 'America/New_York', name: 'Portland Head Light', area: 'Cape Elizabeth, Maine', region: 'us-northeast', lat: 43.62, lon: -70.21, worlds: ['storm-lighthouse'], landscapes: ['cliffs-water'], lodgingPerNight: [250, 500], costIndex: 1.15, note: 'Rocky Atlantic coast and a white lighthouse' },
  { id: 'point-cabrillo', timeZone: 'America/Los_Angeles', name: 'Point Cabrillo', area: 'Mendocino coast, California', region: 'us-west', lat: 39.35, lon: -123.83, worlds: ['storm-lighthouse'], landscapes: ['cliffs-water'], lodgingPerNight: [250, 550], costIndex: 1.25, note: 'Headland cliffs and Pacific fog' },
  { id: 'peggys-cove', timeZone: 'America/Halifax', name: "Peggy's Cove", area: 'Nova Scotia', region: 'canada', lat: 44.49, lon: -63.92, worlds: ['storm-lighthouse'], landscapes: ['cliffs-water'], lodgingPerNight: [180, 400], costIndex: 0.95, note: 'Granite shore under a lighthouse', kidNote: 'Stay off the black rocks near the water: waves reach farther than they look.' },
  { id: 'neist-point', timeZone: 'Europe/London', name: 'Neist Point', area: 'Isle of Skye, Scotland', region: 'uk-ireland', lat: 57.42, lon: -6.79, worlds: ['storm-lighthouse', 'forest-witch'], landscapes: ['cliffs-water'], lodgingPerNight: [250, 450], costIndex: 1.05, note: 'Sheer cliffs above the open Atlantic', kidNote: 'Steep path down to the lighthouse: keep the vows on the upper cliff.' },
  { id: 'stokksnes', timeZone: 'Atlantic/Reykjavik', name: 'Stokksnes', area: 'South coast, Iceland', region: 'europe', lat: 64.25, lon: -14.97, worlds: ['storm-lighthouse'], landscapes: ['beach', 'cliffs-water'], lodgingPerNight: [250, 450], costIndex: 1.35, note: 'Black sand dunes under Vestrahorn', kidNote: "Skip Reynisfjara's shoreline with children: its sneaker waves are deadly." },
  // Candlelit Cathedral
  { id: 'charleston-chapel', timeZone: 'America/New_York', name: 'A candlelit chapel', area: 'Charleston, South Carolina', region: 'us-south', lat: 32.78, lon: -79.93, worlds: ['candlelit-cathedral', 'classic-ivory'], landscapes: ['chapel'], lodgingPerNight: [220, 480], costIndex: 1.05, note: 'Old stone, iron gates and candlelight' },
  { id: 'old-quebec', timeZone: 'America/Toronto', name: 'Old Québec', area: 'Québec City', region: 'canada', lat: 46.81, lon: -71.21, worlds: ['candlelit-cathedral', 'city-after-dark'], landscapes: ['chapel', 'city'], lodgingPerNight: [180, 400], costIndex: 0.95, note: 'A walled old town with stone chapels' },
  { id: 'edinburgh', timeZone: 'Europe/London', name: 'Edinburgh Old Town', area: 'Scotland', region: 'uk-ireland', lat: 55.95, lon: -3.19, worlds: ['candlelit-cathedral', 'city-after-dark'], landscapes: ['chapel', 'city'], lodgingPerNight: [200, 420], costIndex: 1.05, note: 'Gothic stone and a castle on its rock' },
  { id: 'prague', timeZone: 'Europe/Prague', name: 'Prague', area: 'Czech Republic', region: 'europe', lat: 50.09, lon: 14.42, worlds: ['candlelit-cathedral'], landscapes: ['chapel', 'city'], lodgingPerNight: [140, 320], costIndex: 0.75, note: 'Baroque chapels lit for evening' },
  // Forest Witch
  { id: 'ely', timeZone: 'America/Chicago', name: 'Boundary Waters edge', area: 'Ely, Minnesota', region: 'us-midwest', lat: 47.9, lon: -91.87, worlds: ['forest-witch'], landscapes: ['woods'], lodgingPerNight: [150, 350], costIndex: 0.9, note: 'Pine forest, lakes and quiet' },
  { id: 'catskills', timeZone: 'America/New_York', name: 'The Catskills', area: 'New York', region: 'us-northeast', lat: 42.1, lon: -74.3, worlds: ['forest-witch', 'garden-romance'], landscapes: ['woods', 'garden'], lodgingPerNight: [220, 480], costIndex: 1.15, note: 'Old woods and stone farmhouses' },
  { id: 'smokies', timeZone: 'America/New_York', name: 'Great Smoky Mountains', area: 'Tennessee', region: 'us-south', lat: 35.65, lon: -83.51, worlds: ['forest-witch'], landscapes: ['woods'], lodgingPerNight: [160, 380], costIndex: 0.9, note: 'Mist through the ridges at dawn' },
  { id: 'olympic', timeZone: 'America/Los_Angeles', name: 'Hoh Rainforest', area: 'Olympic Peninsula, Washington', region: 'us-west', lat: 47.86, lon: -123.93, worlds: ['forest-witch'], landscapes: ['woods'], lodgingPerNight: [180, 400], costIndex: 1.1, note: 'Moss-hung trees in green light' },
  { id: 'black-forest', timeZone: 'Europe/Berlin', name: 'The Black Forest', area: 'Germany', region: 'europe', lat: 48, lon: 8.2, worlds: ['forest-witch'], landscapes: ['woods'], lodgingPerNight: [150, 330], costIndex: 0.95, note: 'Dark fir forest and old inns' },
  // Desert Moon
  { id: 'joshua-tree', timeZone: 'America/Los_Angeles', name: 'Joshua Tree', area: 'California', region: 'us-west', lat: 34.13, lon: -116.31, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [180, 420], costIndex: 1.1, note: 'Boulders, open sky and a full moon' },
  { id: 'sedona', timeZone: 'America/Phoenix', name: 'Sedona', area: 'Arizona', region: 'us-west', lat: 34.87, lon: -111.76, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [220, 500], costIndex: 1.15, note: 'Red rock at golden hour' },
  { id: 'marfa', timeZone: 'America/Chicago', name: 'Marfa', area: 'West Texas', region: 'us-south', lat: 30.31, lon: -104.02, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [160, 380], costIndex: 0.95, note: 'High desert and huge stars' },
  { id: 'red-centre', timeZone: 'Australia/Darwin', name: 'The Red Centre', area: 'Northern Territory, Australia', region: 'australia-nz', lat: -25.34, lon: 131.04, worlds: ['desert-moon'], landscapes: ['desert'], lodgingPerNight: [250, 550], costIndex: 1.2, note: 'Red earth under a southern sky' },
  // City After Dark
  { id: 'chicago', timeZone: 'America/Chicago', name: 'A Chicago rooftop', area: 'Illinois', region: 'us-midwest', lat: 41.88, lon: -87.63, worlds: ['city-after-dark'], landscapes: ['city'], lodgingPerNight: [220, 480], costIndex: 1.1, note: 'The skyline lit up behind you' },
  { id: 'new-york', timeZone: 'America/New_York', name: 'A New York rooftop', area: 'New York City', region: 'us-northeast', lat: 40.71, lon: -74.01, worlds: ['city-after-dark'], landscapes: ['city'], lodgingPerNight: [300, 650], costIndex: 1.4, note: 'Martinis, a jazz trio, the city below' },
  { id: 'london', timeZone: 'Europe/London', name: 'London after dark', area: 'England', region: 'uk-ireland', lat: 51.51, lon: -0.13, worlds: ['city-after-dark', 'classic-ivory'], landscapes: ['city', 'ballroom'], lodgingPerNight: [260, 560], costIndex: 1.3, note: 'A registry office, then the city' },
  { id: 'toronto', timeZone: 'America/Toronto', name: 'A Toronto rooftop', area: 'Ontario', region: 'canada', lat: 43.65, lon: -79.38, worlds: ['city-after-dark'], landscapes: ['city'], lodgingPerNight: [200, 450], costIndex: 1.05, note: 'Lake and skyline after sunset' },
  { id: 'melbourne', timeZone: 'Australia/Melbourne', name: 'Melbourne laneways', area: 'Victoria, Australia', region: 'australia-nz', lat: -37.81, lon: 144.96, worlds: ['city-after-dark'], landscapes: ['city'], lodgingPerNight: [200, 450], costIndex: 1.15, note: 'Bluestone lanes and late bars' },
  // Garden Romance
  { id: 'longwood', timeZone: 'America/New_York', name: 'A conservatory garden', area: 'Brandywine Valley, Pennsylvania', region: 'us-northeast', lat: 39.87, lon: -75.67, worlds: ['garden-romance'], landscapes: ['garden'], lodgingPerNight: [200, 420], costIndex: 1.1, note: 'Glass houses in full bloom' },
  { id: 'portland-roses', timeZone: 'America/Los_Angeles', name: 'Rose gardens', area: 'Portland, Oregon', region: 'us-west', lat: 45.52, lon: -122.68, worlds: ['garden-romance'], landscapes: ['garden'], lodgingPerNight: [180, 400], costIndex: 1.05, note: 'Thousands of roses in June' },
  { id: 'cotswolds', timeZone: 'Europe/London', name: 'The Cotswolds', area: 'England', region: 'uk-ireland', lat: 51.83, lon: -1.83, worlds: ['garden-romance', 'classic-ivory'], landscapes: ['garden'], lodgingPerNight: [220, 480], costIndex: 1.15, note: 'Honey stone and cottage gardens' },
  { id: 'giverny', timeZone: 'Europe/Paris', name: 'Giverny', area: 'Normandy, France', region: 'europe', lat: 49.08, lon: 1.53, worlds: ['garden-romance'], landscapes: ['garden'], lodgingPerNight: [180, 400], costIndex: 1.05, note: 'Water lilies and climbing roses' },
  { id: 'savannah-garden', timeZone: 'America/New_York', name: 'A Savannah garden square', area: 'Georgia', region: 'us-south', lat: 32.08, lon: -81.09, worlds: ['garden-romance', 'classic-ivory'], landscapes: ['garden', 'ballroom'], lodgingPerNight: [200, 420], costIndex: 1, note: 'Live oaks and Spanish moss' },
  // Classic Ivory
  { id: 'mackinac', timeZone: 'America/Detroit', name: 'A grand island hotel', area: 'Mackinac Island, Michigan', region: 'us-midwest', lat: 45.85, lon: -84.62, worlds: ['classic-ivory'], landscapes: ['ballroom'], lodgingPerNight: [300, 650], costIndex: 1.15, note: 'A porch, a ballroom, no cars' },
  { id: 'newport', timeZone: 'America/New_York', name: 'A Newport mansion', area: 'Rhode Island', region: 'us-northeast', lat: 41.47, lon: -71.31, worlds: ['classic-ivory'], landscapes: ['ballroom'], lodgingPerNight: [300, 650], costIndex: 1.35, note: 'Gilded rooms over the sea' },
  { id: 'banff', timeZone: 'America/Edmonton', name: 'A castle hotel in the Rockies', area: 'Banff, Alberta', region: 'canada', lat: 51.17, lon: -115.56, worlds: ['classic-ivory', 'forest-witch'], landscapes: ['ballroom', 'woods'], lodgingPerNight: [300, 700], costIndex: 1.2, note: 'Ballroom windows onto mountains' },
  { id: 'vienna', timeZone: 'Europe/Vienna', name: 'A Vienna palace ballroom', area: 'Austria', region: 'europe', lat: 48.21, lon: 16.37, worlds: ['classic-ivory'], landscapes: ['ballroom'], lodgingPerNight: [200, 450], costIndex: 1.05, note: 'A waltz under chandeliers' },
  // Golden Coast
  { id: 'sleeping-bear', timeZone: 'America/Detroit', name: 'Sleeping Bear Dunes', area: 'Lake Michigan shore', region: 'us-midwest', lat: 44.88, lon: -86.05, worlds: ['golden-coast'], landscapes: ['beach'], lodgingPerNight: [180, 400], costIndex: 0.95, note: 'Sand dunes over clear fresh water' },
  { id: 'cape-cod', timeZone: 'America/New_York', name: 'Cape Cod', area: 'Massachusetts', region: 'us-northeast', lat: 41.67, lon: -70, worlds: ['golden-coast'], landscapes: ['beach'], lodgingPerNight: [250, 550], costIndex: 1.25, note: 'Dune grass and a long sunset' },
  { id: 'outer-banks', timeZone: 'America/New_York', name: 'The Outer Banks', area: 'North Carolina', region: 'us-south', lat: 35.56, lon: -75.47, worlds: ['golden-coast'], landscapes: ['beach'], lodgingPerNight: [200, 450], costIndex: 0.95, note: 'Wide beaches and wild horses' },
  { id: 'carmel', timeZone: 'America/Los_Angeles', name: 'Carmel-by-the-Sea', area: 'California', region: 'us-west', lat: 36.55, lon: -121.92, worlds: ['golden-coast'], landscapes: ['beach'], lodgingPerNight: [300, 650], costIndex: 1.35, note: 'White sand and cypress trees' },
  { id: 'cornwall', timeZone: 'Europe/London', name: 'Cornwall coves', area: 'England', region: 'uk-ireland', lat: 50.07, lon: -5.71, worlds: ['golden-coast', 'storm-lighthouse'], landscapes: ['beach', 'cliffs-water'], lodgingPerNight: [200, 420], costIndex: 1.1, note: 'Turquoise coves under granite cliffs' },
  { id: 'amalfi', timeZone: 'Europe/Rome', name: 'The Amalfi Coast', area: 'Italy', region: 'europe', lat: 40.63, lon: 14.6, worlds: ['golden-coast'], landscapes: ['beach', 'cliffs-water'], lodgingPerNight: [250, 600], costIndex: 1.2, note: 'Lemon terraces above the sea' },
  { id: 'byron-bay', timeZone: 'Australia/Sydney', name: 'Byron Bay', area: 'New South Wales, Australia', region: 'australia-nz', lat: -28.64, lon: 153.61, worlds: ['golden-coast'], landscapes: ['beach'], lodgingPerNight: [250, 550], costIndex: 1.15, note: 'Surf, a lighthouse and warm light' },
]

export function getPlace(id: string): Place | undefined {
  return PLACES.find((p) => p.id === id)
}

const COUNTRY: Record<RegionId, string> = {
  'us-midwest': 'US',
  'us-northeast': 'US',
  'us-south': 'US',
  'us-west': 'US',
  canada: 'CA',
  'uk-ireland': 'UK',
  europe: 'EU',
  'australia-nz': 'AU',
}

export type Travel = 'drive' | 'domestic-flight' | 'international'

/** How a couple living in `home` would most likely get to a place. */
export function travelTo(home: RegionId | undefined, place: Place): Travel {
  if (!home || home === place.region) return 'drive'
  return COUNTRY[home] === COUNTRY[place.region] ? 'domestic-flight' : 'international'
}

export const TRAVEL_LABEL: Record<Travel, string> = {
  drive: 'A drive from home',
  'domestic-flight': 'A short flight',
  international: 'Passports needed',
}
